import React, { useState, useEffect } from 'react';
import { AudienceTier, Currency, TourPackage } from './types';
import { TRANSLATIONS } from './data/translations';
import { TOUR_PACKAGES } from './data/packagesData';

// Component Imports
import { Header } from './components/Header';
import { HeroCarousel } from './components/HeroCarousel';
import { CategoryCarousel } from './components/CategoryCarousel';
import { FeaturedDealsCarousel } from './components/FeaturedDealsCarousel';
import { CaravanBuilder } from './components/CaravanBuilder';
import { TestimonialSlider } from './components/TestimonialSlider';
import { PartnerAccoladeSlider } from './components/PartnerAccoladeSlider';
import { Footer } from './components/Footer';
import { BookingModal } from './components/BookingModal';

// View Imports
import { DestinationsView } from './views/DestinationsView';
import { PackagesView } from './views/PackagesView';
import { ItineraryDetailView } from './views/ItineraryDetailView';
import { AboutView } from './views/AboutView';
import { BlogView } from './views/BlogView';
import { ContactView } from './views/ContactView';

const VIEW_PATHS: Record<string, string> = {
  home: '/',
  destinations: '/destinations',
  packages: '/packages',
  builder: '/builder',
  about: '/about',
  gazette: '/gazette',
  contact: '/contact',
};

const VIEW_META: Record<string, { title: string; description: string }> = {
  home: {
    title: 'The Eastern Caravan — Land of Tigers, Tea, and Tagore',
    description:
      'Explore Eastern India with The Eastern Caravan: bespoke Darjeeling tea estates, Sundarbans tiger safaris, and Tagore heritage tours.',
  },
  destinations: {
    title: 'Destinations Across Eastern India | The Eastern Caravan',
    description:
      'Discover Darjeeling tea hills, the Sundarbans mangrove delta, Shantiniketan, Dooars, and Sikkim with curated heritage guides.',
  },
  packages: {
    title: 'Curated Eastern India Expeditions | The Eastern Caravan',
    description:
      'Browse bespoke luxury and essential tour packages across Darjeeling, Sundarbans, Kaziranga, Shantiniketan, and Kolkata.',
  },
  builder: {
    title: 'Custom Caravan Builder | The Eastern Caravan',
    description:
      'Design your personalized Eastern India itinerary, choose stay tiers, select activities, and generate a custom expedition voucher.',
  },
  about: {
    title: 'Our Heritage & Conservation Ethos | The Eastern Caravan',
    description:
      'Learn about The Eastern Caravan philosophy, community conservation in the Sundarbans, and heritage stewardship across Bengal.',
  },
  gazette: {
    title: 'The Caravan Gazette — Stories & Field Notes | The Eastern Caravan',
    description:
      'Read field dispatches on Royal Bengal Tigers, single-estate Darjeeling flushes, Tagore poetry, and Himalayan biodiversity.',
  },
  contact: {
    title: 'Private Concierge & Contact | The Eastern Caravan',
    description:
      'Reach our Kolkata Park Street headquarters and Darjeeling planters desk for bespoke Eastern India travel consultations.',
  },
};

function resolveRouteFromPathname(pathname: string): { view: string; pkg: TourPackage | null } {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean.startsWith('/packages/')) {
    const slug = clean.slice('/packages/'.length);
    const matched = TOUR_PACKAGES.find((p) => p.slug === slug || p.id === slug) || null;
    if (matched) return { view: 'detail', pkg: matched };
    return { view: 'packages', pkg: null };
  }
  const matchedEntry = Object.entries(VIEW_PATHS).find(([, path]) => path === clean);
  return { view: matchedEntry ? matchedEntry[0] : 'home', pkg: null };
}

export default function App() {
  const initialRoute = resolveRouteFromPathname(
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  // Global Application States
  const [audienceTier, setAudienceTier] = useState<AudienceTier>('luxury');
  const [currency, setCurrency] = useState<Currency>('INR');
  const [currentView, setCurrentView] = useState<string>(initialRoute.view);
  const [selectedPackage, setSelectedPackage] = useState<TourPackage | null>(initialRoute.pkg);

  // Booking Modal State
  const [isBookingModalOpen, setIsBookingModalOpen] = useState<boolean>(false);
  const [activeBookingData, setActiveBookingData] = useState<{
    packageName: string;
    tier: AudienceTier;
    totalAmount: number;
    advanceAmount: number;
    travelers: number;
    startDate: string;
  } | null>(null);

  // Sync browser URL and dynamic SEO tags
  useEffect(() => {
    const targetPath =
      currentView === 'detail' && selectedPackage
        ? `/packages/${selectedPackage.slug}`
        : VIEW_PATHS[currentView] || '/';

    if (window.location.pathname !== targetPath) {
      try {
        window.history.pushState({ view: currentView, packageId: selectedPackage?.id }, '', targetPath);
      } catch {
        // Ignore history errors in restricted environments
      }
    }

    const pageUrl = window.location.origin + window.location.pathname;
    const meta =
      currentView === 'detail' && selectedPackage
        ? {
            title: `${selectedPackage.title} | The Eastern Caravan`,
            description: selectedPackage.shortDesc.slice(0, 158),
          }
        : VIEW_META[currentView] || VIEW_META.home;

    document.title = meta.title;

    const setMetaTag = (selector: string, attr: 'content' | 'href', value: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute(attr, value);
    };

    setMetaTag('meta[name="description"]', 'content', meta.description);
    setMetaTag('meta[property="og:title"]', 'content', meta.title);
    setMetaTag('meta[property="og:description"]', 'content', meta.description);
    setMetaTag('meta[property="og:url"]', 'content', pageUrl);
    setMetaTag('meta[name="twitter:title"]', 'content', meta.title);
    setMetaTag('meta[name="twitter:description"]', 'content', meta.description);
    setMetaTag('link[rel="canonical"]', 'href', pageUrl);

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentView, selectedPackage]);

  // Handle browser back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const resolved = resolveRouteFromPathname(window.location.pathname);
      setCurrentView(resolved.view);
      setSelectedPackage(resolved.pkg);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Handlers
  const handleOpenItineraryDetail = (pkg: TourPackage) => {
    setSelectedPackage(pkg);
    setCurrentView('detail');
  };

  const handleOpenBookingModal = (bookingData: {
    packageName: string;
    tier: AudienceTier;
    totalAmount: number;
    advanceAmount: number;
    travelers: number;
    startDate: string;
  }) => {
    setActiveBookingData(bookingData);
    setIsBookingModalOpen(true);
  };

  const handleBookFromPackage = (pkg: TourPackage, travelers: number = 2, tier: AudienceTier = audienceTier) => {
    const price = pkg.pricingINR[tier];
    const total = price * travelers;
    const advance = Math.round(total * 0.2);

    handleOpenBookingModal({
      packageName: pkg.title,
      tier: tier,
      totalAmount: total,
      advanceAmount: advance,
      travelers: travelers,
      startDate: pkg.nextDates[0] || '2026-11-15',
    });
  };

  const handleDestinationCategorySelect = (categoryId: string) => {
    setCurrentView('packages');
  };

  return (
    <div className="min-h-screen bg-[#F5EFE6] text-[#0F1A2F] flex flex-col font-sans selection:bg-[#D4AF37] selection:text-white">
      
      {/* Sticky Header Navigation */}
      <Header
        audienceTier={audienceTier}
        onAudienceTierChange={setAudienceTier}
        currency={currency}
        onCurrencyChange={setCurrency}
        currentView={currentView}
        onNavigate={(view) => {
          setCurrentView(view);
          if (view !== 'detail') setSelectedPackage(null);
        }}
        onOpenBuilder={() => setCurrentView('builder')}
      />

      {/* Main Content Routing */}
      <main className="flex-grow">
        
        {/* VIEW: HOME (The Grand Foyer) */}
        {currentView === 'home' && (
          <div className="space-y-0">
            {/* Cinematic Hero */}
            <HeroCarousel
              audienceTier={audienceTier}
              currency={currency}
              onOpenBuilder={() => setCurrentView('builder')}
              onExplorePackages={() => setCurrentView('packages')}
            />

            {/* Regional Landscapes & Terroirs Horizontal Showcase */}
            <CategoryCarousel
              audienceTier={audienceTier}
              currency={currency}
              onSelectCategory={(categoryId) => {
                setCurrentView('destinations');
              }}
              onViewAllDestinations={() => {
                setCurrentView('destinations');
              }}
            />

            {/* Limited-Slot Seasonal Privilege Deals */}
            <FeaturedDealsCarousel
              currentLanguage="en"
              audienceTier={audienceTier}
              currency={currency}
              onSelectPackage={handleOpenItineraryDetail}
              onBookDirect={(pkg) => handleBookFromPackage(pkg, 2, audienceTier)}
            />

            {/* Interactive Caravan Builder In Situ */}
            <div id="caravan-builder-section">
              <CaravanBuilder
                currentLanguage="en"
                audienceTier={audienceTier}
                onAudienceTierChange={setAudienceTier}
                currency={currency}
                onProceedToBooking={handleOpenBookingModal}
              />
            </div>

            {/* Voices of the Caravan (Testimonials) */}
            <TestimonialSlider currentLanguage="en" />

            {/* Infinite Partner & Accolades Marquee */}
            <PartnerAccoladeSlider />
          </div>
        )}

        {/* VIEW: DESTINATIONS */}
        {currentView === 'destinations' && (
          <DestinationsView
            currentLanguage="en"
            audienceTier={audienceTier}
            currency={currency}
            onSelectDestinationPackage={handleDestinationCategorySelect}
            onOpenBuilder={() => setCurrentView('builder')}
          />
        )}

        {/* VIEW: PACKAGES */}
        {currentView === 'packages' && (
          <PackagesView
            currentLanguage="en"
            audienceTier={audienceTier}
            onAudienceTierChange={setAudienceTier}
            currency={currency}
            onSelectPackage={handleOpenItineraryDetail}
            onBookPackage={(pkg) => handleBookFromPackage(pkg, 2, audienceTier)}
          />
        )}

        {/* VIEW: DEDICATED CARAVAN BUILDER WIZARD */}
        {currentView === 'builder' && (
          <CaravanBuilder
            currentLanguage="en"
            audienceTier={audienceTier}
            onAudienceTierChange={setAudienceTier}
            currency={currency}
            onProceedToBooking={handleOpenBookingModal}
          />
        )}

        {/* VIEW: ITINERARY DETAIL */}
        {currentView === 'detail' && selectedPackage && (
          <ItineraryDetailView
            pkg={selectedPackage}
            currentLanguage="en"
            audienceTier={audienceTier}
            onAudienceTierChange={setAudienceTier}
            currency={currency}
            onBack={() => setCurrentView('packages')}
            onBookAdvance={handleBookFromPackage}
          />
        )}

        {/* VIEW: ABOUT (PHILOSOPHY & CONSERVATION) */}
        {currentView === 'about' && (
          <AboutView
            currentLanguage="en"
            onOpenBuilder={() => setCurrentView('builder')}
          />
        )}

        {/* VIEW: CARAVAN GAZETTE (BLOG & STORIES) */}
        {currentView === 'gazette' && (
          <BlogView currentLanguage="en" />
        )}

        {/* VIEW: CONTACT & APPOINTMENTS */}
        {currentView === 'contact' && (
          <ContactView currentLanguage="en" />
        )}

      </main>

      {/* Global Hybrid Booking Modal */}
      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        bookingData={activeBookingData}
        currency={currency}
        currentLanguage="en"
      />

      {/* Grand Footer */}
      <Footer
        currentLanguage="en"
        onNavigate={(view) => {
          setCurrentView(view);
          if (view !== 'detail') setSelectedPackage(null);
        }}
        onOpenBuilder={() => setCurrentView('builder')}
      />

    </div>
  );
}

