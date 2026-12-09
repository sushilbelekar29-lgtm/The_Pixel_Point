import React from 'react';
import { siteConfig } from '../config/siteConfig.ts';

interface FooterProps {
  onNavigateHomeSection?: (sectionId: 'dispatch' | 'contents' | 'archive' | 'subscribe') => void;
  onNavigateAbout?: () => void;
  onNavigatePrivacy?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigateHomeSection,
  onNavigateAbout,
  onNavigatePrivacy,
}) => {
  const currentYear = new Date().getFullYear();

  const socialEntries = [
    {
      name: 'Instagram',
      href: siteConfig.socialLinks.instagram,
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      ),
    },
    {
      name: 'X',
      href: siteConfig.socialLinks.x,
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    },
    {
      name: 'YouTube',
      href: siteConfig.socialLinks.youtube,
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2.5" y="5" width="19" height="14" rx="4" />
          <polygon points="10,9 16,12 10,15" fill="currentColor" stroke="none" />
        </svg>
      ),
    },
    {
      name: 'Patreon',
      href: siteConfig.socialLinks.patreon,
      icon: (
        <img
          src="/assets/aistudio/patreon_6c568bd8.svg"
          alt="Patreon logo"
          width={16}
          height={16}
          className="w-4 h-4 object-contain shrink-0"
        />
      ),
    },
  ].filter((item): item is { name: string; href: string; icon: React.JSX.Element } => Boolean(item.href));

  return (
    <footer className="py-10 sm:py-12 px-4 sm:px-6 bg-[#DFEAF4]/90 text-[#354C63]">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-sm">
            <p className="font-display text-2xl leading-none text-[#0F1E2E]">{siteConfig.brandName}</p>
            <p className="text-sm text-[#354C63] mt-1.5 leading-relaxed">
              {siteConfig.brandTagline}: paper art prints, curated letters, vinyl stickers, and bookmarks sent together.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap lg:flex-nowrap sm:items-center gap-4 lg:gap-5 w-full lg:w-auto justify-between lg:justify-end">
            <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-4 text-xs font-medium">
              <button type="button" onClick={() => onNavigateHomeSection?.('dispatch')} className="hover:text-[#0F1E2E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer">3D Envelope</button>
              <button type="button" onClick={() => onNavigateHomeSection?.('contents')} className="hover:text-[#0F1E2E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer">Items</button>
              <button type="button" onClick={() => onNavigateHomeSection?.('archive')} className="hover:text-[#0F1E2E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer">Archive</button>
              <button type="button" onClick={() => onNavigateAbout?.()} className="hover:text-[#0F1E2E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer">About Us</button>
              <button type="button" onClick={() => onNavigateHomeSection?.('subscribe')} className="hover:text-[#0F1E2E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer">Subscribe</button>
              <button type="button" onClick={() => onNavigatePrivacy?.()} className="hover:text-[#0F1E2E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer">Privacy Policy</button>
            </nav>

            <div role="group" aria-label="Social media links" className="flex flex-wrap items-center gap-1.5">
              {socialEntries.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${siteConfig.brandName} on ${social.name}`}
                  className="btn-spring frost-surface-light inline-flex items-center gap-1.5 px-2.5 min-h-[40px] text-xs font-medium text-[#0F1E2E] hover:bg-white/95 rounded-lg whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F1E2E]"
                >
                  {social.icon}
                  <span>{social.name}</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-7 pt-5 border-t border-[#B8CEE2]/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <p className="text-[#354C63]">
            © {currentYear} {siteConfig.brandName}. Privacy inquiries: {siteConfig.privacyContactEmail}
          </p>
          <p className="font-subheading text-lg text-[#6E2236]">
            “{siteConfig.studioOriginQuote}”
          </p>
        </div>
      </div>
    </footer>
  );
};
