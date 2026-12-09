import React, { useEffect, useMemo, useState } from 'react';
import { Archive, Search } from 'lucide-react';
import { MailClubItem, MeasurementUnit, WINTER_MAIL_ITEMS } from '../data/winterMailClub.ts';
import { fetchPermanentArchiveMemories } from '../lib/backendApiClient.ts';
import {
  ArchiveScopeFilter,
  CategoryFilter,
  filterWinterItems,
  formatItemDimension,
} from '../utils/mailClubLogic.ts';
import { LetterArtwork } from './LetterArtwork.tsx';

const CATEGORIES: CategoryFilter[] = ['All', 'Art Print', 'Letter', 'Stickers', 'Bookmark'];

interface ArchiveSectionProps {
  unit: MeasurementUnit;
  onInspectItem: (index: number) => void;
}

export const ArchiveSection: React.FC<ArchiveSectionProps> = ({ unit, onInspectItem }) => {
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [scope, setScope] = useState<ArchiveScopeFilter>('all');
  const [query, setQuery] = useState('');
  const [archiveItems, setArchiveItems] = useState<MailClubItem[]>(WINTER_MAIL_ITEMS);

  useEffect(() => {
    let cancelled = false;
    void fetchPermanentArchiveMemories()
      .then((res) => {
        if (!cancelled && res.memories.length > 0) {
          setArchiveItems(res.memories);
        }
      })
      .catch(() => {
        // Keep seeded Winter Mail Club items visible if backend database isn't connected yet
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredItems = useMemo(
    () => filterWinterItems(archiveItems, category, query, scope),
    [archiveItems, category, query, scope]
  );

  return (
    <section id="archive" className="scroll-mt-16 py-16 sm:py-20 px-4 sm:px-6 border-b border-[#B8CEE2]/60 bg-[#DFEAF4]/55">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-xl">
            <h2 className="font-display text-4xl sm:text-5xl text-[#0F1E2E] leading-[1.04] mb-2" style={{ textWrap: 'balance' }}>
              Winter Special Edition Dispatches & Memories
            </h2>
            <p className="text-base text-[#23394F] leading-relaxed">
              Every keepsake dispatched this winter stays preserved indefinitely in our archive as seasonal memories
              after Christmas—from the Duckling and Mushroom prints to folded letters, stickers, and bookmarks.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div role="group" aria-label="Filter items by type" className="frost-surface-light flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 rounded-xl">
              {CATEGORIES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  aria-pressed={category === item}
                  className={`btn-spring px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                    category === item ? 'bg-[#0F1E2E] text-white' : 'text-[#354C63] hover:text-[#0F1E2E] hover:bg-white/60'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="relative">
              <label htmlFor="dispatch-search" className="sr-only">Search archive items and memories</label>
              <Search className="w-4 h-4 text-[#455E77] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="dispatch-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search dispatches & memories..."
                className="w-full sm:w-56 pl-9 pr-3 py-2 text-xs frost-surface-light rounded-xl text-[#0F1E2E] placeholder:text-[#4A6178] focus:outline-none focus:ring-2 focus:ring-[#0F1E2E]"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div role="group" aria-label="Filter by season status" className="frost-surface-light flex flex-wrap sm:inline-flex items-center gap-1 p-1 rounded-xl max-w-full">
            {([
              { id: 'all' as const, label: 'All Keepsakes' },
              { id: 'current' as const, label: 'Current Winter Edition' },
              { id: 'memories' as const, label: 'Archived Memories' },
            ]).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setScope(tab.id)}
                aria-pressed={scope === tab.id}
                className={`btn-spring px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap cursor-pointer ${
                  scope === tab.id ? 'bg-[#6E2236] text-white' : 'text-[#354C63] hover:text-[#0F1E2E] hover:bg-white/60'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <p className="inline-flex items-center gap-1.5 text-xs text-[#354C63]">
            <Archive className="w-3.5 h-3.5 text-[#6E2236] shrink-0" />
            <span>Past holiday releases stay preserved in the Archive as memories after Christmas.</span>
          </p>
        </div>

        {filteredItems.length === 0 ? (
          <div className="frost-surface-light rounded-2xl p-10 text-center">
            <p className="font-subheading text-xl text-[#0F1E2E] mb-1">
              {scope === 'memories'
                ? 'Seasonal editions move into Archived Memories right after Christmas.'
                : `No Winter Special Edition items match “${query}”.`}
            </p>
            <p className="text-sm text-[#354C63] mb-4">
              Try switching back to All Keepsakes or clearing your search query.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('All');
                setScope('all');
                setQuery('');
              }}
              className="btn-spring px-4 py-2 text-xs font-semibold bg-[#0F1E2E] text-white rounded-lg hover:bg-[#1C324A] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {filteredItems.map((item) => (
              <article key={item.id} className="frost-surface-light rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row gap-5 items-start">
                <button
                  type="button"
                  onClick={() => onInspectItem(item.index < WINTER_MAIL_ITEMS.length ? item.index : 0)}
                  aria-label={`Inspect ${item.title}`}
                  className="btn-spring w-full sm:w-28 h-36 bg-[#E3EDF6]/75 border border-[#C6D8E9] rounded-xl p-2.5 flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <LetterArtwork
                    src={item.imagePath}
                    alt={`${item.title} preview`}
                    isLetter={item.kind === 'letter'}
                    className="max-h-28 w-auto object-contain pixelated-img"
                  />
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <span className="font-subheading text-lg text-[#6E2236] leading-none">
                      {item.category} · {item.isMemory ? `${item.archivedYear ?? 2026} Memory` : 'Current Winter'}
                    </span>
                    <span className="text-sm font-tabular font-medium text-[#354C63]">
                      {formatItemDimension(item.dimensions, unit)}
                    </span>
                  </div>
                  <h3 className="font-display text-[28px] leading-[1.08] text-[#0F1E2E] mb-1.5 break-words">{item.title}</h3>
                  <p className="text-sm text-[#354C63] mb-3 leading-relaxed">{item.story}</p>
                  <ul className="space-y-1.5 text-xs text-[#23394F] pt-2 border-t border-[#C4D7E8]/60">
                    {item.highlights.map((hl) => (
                      <li key={hl} className="leading-relaxed break-words">{hl}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
