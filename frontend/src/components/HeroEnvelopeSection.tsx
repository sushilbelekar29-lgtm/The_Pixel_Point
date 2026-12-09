import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import { siteConfig } from '../config/siteConfig.ts';
import { WINTER_MAIL_ITEMS, MailClubItem, MeasurementUnit } from '../data/winterMailClub.ts';
import { computeWheelArcSlot, formatItemDimension } from '../utils/mailClubLogic.ts';
import type { EnvelopeSceneController } from '../three/envelopeScene.ts';

interface HeroEnvelopeSectionProps {
  isOpen: boolean;
  selectedItemIndex: number | null;
  unit: MeasurementUnit;
  onToggleOpen: () => void;
  onSelectItem: (index: number) => void;
}

export const HeroEnvelopeSection: React.FC<HeroEnvelopeSectionProps> = ({
  isOpen,
  selectedItemIndex,
  unit,
  onToggleOpen,
  onSelectItem,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<EnvelopeSceneController | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [webglFallback, setWebglFallback] = useState(false);
  const [isWideDock, setIsWideDock] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 640px)').matches : true
  );

  const callbacksRef = useRef({ onToggleOpen, onSelectItem });
  callbacksRef.current = { onToggleOpen, onSelectItem };

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 640px)');
    const update = () => setIsWideDock(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    let cancelled = false;
    let controller: EnvelopeSceneController | null = null;

    import('../three/envelopeScene.ts')
      .then(({ mountWinterEnvelopeScene }) => {
        if (cancelled) return;
        controller = mountWinterEnvelopeScene(container, {
          onToggleOpen: () => callbacksRef.current.onToggleOpen(),
          onSelectItem: (idx) => callbacksRef.current.onSelectItem(idx),
          onHoverItem: (idx) => setHoveredIndex(idx),
          onContextError: () => setWebglFallback(true),
        });
        controllerRef.current = controller;
      })
      .catch(() => {
        if (!cancelled) setWebglFallback(true);
      });

    return () => {
      cancelled = true;
      controller?.dispose();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    controllerRef.current?.setOpen(isOpen);
    document.body.setAttribute('data-envelope-state', isOpen ? 'open' : 'closed');
  }, [isOpen]);

  useEffect(() => {
    controllerRef.current?.setSelectedIndex(selectedItemIndex);
    document.body.setAttribute(
      'data-selected-item',
      selectedItemIndex !== null ? WINTER_MAIL_ITEMS[selectedItemIndex]?.id ?? '' : 'none'
    );
  }, [selectedItemIndex]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key.toLowerCase() === 'h') setDockCollapsed((prev) => !prev);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const hoveredItem: MailClubItem | null = hoveredIndex !== null ? WINTER_MAIL_ITEMS[hoveredIndex] ?? null : null;

  const openSlot = isWideDock ? computeWheelArcSlot(0, 7, 13, 5) : { yOffsetPx: 0, rotateDeg: -1.5 };
  const resetSlot = isWideDock ? computeWheelArcSlot(6, 7, 13, 5) : { yOffsetPx: 0, rotateDeg: 1.5 };

  return (
    <section
      id="dispatch"
      className="relative w-full h-[calc(100dvh-4rem)] min-h-[560px] bg-[#131B26] overflow-hidden select-none"
    >
      <div ref={mountRef} className="absolute inset-0 w-full h-full" aria-label="Interactive 3D winter maroon envelope scene" />

      {webglFallback && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#131B26] px-6 text-center z-10">
          <div className="max-w-3xl w-full frost-surface-dark rounded-2xl p-6 sm:p-8">
            <h2 className="font-display text-3xl sm:text-4xl text-[#F4F8FD] mb-6">
              {siteConfig.brandName}: Winter Envelope
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {WINTER_MAIL_ITEMS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectItem(idx)}
                  className="btn-spring flex flex-col items-center gap-2 p-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 cursor-pointer"
                >
                  <img src={item.imagePath} alt={item.title} width={64} height={80} className="w-16 h-20 object-contain pixelated-img" />
                  <span className="text-xs font-medium text-[#F4F8FD] truncate w-full">{item.shortLabel}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {hoveredItem && isOpen && (
        <div className="pointer-events-none absolute top-4 right-4 sm:right-6 z-20 hidden sm:block frost-surface-dark rounded-xl px-4 py-2.5 text-right max-w-xs">
          <p className="text-sm font-semibold text-[#F4F8FD]">{hoveredItem.title}</p>
          <p className="text-xs font-tabular text-[#C9DDF2]">{formatItemDimension(hoveredItem.dimensions, unit)}</p>
        </div>
      )}

      <div className="absolute bottom-2.5 sm:bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center max-w-[min(980px,96vw)] w-full px-2 sm:px-3 pointer-events-none">
        <div className="mb-2 flex items-center gap-2 pointer-events-none">
          <button
            type="button"
            onClick={() => setDockCollapsed((prev) => !prev)}
            aria-expanded={!dockCollapsed}
            className="btn-spring pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium text-[#E5EFFA] hover:text-white frost-surface-dark rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {dockCollapsed ? <><ChevronUp className="w-3.5 h-3.5" />Show Controls</> : <><ChevronDown className="w-3.5 h-3.5" />Hide Controls</>}
          </button>

          <a
            href="#contents"
            className="btn-spring pointer-events-auto inline-flex items-center px-3 py-1.5 text-[11px] font-medium text-[#E5EFFA] hover:text-white frost-surface-dark rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Explore Keepsakes
          </a>
        </div>

        {!dockCollapsed && (
          <div
            role="toolbar"
            aria-label="Envelope and item controls"
            className="relative pointer-events-auto w-full frost-surface-dark rounded-t-[2.25rem] rounded-b-2xl sm:rounded-t-[999px] sm:rounded-b-[1.5rem] px-3 pt-4 pb-2.5 sm:px-6 sm:pt-4 sm:pb-6 flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-2 gap-y-2.5 sm:gap-1.5 lg:gap-2 overflow-hidden"
          >
            <svg
              viewBox="0 0 1000 32"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute top-1 left-4 right-4 h-5 w-[calc(100%-2rem)] opacity-35"
            >
              <path d="M 10 28 Q 500 -4 990 28" fill="none" stroke="#DCEAF8" strokeWidth="1.5" />
            </svg>

            <button
              type="button"
              onClick={onToggleOpen}
              style={{ '--wheel-y': `${openSlot.yOffsetPx}px`, '--wheel-rot': `${openSlot.rotateDeg}deg` } as React.CSSProperties}
              className={`wheel-slot order-2 sm:order-none flex-1 sm:flex-none max-w-[48%] sm:max-w-none inline-flex items-center justify-center px-3 sm:px-3.5 py-2 text-xs font-semibold rounded-xl whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                isOpen
                  ? 'bg-white/16 text-[#F4F8FD] hover:bg-white/24 border border-white/25'
                  : 'bg-[#DCEAF8] text-[#0F1E2E] hover:bg-white border border-white'
              }`}
            >
              {isOpen ? 'Close Envelope' : 'Open Envelope'}
            </button>

            <div className="order-1 sm:order-none w-full sm:w-auto sm:flex-1 grid grid-cols-5 sm:flex items-center justify-center gap-1 min-w-0 pb-1 sm:pb-0">
              {WINTER_MAIL_ITEMS.map((item, idx) => {
                const isSelected = selectedItemIndex === idx;
                const slot = isWideDock
                  ? computeWheelArcSlot(idx + 1, 7, 13, 5)
                  : computeWheelArcSlot(idx, 5, 7, 3.5);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectItem(idx)}
                    aria-pressed={isSelected}
                    aria-label={item.shortLabel}
                    style={{ '--wheel-y': `${slot.yOffsetPx}px`, '--wheel-rot': `${slot.rotateDeg}deg` } as React.CSSProperties}
                    className={`wheel-slot inline-flex items-center justify-center px-1 sm:px-2 lg:px-2.5 py-1.5 sm:py-2 text-[10.5px] sm:text-[11px] lg:text-xs font-medium rounded-xl border whitespace-nowrap min-w-0 sm:shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                      isSelected
                        ? 'bg-[#DCEAF8] border-white text-[#0F1E2E] font-semibold'
                        : 'bg-white/10 border-white/20 text-[#EAF2FA] hover:bg-white/20 hover:text-white'
                    }`}
                  >
                    <span className="truncate lg:hidden">{item.shortLabel.split(' ')[0]}</span>
                    <span className="hidden lg:inline">{item.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => controllerRef.current?.resetCamera()}
              aria-label="Reset 3D camera angle"
              style={{ '--wheel-y': `${resetSlot.yOffsetPx}px`, '--wheel-rot': `${resetSlot.rotateDeg}deg` } as React.CSSProperties}
              className="wheel-slot order-3 sm:order-none flex-1 sm:flex-none max-w-[48%] sm:max-w-none inline-flex items-center justify-center gap-1.5 px-3 sm:px-3 py-2 text-xs font-medium text-[#EAF2FA] hover:text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>Reset View</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
