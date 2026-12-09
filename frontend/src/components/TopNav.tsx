import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { siteConfig } from '../config/siteConfig.ts';

export type ActivePage = 'home' | 'about' | 'privacy';

interface TopNavProps {
  activePage: ActivePage;
  onNavigateHomeSection: (sectionId: 'dispatch' | 'contents' | 'archive' | 'subscribe') => void;
  onNavigateAbout: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  activePage,
  onNavigateHomeSection,
  onNavigateAbout,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSection = (sectionId: 'dispatch' | 'contents' | 'archive' | 'subscribe') => {
    setMobileOpen(false);
    onNavigateHomeSection(sectionId);
  };

  const handleAbout = () => {
    setMobileOpen(false);
    onNavigateAbout();
  };

  return (
    <header className="sticky top-0 z-40 w-full frost-surface-dark border-x-0 border-t-0 text-[#F4F8FD]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
        <button
          type="button"
          onClick={() => handleSection('dispatch')}
          className="font-display text-2xl tracking-wide leading-none text-[#F4F8FD] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DCEAF8] rounded-sm"
        >
          {siteConfig.brandName}
        </button>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-sm font-medium text-[#D3E2F2]">
          <button
            type="button"
            onClick={() => handleSection('dispatch')}
            className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Envelope
          </button>
          <button
            type="button"
            onClick={() => handleSection('contents')}
            className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Items
          </button>
          <button
            type="button"
            onClick={() => handleSection('archive')}
            className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Archive
          </button>
          <button
            type="button"
            onClick={handleAbout}
            aria-current={activePage === 'about' ? 'page' : undefined}
            className={`hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activePage === 'about' ? 'text-white underline underline-offset-4' : ''
            }`}
          >
            About Us
          </button>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleSection('subscribe')}
            className="btn-spring px-4 py-2 text-xs font-semibold tracking-wide bg-[#DCEAF8] hover:bg-white text-[#0F1E2E] rounded-lg whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Join {siteConfig.brandName}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="btn-spring md:hidden p-2.5 rounded-lg bg-white/12 hover:bg-white/20 text-[#F4F8FD] border border-white/20 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DCEAF8]"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden px-4 pb-3 pt-1 flex items-center justify-around gap-1 border-t border-white/12 text-xs font-medium text-[#E6F0FA]"
        >
          <button type="button" onClick={() => handleSection('dispatch')} className="px-2.5 py-2 rounded-md hover:bg-white/10 whitespace-nowrap cursor-pointer">
            Envelope
          </button>
          <button type="button" onClick={() => handleSection('contents')} className="px-2.5 py-2 rounded-md hover:bg-white/10 whitespace-nowrap cursor-pointer">
            Items
          </button>
          <button type="button" onClick={() => handleSection('archive')} className="px-2.5 py-2 rounded-md hover:bg-white/10 whitespace-nowrap cursor-pointer">
            Archive
          </button>
          <button
            type="button"
            onClick={handleAbout}
            className={`px-2.5 py-2 rounded-md hover:bg-white/10 whitespace-nowrap cursor-pointer ${
              activePage === 'about' ? 'bg-white/15 text-white font-semibold' : ''
            }`}
          >
            About Us
          </button>
        </nav>
      )}
    </header>
  );
};
