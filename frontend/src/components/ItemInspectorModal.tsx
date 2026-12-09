import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, RefreshCw, X } from 'lucide-react';
import { siteConfig } from '../config/siteConfig.ts';
import {
  MailClubItem,
  MeasurementUnit,
  MONTHLY_CURATION_SAMPLES,
  WINTER_MAIL_ITEMS,
} from '../data/winterMailClub.ts';
import { formatItemDimension, formatLetterLines } from '../utils/mailClubLogic.ts';
import { LetterArtwork } from './LetterArtwork.tsx';

const STICKER_SPRITES = [
  { name: 'Sakura Blossom', note: 'Soft pastel 5-petal blossom for corner accents' },
  { name: 'Pixel Rose', note: 'Crisp crimson and emerald thorny stem' },
  { name: 'Twin Cherries', note: 'Glossy ruby fruit with dark pixel outline' },
  { name: 'Instant Camera', note: 'Blush-pink retro camera ejecting a warm frame' },
  { name: 'Sleeping Book Cat', note: 'Calico cat curled atop three stacked hardcovers' },
  { name: 'Hearth Flame', note: 'Crackling winter campfire pixel sprite' },
  { name: 'Triple Heart Bar', note: 'Classic arcade three-life heart meter' },
  { name: 'Ruby Pixel Heart', note: 'Faceted gem-shaded pink heart sticker' },
  { name: 'Winter Red Flora', note: 'Tall scarlet bloom with mossy leaves' },
];

const UNITS: MeasurementUnit[] = ['in', 'mm', 'cm'];

interface ItemInspectorModalProps {
  item: MailClubItem | null;
  unit: MeasurementUnit;
  onChangeUnit: (unit: MeasurementUnit) => void;
  onClose: () => void;
  onSelectIndex: (index: number) => void;
}

export const ItemInspectorModal: React.FC<ItemInspectorModalProps> = ({
  item,
  unit,
  onChangeUnit,
  onClose,
  onSelectIndex,
}) => {
  const [activeStickerIdx, setActiveStickerIdx] = useState(4);
  const [curationIdx, setCurationIdx] = useState(0);

  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onSelectIndex((item.index + 1) % WINTER_MAIL_ITEMS.length);
      if (e.key === 'ArrowLeft') onSelectIndex((item.index - 1 + WINTER_MAIL_ITEMS.length) % WINTER_MAIL_ITEMS.length);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, onClose, onSelectIndex]);

  if (!item) return null;

  const sampleCuration = MONTHLY_CURATION_SAMPLES[curationIdx % MONTHLY_CURATION_SAMPLES.length];
  const letterLines = formatLetterLines(sampleCuration.text, 8);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="inspector-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0B1522]/75 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-4xl bg-[#F4F8FC]/95 backdrop-blur-md text-[#0F1E2E] rounded-2xl border border-[#B8CEE2] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-[#C4D7E8] bg-white/75">
          <div className="flex flex-wrap items-center gap-3 text-sm font-tabular text-[#23394F] min-w-0">
            <span className="font-subheading text-lg text-[#6E2236] leading-none shrink-0">{item.category}</span>
            <span className="shrink-0">{formatItemDimension(item.dimensions, unit)}</span>
            <span className="font-subheading hidden sm:inline text-base text-[#354C63] leading-none">{item.materialSpec}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div role="group" aria-label="Switch measurement unit" className="hidden sm:flex items-center gap-0.5 p-0.5 rounded-lg border border-[#B8CEE2] bg-white/80">
              {UNITS.map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => onChangeUnit(u)}
                  aria-pressed={unit === u}
                  className={`px-2 py-1 text-xs font-tabular font-semibold rounded-md cursor-pointer ${
                    unit === u ? 'bg-[#0F1E2E] text-white' : 'text-[#354C63] hover:text-[#0F1E2E]'
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onSelectIndex((item.index - 1 + WINTER_MAIL_ITEMS.length) % WINTER_MAIL_ITEMS.length)}
              aria-label="Previous item"
              className="btn-spring p-2 rounded-lg border border-[#B8CEE2] bg-white/85 hover:bg-white text-[#0F1E2E] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onSelectIndex((item.index + 1) % WINTER_MAIL_ITEMS.length)}
              aria-label="Next item"
              className="btn-spring p-2 rounded-lg border border-[#B8CEE2] bg-white/85 hover:bg-white text-[#0F1E2E] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close item inspector"
              className="btn-spring p-2 rounded-lg border border-[#B8CEE2] bg-white/85 hover:bg-white text-[#0F1E2E] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 overflow-y-auto">
          <div className="md:col-span-6 bg-[#E3EDF6]/75 p-6 sm:p-8 flex items-center justify-center border-b md:border-b-0 md:border-r border-[#C4D7E8] min-h-[240px]">
            <div className="relative bg-white p-3 rounded-xl border border-[#C4D7E8] shadow-sm max-w-full">
              <LetterArtwork
                src={item.imagePath}
                alt={item.title}
                isLetter={item.kind === 'letter'}
                className="max-h-[240px] sm:max-h-[360px] w-auto object-contain pixelated-img mx-auto"
              />
              {item.kind === 'letter' && (
                <div aria-label="Letter preview overlay" className="pointer-events-none absolute left-[19%] right-[19%] top-[41%] bottom-[17%] flex flex-col justify-between py-1">
                  {letterLines.map((line, i) => (
                    <span key={i} className="text-[9px] sm:text-[10px] leading-none font-tabular text-[#2B2B2B] truncate">
                      {line}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="md:col-span-6 p-5 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <h2 id="inspector-title" className="font-display text-3xl sm:text-4xl leading-[1.06] text-[#0F1E2E] mb-3">
                {item.title}
              </h2>
              <p className="text-sm sm:text-base text-[#1E3348] leading-relaxed mb-4">{item.summary}</p>
              <p className="text-sm text-[#354C63] leading-relaxed mb-6">{item.story}</p>

              <div className="pt-4 border-t border-[#C4D7E8] space-y-3">
                <div>
                  <h3 className="font-subheading text-lg text-[#0F1E2E] leading-snug mb-1">Display & Keepsake Notes</h3>
                  <p className="text-xs text-[#354C63] leading-relaxed">{item.collectorNote}</p>
                </div>
                <div>
                  <h3 className="font-subheading text-lg text-[#0F1E2E] leading-snug mb-1.5">Ink Palette</h3>
                  <div className="flex flex-wrap items-center gap-3">
                    {item.paletteHex.map((hex) => (
                      <div key={hex} className="flex items-center gap-1.5">
                        <span className="w-4 h-4 rounded-sm border border-[#A8C2DA] inline-block" style={{ backgroundColor: hex }} />
                        <span className="text-xs font-tabular text-[#354C63]">{hex}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {item.kind === 'letter' && (
                <div className="mt-6 pt-4 border-t border-[#C4D7E8]">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <p className="font-subheading text-lg text-[#0F1E2E] leading-snug">
                      {sampleCuration.editionLabel}
                    </p>
                    <button
                      type="button"
                      onClick={() => setCurationIdx((prev) => prev + 1)}
                      className="btn-spring inline-flex items-center gap-1 text-xs font-semibold text-[#6E2236] hover:underline cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      Preview Another Dispatch Note
                    </button>
                  </div>
                  <p className="text-xs text-[#354C63] leading-relaxed bg-white/80 border border-[#C4D7E8] rounded-xl p-3">
                    {sampleCuration.text}
                  </p>
                  <p className="text-xs text-[#455E77] mt-1.5">
                    Each monthly envelope carries a fresh winter note written by {siteConfig.brandName}.
                  </p>
                </div>
              )}

              {item.kind === 'stickers' && (
                <div className="mt-6 pt-4 border-t border-[#C4D7E8]">
                  <p className="font-subheading text-lg text-[#0F1E2E] leading-snug mb-2">
                    Inspect All 9 Vinyl Sprites
                  </p>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {STICKER_SPRITES.map((sprite, idx) => (
                      <button
                        key={sprite.name}
                        type="button"
                        onClick={() => setActiveStickerIdx(idx)}
                        className={`btn-spring px-2.5 py-1 text-xs rounded-lg border cursor-pointer ${
                          activeStickerIdx === idx
                            ? 'bg-[#0F1E2E] text-white border-[#0F1E2E]'
                            : 'bg-white/80 text-[#354C63] border-[#B8CEE2] hover:bg-white'
                        }`}
                      >
                        {sprite.name}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-[#354C63]">{STICKER_SPRITES[activeStickerIdx]?.note}</p>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[#C4D7E8] space-y-3">
              <p className="text-[11px] text-[#455E77]">
                Acknowledgement: Images shown are for illustration purposes only and are not completely identical to the original physical items.
              </p>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-subheading text-base text-[#455E77]">
                  {item.shortLabel}
                </span>
                <a
                  href="#subscribe"
                  onClick={onClose}
                  className="btn-spring px-4 py-2 text-xs font-semibold bg-[#6E2236] hover:bg-[#591A2B] text-white rounded-lg whitespace-nowrap"
                >
                  Join {siteConfig.brandName}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
