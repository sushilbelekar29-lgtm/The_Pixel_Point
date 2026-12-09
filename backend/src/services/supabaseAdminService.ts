import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getBackendConfig } from '../config/environment.ts';
import type { ValidatedArchiveMemoryPayload } from '../utils/archiveValidation.ts';

let cachedAdminClient: SupabaseClient | null = null;
let cachedConfigKey = '';
let cachedMemoriesEntry: { expiresAt: number; memories: ArchiveMemoryRecord[] } | null = null;

const ARCHIVE_COLUMNS = [
  'id',
  'sort_order',
  'title',
  'short_label',
  'category',
  'kind',
  'season_slug',
  'archived_year',
  'is_memory',
  'dimensions_in',
  'dimensions_mm',
  'dimensions_cm',
  'material_spec',
  'image_path',
  'storage_object_path',
  'aspect_ratio',
  'summary',
  'story',
  'collector_note',
  'palette_hex',
  'highlights',
  'archived_at',
].join(', ');

export function matchesImageMagicBytes(bytes: Buffer, mimeType: string): boolean {
  const normalized = mimeType.toLowerCase();
  if (normalized === 'image/png') {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }
  if (normalized === 'image/jpeg') {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (normalized === 'image/webp') {
    return (
      bytes.length >= 12 &&
      bytes.subarray(0, 4).toString('ascii') === 'RIFF' &&
      bytes.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

export function invalidateArchiveMemoriesCache(): void {
  cachedMemoriesEntry = null;
}

export function isSupabaseBackendConfigured(): boolean {
  const config = getBackendConfig();
  return Boolean(config.supabaseUrl && config.supabaseServiceRoleKey);
}

/**
 * Returns a singleton Supabase Admin client using SUPABASE_SERVICE_ROLE_KEY.
 * Runs ONLY in the Backend so all studio content DB/Storage operations remain server-controlled.
 */
export function getSupabaseAdminClient(): SupabaseClient | null {
  const config = getBackendConfig();
  if (!config.supabaseUrl || !config.supabaseServiceRoleKey) {
    return null;
  }

  const nextKey = `${config.supabaseUrl}::${config.supabaseServiceRoleKey.slice(-8)}`;
  if (!cachedAdminClient || cachedConfigKey !== nextKey) {
    cachedAdminClient = createClient(config.supabaseUrl, config.supabaseServiceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
      global: {
        fetch: (input, init) =>
          fetch(input, {
            ...init,
            signal: init?.signal ?? AbortSignal.timeout(5000),
          }),
      },
    });
    cachedConfigKey = nextKey;
  }

  return cachedAdminClient;
}

export interface ArchiveMemoryRecord {
  id: string;
  index: number;
  title: string;
  shortLabel: string;
  category: 'Art Print' | 'Letter' | 'Stickers' | 'Bookmark';
  kind: 'print' | 'letter' | 'stickers' | 'bookmark';
  seasonSlug: string;
  archivedYear: number;
  isMemory: boolean;
  dimensions: {
    in: string;
    mm: string;
    cm: string;
  };
  materialSpec: string;
  imagePath: string;
  aspectRatio: number;
  summary: string;
  story: string;
  collectorNote: string;
  paletteHex: string[];
  highlights: string[];
  archivedAt: string | null;
}

export async function listArchiveMemoriesFromDb(limit = 100): Promise<{
  source: 'supabase' | 'unconfigured';
  memories: ArchiveMemoryRecord[];
}> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return { source: 'unconfigured', memories: [] };
  }

  const boundedLimit = Math.max(1, Math.min(100, Math.trunc(limit)));
  const now = Date.now();
  if (boundedLimit === 100 && cachedMemoriesEntry && now < cachedMemoriesEntry.expiresAt) {
    return { source: 'supabase', memories: cachedMemoriesEntry.memories };
  }

  const config = getBackendConfig();
  const { data, error } = await supabase
    .from('archive_memories')
    .select(ARCHIVE_COLUMNS)
    .order('is_memory', { ascending: true })
    .order('archived_year', { ascending: false })
    .order('sort_order', { ascending: true })
    .limit(boundedLimit);

  if (error || !data) {
    throw new Error('Could not query archive_memories from Supabase.');
  }

  const typedRows = data as unknown as Array<Record<string, unknown>>;
  const storagePaths = Array.from(
    new Set(
      typedRows
        .map((row) => (typeof row.storage_object_path === 'string' ? row.storage_object_path.trim() : ''))
        .filter(Boolean)
    )
  );

  const signedUrlMap = new Map<string, string>();
  if (storagePaths.length > 0) {
    const { data: signedBatch } = await supabase.storage
      .from(config.supabaseStorageBucket)
      .createSignedUrls(storagePaths, config.archiveSignedUrlTtlSeconds);

    if (Array.isArray(signedBatch)) {
      for (const entry of signedBatch) {
        if (entry?.path && entry?.signedUrl) {
          signedUrlMap.set(entry.path, entry.signedUrl);
        }
      }
    }
  }

  const resolvedRows = typedRows.map((row, idx): ArchiveMemoryRecord => {
    const storageObjectPath =
      typeof row.storage_object_path === 'string' ? row.storage_object_path.trim() : '';
    const resolvedImageUrl =
      (storageObjectPath ? signedUrlMap.get(storageObjectPath) : undefined) ??
      String(row.image_path ?? '');

    return {
      id: String(row.id),
      index: Number(row.sort_order ?? idx),
      title: String(row.title),
      shortLabel: String(row.short_label),
      category: row.category as ArchiveMemoryRecord['category'],
      kind: row.kind as ArchiveMemoryRecord['kind'],
      seasonSlug: String(row.season_slug),
      archivedYear: Number(row.archived_year),
      isMemory: Boolean(row.is_memory),
      dimensions: {
        in: String(row.dimensions_in),
        mm: String(row.dimensions_mm),
        cm: String(row.dimensions_cm),
      },
      materialSpec: String(row.material_spec),
      imagePath: resolvedImageUrl,
      aspectRatio: Number(row.aspect_ratio ?? 0.8),
      summary: String(row.summary),
      story: String(row.story),
      collectorNote: String(row.collector_note),
      paletteHex: Array.isArray(row.palette_hex) ? row.palette_hex.map(String) : [],
      highlights: Array.isArray(row.highlights) ? row.highlights.map(String) : [],
      archivedAt: row.archived_at ? String(row.archived_at) : null,
    };
  });

  if (boundedLimit === 100) {
    const ttlMs = Math.min(300_000, Math.max(30_000, Math.floor((config.archiveSignedUrlTtlSeconds * 1000) / 2)));
    cachedMemoriesEntry = {
      expiresAt: now + ttlMs,
      memories: resolvedRows,
    };
  }

  return { source: 'supabase', memories: resolvedRows };
}

export async function archiveSeasonalMemoryToStorage(
  params: ValidatedArchiveMemoryPayload
): Promise<{ id: string; storageObjectPath: string | null }> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    throw new Error('Supabase backend is not configured.');
  }

  const config = getBackendConfig();
  let storageObjectPath: string | null = null;
  let imagePath = params.fallbackImagePath;

  if (params.imageBase64 && params.imageMimeType) {
    const extMap: Record<string, string> = {
      'image/png': 'png',
      'image/jpeg': 'jpg',
      'image/webp': 'webp',
    };
    const ext = extMap[params.imageMimeType.toLowerCase()];
    if (!ext) {
      throw new Error('Unsupported archive image format. Allowed: PNG, JPEG, WEBP.');
    }

    const rawBytes = Buffer.from(params.imageBase64, 'base64');
    if (rawBytes.byteLength === 0 || rawBytes.byteLength > 5 * 1024 * 1024) {
      throw new Error('Archive image must be non-empty and under 5 MB.');
    }
    if (!matchesImageMagicBytes(rawBytes, params.imageMimeType)) {
      throw new Error('Archive image binary header does not match declared MIME type.');
    }

    const sanitizedSlug = params.seasonSlug.replace(/[^a-zA-Z0-9_-]/g, '-');
    const sanitizedId = params.id.replace(/[^a-zA-Z0-9_-]/g, '-');
    storageObjectPath = `${sanitizedSlug}/${sanitizedId}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from(config.supabaseStorageBucket)
      .upload(storageObjectPath, rawBytes, {
        contentType: params.imageMimeType,
        upsert: true,
      });

    if (uploadError) {
      throw new Error('Failed to upload archive memory artwork into Supabase Storage.');
    }
    imagePath = storageObjectPath;
  }

  const { error: dbError } = await supabase.from('archive_memories').upsert(
    {
      id: params.id,
      title: params.title,
      short_label: params.shortLabel,
      category: params.category,
      kind: params.kind,
      season_slug: params.seasonSlug,
      archived_year: params.archivedYear,
      is_memory: true,
      dimensions_in: params.dimensionsIn,
      dimensions_mm: params.dimensionsMm,
      dimensions_cm: params.dimensionsCm,
      material_spec: params.materialSpec,
      image_path: imagePath,
      storage_object_path: storageObjectPath,
      summary: params.summary,
      story: params.story,
      collector_note: params.collectorNote,
      palette_hex: params.paletteHex,
      highlights: params.highlights,
      archived_at: new Date().toISOString(),
    },
    { onConflict: 'id' }
  );

  if (dbError) {
    if (storageObjectPath) {
      await supabase.storage.from(config.supabaseStorageBucket).remove([storageObjectPath]).catch(() => {});
    }
    throw new Error('Failed to persist permanent archive memory record.');
  }

  invalidateArchiveMemoriesCache();
  return { id: params.id, storageObjectPath };
}
