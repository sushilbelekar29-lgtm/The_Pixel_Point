import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { MeasurementUnit, WINTER_MAIL_ITEMS } from './data/winterMailClub.ts';
import { ActivePage, TopNav } from './components/TopNav.tsx';
import { HeroEnvelopeSection } from './components/HeroEnvelopeSection.tsx';
import { ContentsShowcaseSection } from './components/ContentsShowcaseSection.tsx';
import { ArchiveSection } from './components/ArchiveSection.tsx';
import { SubscribeSection } from './components/SubscribeSection.tsx';
import { Footer } from './components/Footer.tsx';
import { ItemInspectorModal } from './components/ItemInspectorModal.tsx';

const AboutUsPage = lazy(() =>
  import('./components/AboutUsPage.tsx').then((m) => ({ default: m.AboutUsPage }))
);

const PrivacyPolicyPage = lazy(() =>
  import('./components/PrivacyPolicyPage.tsx').then((m) => ({ default: m.PrivacyPolicyPage }))
);

function getInitialPage(): ActivePage {
  if (window.location.hash === '#/about') return 'about';
  if (window.location.hash === '#/privacy') return 'privacy';
  return 'home';
}

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>(getInitialPage);
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [selectedItemIndex, setSelectedItemIndex] = useState<number | null>(null);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [unit, setUnit] = useState<MeasurementUnit>('in');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' || params.get('open') === '1') {
      setEnvelopeOpen(true);
    }
    const onHashChange = () => {
      if (window.location.hash === '#/about') setActivePage('about');
      else if (window.location.hash === '#/privacy') setActivePage('privacy');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateToHomeSection = useCallback((sectionId: 'dispatch' | 'contents' | 'archive' | 'subscribe') => {
    if (window.location.hash === '#/about' || window.location.hash === '#/privacy') {
      window.history.replaceState(null, '', `#${sectionId}`);
    }
    setActivePage('home');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      });
    });
  }, []);

  const navigateToAbout = useCallback(() => {
    window.history.replaceState(null, '', '#/about');
    setActivePage('about');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateToPrivacy = useCallback(() => {
    window.history.replaceState(null, '', '#/privacy');
    setActivePage('privacy');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleOpen = useCallback(() => {
    setEnvelopeOpen((prev) => {
      const next = !prev;
      if (!next) setSelectedItemIndex(null);
      return next;
    });
  }, []);

  const handleSelectItem = useCallback((index: number) => {
    setEnvelopeOpen(true);
    setSelectedItemIndex(index);
    setInspectorOpen(true);
  }, []);

  const handleFocusIn3D = useCallback((index: number) => {
    setActivePage('home');
    setEnvelopeOpen(true);
    setSelectedItemIndex(index);
    setInspectorOpen(false);
    requestAnimationFrame(() => {
      document.getElementById('dispatch')?.scrollIntoView({ behavior: 'smooth' });
    });
  }, []);

  const inspectedItem =
    inspectorOpen && selectedItemIndex !== null ? WINTER_MAIL_ITEMS[selectedItemIndex] ?? null : null;

  return (
    <div className="min-h-screen flex flex-col text-[#0F1E2E]">
      <TopNav
        activePage={activePage}
        onNavigateHomeSection={navigateToHomeSection}
        onNavigateAbout={navigateToAbout}
      />

      <main className="flex-1">
        {activePage === 'about' ? (
          <Suspense fallback={<div className="py-24 text-center text-sm text-[#354C63]">Loading studio story...</div>}>
            <AboutUsPage
              onOpenEnvelope={() => {
                setEnvelopeOpen(true);
                navigateToHomeSection('dispatch');
              }}
              onExploreItems={() => navigateToHomeSection('contents')}
              onJoinClub={() => navigateToHomeSection('subscribe')}
            />
          </Suspense>
        ) : activePage === 'privacy' ? (
          <Suspense fallback={<div className="py-24 text-center text-sm text-[#354C63]">Loading Privacy Policy...</div>}>
            <PrivacyPolicyPage
              onBackHome={() => navigateToHomeSection('dispatch')}
              onJoinClub={() => navigateToHomeSection('subscribe')}
            />
          </Suspense>
        ) : (
          <>
            <HeroEnvelopeSection
              isOpen={envelopeOpen}
              selectedItemIndex={selectedItemIndex}
              unit={unit}
              onToggleOpen={handleToggleOpen}
              onSelectItem={handleSelectItem}
            />
            <ContentsShowcaseSection
              unit={unit}
              onInspectItem={handleSelectItem}
              onFocusIn3D={handleFocusIn3D}
            />
            <ArchiveSection unit={unit} onInspectItem={handleSelectItem} />
            <SubscribeSection onNavigatePrivacy={navigateToPrivacy} />
          </>
        )}
      </main>

      <Footer
        onNavigateHomeSection={navigateToHomeSection}
        onNavigateAbout={navigateToAbout}
        onNavigatePrivacy={navigateToPrivacy}
      />

      <ItemInspectorModal
        item={inspectedItem}
        unit={unit}
        onChangeUnit={setUnit}
        onClose={() => setInspectorOpen(false)}
        onSelectIndex={(idx) => setSelectedItemIndex(idx)}
      />

      <Analytics />
      <SpeedInsights />
    </div>
  );
}
