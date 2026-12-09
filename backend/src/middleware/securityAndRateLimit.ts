import type { CorsOptions } from 'cors';
import type { Request, Response, NextFunction } from 'express';
import { getBackendConfig } from '../config/environment.ts';

export const SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Permitted-Cross-Domain-Policies': 'none',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
};

export function securityHeadersMiddleware(_req: Request, res: Response, next: NextFunction): void {
  for (const [headerName, headerValue] of Object.entries(SECURITY_HEADERS)) {
    res.setHeader(headerName, headerValue);
  }
  next();
}

export function apiCspMiddleware(_req: Request, res: Response, next: NextFunction): void {
  res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'; base-uri 'none'");
  next();
}

export function logSecurityEvent(
  event: string,
  details: Record<string, string | number | boolean | undefined>
): void {
  const entry = {
    timestamp: new Date().toISOString(),
    event,
    ...details,
  };
  console.warn(JSON.stringify(entry));
}

/**
 * Evaluates whether an incoming request Origin is explicitly permitted by
 * CORS_ALLOWED_ORIGINS (or matches APP_URL when CORS_ALLOWED_ORIGINS is omitted).
 * Requests with no Origin header (server-to-server webhooks, curl health checks) pass.
 */
export function isOriginPermitted(requestOrigin: string | undefined, allowedOrigins: string[]): boolean {
  if (!requestOrigin) return true;
  if (allowedOrigins.includes(requestOrigin)) return true;
  return false;
}

export function buildStrictCorsOptions(): CorsOptions {
  return {
    origin: (origin, callback) => {
      const config = getBackendConfig();
      const allowlist = new Set<string>(config.corsAllowedOrigins);
      if (config.appUrl && /^https?:\/\//i.test(config.appUrl)) {
        try {
          allowlist.add(new URL(config.appUrl).origin);
        } catch {
          // Ignore malformed APP_URL
        }
      }

      if (isOriginPermitted(origin, Array.from(allowlist))) {
        callback(null, true);
      } else {
        callback(new Error('Origin not allowed by CORS policy.'));
      }
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: false,
    maxAge: 600,
  };
}

/**
 * Bounded O(1) sliding-window rate limiter preventing unbounded memory growth.
 */
export class BoundedRateLimiter {
  private readonly hits = new Map<string, { count: number; resetAt: number }>();
  private readonly maxTrackedKeys: number;

  constructor(maxTrackedKeys = 2500) {
    this.maxTrackedKeys = maxTrackedKeys;
  }

  public allowRequest(clientKey: string, windowMs: number, maxRequests: number): boolean {
    const now = Date.now();
    if (this.hits.size >= this.maxTrackedKeys) {
      for (const [key, record] of this.hits) {
        if (now >= record.resetAt) this.hits.delete(key);
      }
      if (this.hits.size >= this.maxTrackedKeys) {
        const oldestKey = this.hits.keys().next().value;
        if (oldestKey !== undefined) this.hits.delete(oldestKey);
      }
    }

    const entry = this.hits.get(clientKey);
    if (!entry || now >= entry.resetAt) {
      this.hits.set(clientKey, { count: 1, resetAt: now + windowMs });
      return true;
    }

    if (entry.count >= maxRequests) {
      return false;
    }

    entry.count += 1;
    return true;
  }
}
