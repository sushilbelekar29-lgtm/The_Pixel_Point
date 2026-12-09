/**
 * Validation & sanitization helpers for studio Archive memory payloads.
 * Used exclusively on the Backend before persisting artist content into Supabase.
 */

const CONTROL_CHAR_SINGLE = /[\u0000-\u001F\u007F]/;
const CONTROL_CHAR_MULTI = /[\u0000-\u0008\u000B-\u001F\u007F]/;
const ALLOWED_CATEGORIES = new Set(['Art Print', 'Letter', 'Stickers', 'Bookmark']);
const ALLOWED_KINDS = new Set(['print', 'letter', 'stickers', 'bookmark']);
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const SAFE_STATIC_ASSET_PATH_RE = /^\/assets\/[a-zA-Z0-9_/-]+\.(png|jpe?g|webp|svg)$/;
const STRICT_BASE64_RE = /^[A-Za-z0-9+/=\r\n]+$/;
const ALLOWED_IMAGE_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);

export type ArchiveCategory = 'Art Print' | 'Letter' | 'Stickers' | 'Bookmark';
export type ArchiveKind = 'print' | 'letter' | 'stickers' | 'bookmark';

export interface ValidatedArchiveMemoryPayload {
  id: string;
  title: string;
  shortLabel: string;
  category: ArchiveCategory;
  kind: ArchiveKind;
  seasonSlug: string;
  archivedYear: number;
  dimensionsIn: string;
  dimensionsMm: string;
  dimensionsCm: string;
  materialSpec: string;
  summary: string;
  story: string;
  collectorNote: string;
  paletteHex: string[];
  highlights: string[];
  imageBase64?: string;
  imageMimeType?: string;
  fallbackImagePath: string;
}

export function cleanSafeText(value: unknown, maxLength: number, allowNewlines = false): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  const controlCheck = allowNewlines ? CONTROL_CHAR_MULTI : CONTROL_CHAR_SINGLE;
  if (trimmed.length > maxLength || controlCheck.test(trimmed)) return null;
  return trimmed;
}

export function validateFallbackImagePath(rawPath: unknown): string | null {
  if (rawPath === undefined || rawPath === null || rawPath === '') return '';
  if (typeof rawPath !== 'string') return null;
  const trimmed = rawPath.trim();
  if (!trimmed) return '';
  if (trimmed.includes('..') || !SAFE_STATIC_ASSET_PATH_RE.test(trimmed)) {
    return null;
  }
  return trimmed;
}

export function validateArchiveMemoryPayload(rawBody: unknown): {
  valid: boolean;
  error?: string;
  payload?: ValidatedArchiveMemoryPayload;
} {
  if (typeof rawBody !== 'object' || rawBody === null || Array.isArray(rawBody)) {
    return { valid: false, error: 'Invalid archive memory payload.' };
  }

  const body = rawBody as Record<string, unknown>;
  const id = cleanSafeText(body.id, 64);
  const title = cleanSafeText(body.title, 140);
  const shortLabel = cleanSafeText(body.shortLabel, 48);
  const seasonSlug = cleanSafeText(body.seasonSlug, 64);
  const summary = cleanSafeText(body.summary, 600, true);
  const story = cleanSafeText(body.story, 800, true);
  const collectorNote = cleanSafeText(body.collectorNote, 500, true);
  const materialSpec = cleanSafeText(body.materialSpec, 140);
  const archivedYear = Number(body.archivedYear);
  const category = String(body.category ?? '');
  const kind = String(body.kind ?? '');
  const fallbackImagePath = validateFallbackImagePath(body.fallbackImagePath);

  if (
    !id ||
    !/^[a-zA-Z0-9_-]{2,64}$/.test(id) ||
    !title ||
    !shortLabel ||
    !seasonSlug ||
    !summary ||
    !story ||
    !collectorNote ||
    !materialSpec ||
    !Number.isInteger(archivedYear) ||
    archivedYear < 2024 ||
    archivedYear > 2100 ||
    !ALLOWED_CATEGORIES.has(category) ||
    !ALLOWED_KINDS.has(kind) ||
    fallbackImagePath === null
  ) {
    return { valid: false, error: 'Invalid seasonal memory archive fields.' };
  }

  let normalizedBase64: string | undefined;
  let normalizedMime: string | undefined;
  if (body.imageBase64 !== undefined || body.imageMimeType !== undefined) {
    const rawBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
    const rawMime = typeof body.imageMimeType === 'string' ? body.imageMimeType.trim().toLowerCase() : '';
    if (!rawBase64 || !ALLOWED_IMAGE_MIME_TYPES.has(rawMime) || !STRICT_BASE64_RE.test(rawBase64)) {
      return { valid: false, error: 'Invalid archive image upload payload or MIME type.' };
    }
    normalizedBase64 = rawBase64.replace(/[\r\n]/g, '');
    normalizedMime = rawMime;
  }

  const paletteHex = Array.isArray(body.paletteHex)
    ? body.paletteHex
        .slice(0, 5)
        .map((c) => String(c).trim())
        .filter((c) => HEX_COLOR_RE.test(c))
    : [];

  const highlights = Array.isArray(body.highlights)
    ? body.highlights
        .slice(0, 6)
        .map((h) => cleanSafeText(h, 160))
        .filter((h): h is string => Boolean(h))
    : [];

  return {
    valid: true,
    payload: {
      id,
      title,
      shortLabel,
      category: category as ArchiveCategory,
      kind: kind as ArchiveKind,
      seasonSlug,
      archivedYear,
      dimensionsIn: cleanSafeText(body.dimensionsIn ?? '4 × 6 in', 48) || '4 × 6 in',
      dimensionsMm: cleanSafeText(body.dimensionsMm ?? '102 × 152 mm', 48) || '102 × 152 mm',
      dimensionsCm: cleanSafeText(body.dimensionsCm ?? '10.2 × 15.2 cm', 48) || '10.2 × 15.2 cm',
      materialSpec,
      summary,
      story,
      collectorNote,
      paletteHex,
      highlights,
      imageBase64: normalizedBase64,
      imageMimeType: normalizedMime,
      fallbackImagePath,
    },
  };
}
