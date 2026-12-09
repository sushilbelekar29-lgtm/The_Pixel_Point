import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { getBackendConfig } from '../config/environment.ts';
import { verifySupabaseBearerToken } from '../middleware/authGuard.ts';
import { BoundedRateLimiter, isOriginPermitted } from '../middleware/securityAndRateLimit.ts';
import { matchesImageMagicBytes } from '../services/supabaseAdminService.ts';
import { cleanSafeText, validateArchiveMemoryPayload, validateFallbackImagePath } from './archiveValidation.ts';

test('archive validation rejects control characters, invalid years, or bad IDs and accepts valid artist records', () => {
  const valid = validateArchiveMemoryPayload({
    id: 'christmas-2025-card',
    title: 'Christmas Eve Fireplace Card',
    shortLabel: 'Fireplace Card',
    category: 'Art Print',
    kind: 'print',
    seasonSlug: 'christmas-2025',
    archivedYear: 2025,
    materialSpec: '4 × 6 in Paper Art Print, 300 GSM',
    summary: 'Cozy winter print.',
    story: 'Drawn beside the studio kettle.',
    collectorNote: '300 GSM heavyweight stock.',
    paletteHex: ['#6E2236', '#FFFFFF', 'invalid-color'],
    highlights: ['Heavyweight 300 GSM', 'Archived Christmas memory'],
    fallbackImagePath: '/assets/aistudio/duck_a198017b.png',
  });

  assert.equal(valid.valid, true);
  assert.deepEqual(valid.payload?.paletteHex, ['#6E2236', '#FFFFFF']);
  assert.equal(valid.payload?.highlights.length, 2);
  assert.equal(valid.payload?.fallbackImagePath, '/assets/aistudio/duck_a198017b.png');

  const badId = validateArchiveMemoryPayload({
    id: '../../etc/passwd',
    title: 'Bad Path',
    shortLabel: 'Bad',
    category: 'Art Print',
    kind: 'print',
    seasonSlug: 'winter-2026',
    archivedYear: 2026,
    materialSpec: '300 GSM',
    summary: 'Summary',
    story: 'Story',
    collectorNote: 'Note',
  });
  assert.equal(badId.valid, false);

  assert.equal(cleanSafeText('ok\u0000bad', 50), null);
});

test('image validation enforces safe asset paths, base64 syntax, and PNG/JPEG/WEBP magic bytes', () => {
  assert.equal(validateFallbackImagePath('/assets/aistudio/duck.png'), '/assets/aistudio/duck.png');
  assert.equal(validateFallbackImagePath('javascript:alert(1)'), null);
  assert.equal(validateFallbackImagePath('https://evil.example/a.png'), null);
  assert.equal(validateFallbackImagePath('/assets/../secret.png'), null);

  const badUpload = validateArchiveMemoryPayload({
    id: 'test-card',
    title: 'Test Card',
    shortLabel: 'Test',
    category: 'Art Print',
    kind: 'print',
    seasonSlug: 'winter-2026',
    archivedYear: 2026,
    materialSpec: '300 GSM',
    summary: 'Summary',
    story: 'Story',
    collectorNote: 'Note',
    imageBase64: 'not-valid-base64!!!',
    imageMimeType: 'image/svg+xml',
  });
  assert.equal(badUpload.valid, false);

  assert.equal(matchesImageMagicBytes(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), 'image/png'), true);
  assert.equal(matchesImageMagicBytes(Buffer.from('<svg>'), 'image/png'), false);
  assert.equal(matchesImageMagicBytes(Buffer.from([0xff, 0xd8, 0xff, 0xe0]), 'image/jpeg'), true);
  assert.equal(matchesImageMagicBytes(Buffer.from('RIFF1234WEBP'), 'image/webp'), true);
});

test('production backend config does not fall back APP_URL to localhost', () => {
  const prevEnv = process.env.NODE_ENV;
  const prevAppUrl = process.env.APP_URL;
  process.env.NODE_ENV = 'production';
  delete process.env.APP_URL;
  try {
    const prodConfig = getBackendConfig();
    assert.equal(prodConfig.appUrl, '');
  } finally {
    if (prevEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = prevEnv;
    if (prevAppUrl === undefined) delete process.env.APP_URL;
    else process.env.APP_URL = prevAppUrl;
  }
});

test('backend auth guard rejects missing, malformed, or forged Supabase tokens fail-closed', async () => {
  assert.equal(await verifySupabaseBearerToken(undefined), null);
  assert.equal(await verifySupabaseBearerToken('Basic abc'), null);
  assert.equal(await verifySupabaseBearerToken('Bearer invalid.jwt.token'), null);
});

test('CORS origin allowlist rejects untrusted domains and rate limiter enforces bounds cleanly', () => {
  assert.equal(isOriginPermitted('https://evil-site.example', ['https://app.vercel.app']), false);
  assert.equal(isOriginPermitted('https://app.vercel.app', ['https://app.vercel.app']), true);
  assert.equal(isOriginPermitted(undefined, ['https://app.vercel.app']), true);

  const limiter = new BoundedRateLimiter(10);
  assert.equal(limiter.allowRequest('1.2.3.4', 60_000, 2), true);
  assert.equal(limiter.allowRequest('1.2.3.4', 60_000, 2), true);
  assert.equal(limiter.allowRequest('1.2.3.4', 60_000, 2), false);
});

test('backend codebase avoids ambiguous subscriber email alias identifier everywhere', () => {
  const backendSrcDir = path.resolve(import.meta.dirname, '..');
  const walkFiles = (dir: string): string[] =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) return walkFiles(fullPath);
      return entry.name.endsWith('.ts') || entry.name.endsWith('.sql') ? [fullPath] : [];
    });

  const forbidden = ['client', 'email'].join('_');
  for (const filePath of walkFiles(backendSrcDir)) {
    const content = fs.readFileSync(filePath, 'utf8');
    assert.equal(content.includes(forbidden), false, `Found forbidden identifier in ${filePath}`);
  }
});
