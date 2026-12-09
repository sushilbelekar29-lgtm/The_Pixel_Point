/**
 * Reads all browser-safe configuration from import.meta.env (VITE_*).
 * Zero secrets are ever stored or read in frontend code.
 */

function readViteString(key: keyof ImportMetaEnv | string, fallback = ''): string {
  const envRecord =
    (import.meta as { env?: Record<string, unknown> }).env ?? {};
  const raw = envRecord[key];
  return typeof raw === 'string' && raw.trim().length > 0 ? raw.trim() : fallback;
}

function readViteNumber(key: string, fallback: number): number {
  const raw = readViteString(key);
  if (!raw) return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function sanitizeHttpsUrl(rawUrl: string | undefined): string | null {
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

export function sanitizeApiBaseUrl(rawUrl: string | undefined): string {
  if (!rawUrl || !rawUrl.trim()) return '';
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol === 'https:' || parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
      return parsed.origin;
    }
    return '';
  } catch {
    return '';
  }
}

export const siteConfig = {
  apiBaseUrl: sanitizeApiBaseUrl(readViteString('VITE_API_BASE_URL')),
  brandName: readViteString('VITE_BRAND_NAME', 'The Pixel Point'),
  brandTagline: readViteString('VITE_BRAND_TAGLINE', 'Winter Mail Club'),
  studioOriginQuote: readViteString(
    'VITE_STUDIO_ORIGIN_QUOTE',
    'Cherished from the heart for you from the Orange city of India'
  ),
  privacyContactEmail: readViteString('VITE_PRIVACY_CONTACT_EMAIL', 'privacy@thepixelpoint.club'),
  payments: {
    // PayPal integration archived in Git history; re-add VITE_PAYPAL_PAYMENT_URL if re-enabled later.
    patreonUrl: sanitizeHttpsUrl(readViteString('VITE_PATREON_TIER_URL')),
    indiaGoogleFormUrl: sanitizeHttpsUrl(readViteString('VITE_INDIA_GOOGLE_FORM_URL')),
  },
  pricing: {
    international: {
      currencySymbol: readViteString('VITE_INTERNATIONAL_CURRENCY_SYMBOL', '$'),
      priceAmount: readViteNumber('VITE_INTERNATIONAL_PRICE_AMOUNT', 10),
      shippingNote: readViteString('VITE_INTERNATIONAL_SHIPPING_NOTE', 'Worldwide postage included'),
    },
    india: {
      currencySymbol: readViteString('VITE_INDIA_CURRENCY_SYMBOL', '₹'),
      priceAmount: readViteNumber('VITE_INDIA_PRICE_AMOUNT', 399),
      shippingNote: readViteString('VITE_INDIA_SHIPPING_NOTE', 'Pan-India postage included'),
    },
  },
  socialLinks: {
    instagram: sanitizeHttpsUrl(readViteString('VITE_SOCIAL_INSTAGRAM_URL', 'https://instagram.com/thepixelpoint')),
    x: sanitizeHttpsUrl(readViteString('VITE_SOCIAL_X_URL', 'https://x.com/thepixelpoint')),
    youtube: sanitizeHttpsUrl(readViteString('VITE_SOCIAL_YOUTUBE_URL', 'https://youtube.com/@thepixelpoint')),
    patreon: sanitizeHttpsUrl(readViteString('VITE_SOCIAL_PATREON_URL', 'https://patreon.com/thepixelpoint')),
  },
} as const;
