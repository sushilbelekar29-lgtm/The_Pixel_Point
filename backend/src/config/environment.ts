/**
 * Centralized environment loader for the standalone Backend service.
 * Every configuration setting—Supabase credentials, storage bucket, edition metadata,
 * CORS origins, and rate limits—is read strictly from process.env.
 */

function readEnvString(key: string, fallback = ''): string {
  const value = process.env[key];
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : fallback;
}

function readEnvNumber(key: string, fallback: number): number {
  const raw = readEnvString(key);
  if (!raw) return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function readEnvList(key: string): string[] {
  return readEnvString(key)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export interface BackendRuntimeConfig {
  port: number;
  nodeEnv: string;
  appUrl: string;
  corsAllowedOrigins: string[];
  supabaseUrl: string;
  supabaseServiceRoleKey: string;
  supabaseStorageBucket: string;
  archiveSignedUrlTtlSeconds: number;
  activeSeasonSlug: string;
  activeEditionTitle: string;
  pricing: {
    international: {
      currencyCode: string;
      currencySymbol: string;
      priceAmount: number;
      priceLabel: string;
      shippingNote: string;
    };
    india: {
      currencyCode: string;
      currencySymbol: string;
      priceAmount: number;
      priceLabel: string;
      shippingNote: string;
    };
  };
  privacyContactEmail: string;
  adminArchiveEmails: string[];
  rateLimit: {
    windowMs: number;
    maxRequests: number;
  };
}

export function getBackendConfig(): BackendRuntimeConfig {
  const intlCurrencySymbol = readEnvString('INTERNATIONAL_CURRENCY_SYMBOL', '$');
  const intlPriceAmount = readEnvNumber('INTERNATIONAL_PRICE_AMOUNT', 10);
  const intlShippingNote = readEnvString('INTERNATIONAL_SHIPPING_NOTE', 'Worldwide postage included');

  const indiaCurrencySymbol = readEnvString('INDIA_CURRENCY_SYMBOL', '₹');
  const indiaPriceAmount = readEnvNumber('INDIA_PRICE_AMOUNT', 399);
  const indiaShippingNote = readEnvString('INDIA_SHIPPING_NOTE', 'Pan-India postage included');

  const nodeEnv = readEnvString('NODE_ENV', 'development');

  return {
    port: readEnvNumber('PORT', 3000),
    nodeEnv,
    appUrl: readEnvString('APP_URL', nodeEnv === 'production' ? '' : 'http://localhost:3000'),
    corsAllowedOrigins: readEnvList('CORS_ALLOWED_ORIGINS'),
    supabaseUrl: readEnvString('SUPABASE_URL'),
    supabaseServiceRoleKey: readEnvString('SUPABASE_SERVICE_ROLE_KEY'),
    supabaseStorageBucket: readEnvString('SUPABASE_STORAGE_BUCKET', 'archive-memories'),
    archiveSignedUrlTtlSeconds: readEnvNumber('ARCHIVE_SIGNED_URL_TTL_SECONDS', 3600),
    activeSeasonSlug: readEnvString('ACTIVE_SEASON_SLUG', 'winter-2026'),
    activeEditionTitle: readEnvString('ACTIVE_EDITION_TITLE', 'Winter Special Edition Envelope'),
    pricing: {
      international: {
        currencyCode: readEnvString('INTERNATIONAL_CURRENCY_CODE', 'USD'),
        currencySymbol: intlCurrencySymbol,
        priceAmount: intlPriceAmount,
        priceLabel: `${intlCurrencySymbol}${intlPriceAmount} / month`,
        shippingNote: intlShippingNote,
      },
      india: {
        currencyCode: readEnvString('INDIA_CURRENCY_CODE', 'INR'),
        currencySymbol: indiaCurrencySymbol,
        priceAmount: indiaPriceAmount,
        priceLabel: `${indiaCurrencySymbol}${indiaPriceAmount} / month`,
        shippingNote: indiaShippingNote,
      },
    },
    privacyContactEmail: readEnvString('PRIVACY_CONTACT_EMAIL'),
    adminArchiveEmails: readEnvList('ADMIN_ARCHIVE_EMAILS').map((entry) => entry.toLowerCase()),
    rateLimit: {
      windowMs: readEnvNumber('RATE_LIMIT_WINDOW_MS', 60_000),
      maxRequests: readEnvNumber('RATE_LIMIT_MAX_REQUESTS', 25),
    },
  };
}
