import React from 'react';
import { MeasurementUnit, WINTER_MAIL_ITEMS } from '../data/winterMailClub.ts';
import { formatItemDimension } from '../utils/mailClubLogic.ts';
import { LetterArtwork } from './LetterArtwork.tsx';

interface ContentsShowcaseSectionProps {
  unit: MeasurementUnit;
  onInspectItem: (index: number) => void;
  onFocusIn3D: (index: number) => void;
}

export const ContentsShowcaseSection: React.FC<ContentsShowcaseSectionProps> = ({
  unit,
  onInspectItem,
  onFocusIn3D,
}) => (
  <section id="contents" className="scroll-mt-16 py-16 sm:py-20 px-4 sm:px-6 border-b border-[#B8CEE2]/60">
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
        <div className="max-w-2xl">
          <h2
            className="font-display text-4xl sm:text-5xl text-[#0F1E2E] leading-[1.04]"
            style={{ textWrap: 'balance' }}
          >
            Five Keepsakes Inside Every Envelope
          </h2>
        </div>
        <p className="text-base text-[#23394F] max-w-md leading-relaxed">
          Inside every maroon paper envelope sit our Winter Pond Duckling and Frostcap Mushroom prints, a freshly
          written A4 studio letter, a nine-sprite vinyl sticker sheet, and the Campfire Cat starry bookmark.
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-5 sm:gap-6">
        {WINTER_MAIL_ITEMS.map((item, idx) => (
          <article
            key={item.id}
            className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)] frost-surface-light rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5 min-w-0"
          >
            <div className="flex flex-col gap-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-tabular text-[#354C63]">
                <span className="font-subheading text-lg text-[#6E2236] leading-none">{item.category}</span>
                <span>{formatItemDimension(item.dimensions, unit)}</span>
              </div>

              <button
                type="button"
                onClick={() => onInspectItem(idx)}
                aria-label={`Inspect ${item.title}`}
                className="btn-spring group w-full h-48 sm:h-52 bg-[#E3EDF6]/75 border border-[#C6D8E9] rounded-xl p-4 flex items-center justify-center overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F1E2E]"
              >
                <LetterArtwork
                  src={item.imagePath}
                  alt={item.title}
                  isLetter={item.kind === 'letter'}
                  className="max-h-40 sm:max-h-44 w-auto object-contain pixelated-img transition-transform duration-200 group-hover:scale-105"
                />
              </button>

              <div className="min-w-0">
                <h3 className="font-display text-[28px] leading-[1.08] text-[#0F1E2E] mb-1.5 break-words">
                  {item.title}
                </h3>
                <p className="font-subheading text-lg text-[#6E2236] leading-snug mb-2">
                  {item.materialSpec}
                </p>
                <p className="text-sm text-[#354C63] leading-relaxed">{item.summary}</p>
              </div>
            </div>

            <div className="pt-4 border-t border-[#C4D7E8]/70 flex flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={() => onInspectItem(idx)}
                className="btn-spring px-3.5 py-2 text-xs font-semibold text-[#6E2236] bg-white/75 hover:bg-white border border-[#C4D7E8] rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F1E2E]"
              >
                Inspect Keepsake
              </button>
              <button
                type="button"
                onClick={() => onFocusIn3D(idx)}
                className="btn-spring px-3.5 py-2 text-xs font-medium text-[#2A4259] hover:text-[#0F1E2E] bg-white/50 hover:bg-white/85 rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F1E2E]"
              >
                View in 3D
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  </section>
);
