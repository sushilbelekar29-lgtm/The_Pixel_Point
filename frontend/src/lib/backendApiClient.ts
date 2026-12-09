import { siteConfig } from '../config/siteConfig.ts';
import type { MailClubItem } from '../data/winterMailClub.ts';

function buildApiUrl(path: string): string {
  const base = siteConfig.apiBaseUrl;
  return base ? `${base}${path}` : path;
}

/**
 * Fetches current Winter Special Edition keepsakes and permanent post-Christmas
 * studio Archive artwork/memories served via the standalone Backend API.
 */
export async function fetchPermanentArchiveMemories(): Promise<{
  source: string;
  memories: MailClubItem[];
}> {
  const res = await fetch(buildApiUrl('/api/archive/memories'), {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(4500),
  });
  if (!res.ok) {
    throw new Error('Could not load archive memories.');
  }
  const data = (await res.json()) as { source?: string; memories?: MailClubItem[] };
  return {
    source: data.source ?? 'fallback',
    memories: Array.isArray(data.memories) ? data.memories : [],
  };
}
