import express, { Router } from 'express';
import { getBackendConfig } from '../config/environment.ts';
import { verifySupabaseBearerToken } from '../middleware/authGuard.ts';
import { BoundedRateLimiter, logSecurityEvent } from '../middleware/securityAndRateLimit.ts';
import {
  archiveSeasonalMemoryToStorage,
  isSupabaseBackendConfigured,
  listArchiveMemoriesFromDb,
} from '../services/supabaseAdminService.ts';
import { validateArchiveMemoryPayload } from '../utils/archiveValidation.ts';

const rateLimiter = new BoundedRateLimiter(2500);

export function createMailClubRouter(): Router {
  const router = Router();
  const largeJsonUploadParser = express.json({ limit: '6mb' });

  // International subscriptions use Patreon (with Welcome Note gifts); India uses the studio Google Form.

  router.get('/api/health', (_req, res) => {
    const config = getBackendConfig();
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      edition: config.activeEditionTitle,
      seasonSlug: config.activeSeasonSlug,
      backendConfigured: isSupabaseBackendConfigured(),
    });
  });

  router.get('/api/archive/memories', async (req, res) => {
    const config = getBackendConfig();
    if (!rateLimiter.allowRequest(`archive:${req.ip || 'unknown'}`, config.rateLimit.windowMs, config.rateLimit.maxRequests)) {
      logSecurityEvent('rate_limit_exceeded', { route: '/api/archive/memories' });
      res.status(429).json({ error: 'Too many archive requests. Please wait a moment and try again.' });
      return;
    }

    const rawLimit = Number(req.query.limit);
    const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(100, Math.trunc(rawLimit)) : 100;

    try {
      const result = await listArchiveMemoriesFromDb(limit);
      res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
      res.json({
        ok: true,
        source: result.source,
        memories: result.memories,
      });
    } catch {
      res.status(500).json({ error: 'Could not load permanent archive memories.' });
    }
  });

  router.post('/api/archive/memories', largeJsonUploadParser, async (req, res) => {
    const config = getBackendConfig();
    if (!rateLimiter.allowRequest(`archive-admin:${req.ip || 'unknown'}`, config.rateLimit.windowMs, 10)) {
      logSecurityEvent('admin_rate_limit_exceeded', { route: '/api/archive/memories' });
      res.status(429).json({ error: 'Too many upload requests. Please wait a minute.' });
      return;
    }

    const identity = await verifySupabaseBearerToken(req.headers.authorization);
    if (!identity) {
      logSecurityEvent('archive_auth_failed', { route: '/api/archive/memories', status: 401 });
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!identity.isAdmin) {
      logSecurityEvent('archive_admin_denied', {
        route: '/api/archive/memories',
        status: 403,
        userId: identity.userId,
      });
      res.status(403).json({ error: 'Only studio administrators may archive seasonal memories.' });
      return;
    }

    const validation = validateArchiveMemoryPayload(req.body);
    if (!validation.valid || !validation.payload) {
      res.status(400).json({ error: validation.error ?? 'Invalid seasonal memory archive fields.' });
      return;
    }

    try {
      const saved = await archiveSeasonalMemoryToStorage(validation.payload);
      logSecurityEvent('archive_memory_saved', {
        route: '/api/archive/memories',
        status: 201,
        userId: identity.userId,
        memoryId: saved.id,
        seasonSlug: validation.payload.seasonSlug,
      });
      res.status(201).json({ ok: true, archived: saved });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not archive memory.';
      const isClientError =
        message.includes('Unsupported archive image format') ||
        message.includes('non-empty and under 5 MB') ||
        message.includes('binary header does not match');
      res.status(isClientError ? 400 : 500).json({ error: message });
    }
  });

  return router;
}
