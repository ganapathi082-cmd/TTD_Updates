import { useCallback, useEffect, useState } from 'react';
import {
  BedDouble,
  Car,
  Clock,
  ExternalLink,
  Home,
  LogIn,
  LogOut,
  Shield,
  Ticket,
} from 'lucide-react';
import { I18nProvider, useI18n } from './i18n/I18nContext';
import { api } from './lib/api';
import type {
  BookingRecord,
  CabFareQuote,
  CabTripType,
  CabVehicle,
  DarshanGuide,
  HotelRoom,
  PilgrimProfile,
  PortalSettings,
  SSDCounterLog,
  TempleInfo,
} from './types/domain';
import { PilgrimAuthModal } from './components/PilgrimAuthModal';
import { HomeView, type CustomerRoute } from './components/HomeView';
import { DarshanView } from './components/DarshanView';
import { SsdStatusView } from './components/SsdStatusView';
import { RoomsView } from './components/RoomsView';
import { CabsView } from './components/CabsView';
import { TemplesView } from './components/TemplesView';
import { CheckoutView, type CheckoutDraft } from './components/CheckoutView';
import { ReceiptView } from './components/ReceiptView';
import { MyBookingsView } from './components/MyBookingsView';
import { AdminPortal } from './components/AdminPortal';

// Silent background refresh interval (no timer shown in UI)
const SILENT_REFRESH_MS = 2 * 60 * 1000;

function AppShell() {
  const { t, lang, setLang, pick } = useI18n();
  const [portal, setPortal] = useState<'customer' | 'admin'>('customer');
  const [route, setRoute] = useState<CustomerRoute>('home');

  // Strict in-memory auth tokens
  const [pilgrimToken, setPilgrimToken] = useState<string | null>(null);
  const [pilgrimUser, setPilgrimUser] = useState<PilgrimProfile | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  // Auth modal triggered from top-right Sign In or when booking while signed out
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalReason, setAuthModalReason] = useState<'general' | 'booking'>('general');
  const [pendingBookingDraft, setPendingBookingDraft] = useState<CheckoutDraft | null>(null);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [settings, setSettings] = useState<PortalSettings | null>(null);
  const [darshanGuides, setDarshanGuides] = useState<DarshanGuide[]>([]);
  const [ssdCounters, setSsdCounters] = useState<SSDCounterLog[]>([]);
  const [rooms, setRooms] = useState<HotelRoom[]>([]);
  const [cabs, setCabs] = useState<CabVehicle[]>([]);
  const [temples, setTemples] = useState<TempleInfo[]>([]);

  const [refreshingSsd, setRefreshingSsd] = useState(false);
  const [selectedTemples, setSelectedTemples] = useState<string[]>([]);
  const [preselectedCabId, setPreselectedCabId] = useState<string | null>(null);
  const [checkoutDraft, setCheckoutDraft] = useState<CheckoutDraft | null>(null);
  const [activeReceiptId, setActiveReceiptId] = useState<string | null>(null);

  const fetchBootstrap = useCallback(async () => {
    try {
      const data = await api.bootstrap();
      setSettings(data.settings);
      setDarshanGuides(data.darshanGuides);
      setSsdCounters(data.ssdCounters);
      setRooms(data.rooms);
      setCabs(data.cabs);
      setTemples(data.temples);
      setLoadError('');
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load pilgrim services.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleRefreshSsd = useCallback(async () => {
    setRefreshingSsd(true);
    try {
      const [ssdRes, darshanRes] = await Promise.all([api.getSsdStatus(), api.getDarshanInfo()]);
      setSettings(ssdRes.settings);
      setSsdCounters(ssdRes.counters);
      setDarshanGuides(darshanRes.guides);
    } catch {
      // Keep last verified info on transient failure
    } finally {
      setRefreshingSsd(false);
    }
  }, []);

  useEffect(() => {
    fetchBootstrap();
  }, [fetchBootstrap]);

  // Silent background Live Updates polling
  useEffect(() => {
    const id = setInterval(() => {
      void handleRefreshSsd();
    }, SILENT_REFRESH_MS);
    return () => clearInterval(id);
  }, [handleRefreshSsd]);

  const navigate = (next: CustomerRoute) => {
    setPortal('customer');
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startBooking = (draft: CheckoutDraft) => {
    if (!pilgrimToken || !pilgrimUser) {
      setPendingBookingDraft(draft);
      setAuthModalReason('booking');
      setAuthModalOpen(true);
      return;
    }
    setCheckoutDraft(draft);
    navigate('checkout');
  };

  const handleToggleTemple = (name: string) => {
    setSelectedTemples((prev) => (prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name]));
  };

  const handleBookRoom = (
    room: HotelRoom,
    roomParams: { checkIn: string; checkOut: string; guests: number; roomCount: number }
  ) => {
    startBooking({ kind: 'ROOM', room, roomParams });
  };

  const handleBookCab = (
    cab: CabVehicle,
    cabQuote: CabFareQuote,
    tripType: CabTripType,
    distanceKm: number,
    nightPickup: boolean
  ) => {
    startBooking({
      kind: 'CAB',
      cab,
      cabQuote,
      tripType,
      distanceKm,
      nightPickup,
      selectedTemples,
    });
  };

  const handleAuthSuccess = (tok: string, user: PilgrimProfile) => {
    setPilgrimToken(tok);
    setPilgrimUser(user);
    setAuthModalOpen(false);
    if (pendingBookingDraft) {
      setCheckoutDraft(pendingBookingDraft);
      setPendingBookingDraft(null);
      navigate('checkout');
    }
  };

  const handlePaymentSuccess = (booking: BookingRecord) => {
    setActiveReceiptId(booking.id);
    setSelectedTemples([]);
    fetchBootstrap();
    navigate('receipt');
  };

  const handleOpenReceipt = (bookingId: string) => {
    setActiveReceiptId(bookingId);
    setPortal('customer');
    setRoute('receipt');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (portal === 'admin') {
    return (
      <AdminPortal
        token={adminToken}
        onTokenChange={setAdminToken}
        onExitToCustomer={() => {
          setPortal('customer');
          fetchBootstrap();
        }}
        onDataMutated={fetchBootstrap}
        onOpenReceipt={handleOpenReceipt}
      />
    );
  }

  const navLinks: Array<{ key: CustomerRoute; label: string }> = [
    { key: 'temples', label: t.nav.temples },
    { key: 'darshan', label: t.nav.darshan },
    { key: 'ssd', label: t.nav.ssd },
    { key: 'rooms', label: t.nav.rooms },
    { key: 'cabs', label: t.nav.cabs },
  ];

  const mobileNavItems: Array<{ key: CustomerRoute; icon: typeof Home; label: string }> = [
    { key: 'home', icon: Home, label: t.nav.home },
    { key: 'temples', icon: Ticket, label: t.nav.temples },
    { key: 'ssd', icon: Clock, label: t.nav.ssd },
    { key: 'rooms', icon: BedDouble, label: t.nav.rooms },
    { key: 'cabs', icon: Car, label: t.nav.cabs },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] kolam-bg text-[#1C1917] pb-16 md:pb-0">
      {/* Top Navigation Bar with Sign In in Top-Right Corner */}
      <header className="no-print sticky top-0 z-40 bg-[#FAF7F2]/94 backdrop-blur-md border-b border-[#D4AF37]/30">
        <div className="mx-auto max-w-6xl px-5 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="font-display text-lg md:text-xl font-bold text-[#4A0A12] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.brandName}
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#44403C]">
            {navLinks.map((link) => (
              <button
                key={link.key}
                type="button"
                onClick={() => navigate(link.key)}
                className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[#6B0F1A] py-1 border-b-2 ${
                  route === link.key
                    ? 'border-[#D4AF37] text-[#4A0A12] font-semibold'
                    : 'border-transparent'
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label="Language switch"
              className="inline-flex items-center rounded-lg border border-[#D4AF37]/50 bg-white p-0.5 text-[11px] font-semibold"
            >
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2 py-1 rounded-md cursor-pointer whitespace-nowrap transition-colors ${
                  lang === 'en' ? 'bg-[#6B0F1A] text-white' : 'text-[#57534E] hover:text-[#4A0A12]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('te')}
                className={`px-2 py-1 rounded-md cursor-pointer whitespace-nowrap transition-colors ${
                  lang === 'te' ? 'bg-[#6B0F1A] text-white' : 'text-[#57534E] hover:text-[#4A0A12]'
                }`}
              >
                తెలుగు
              </button>
            </div>

            {pilgrimUser ? (
              <button
                type="button"
                onClick={() => {
                  setPilgrimToken(null);
                  setPilgrimUser(null);
                }}
                title={t.admin.signOut}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#6B0F1A]/10 hover:bg-[#6B0F1A]/20 text-[#4A0A12] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="max-w-[90px] truncate">{pilgrimUser.name.split(' ')[0]}</span>
                <LogOut className="w-3.5 h-3.5 shrink-0" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setPendingBookingDraft(null);
                  setAuthModalReason('general');
                  setAuthModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#6B0F1A] hover:bg-[#4A0A12] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                <LogIn className="w-3.5 h-3.5 shrink-0" />
                {pick('Sign In', 'లాగిన్')}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content — Open to Browse Immediately */}
      <main className="flex-1">
        {loading ? (
          <div className="mx-auto max-w-6xl px-5 py-14 space-y-6">
            <div className="h-80 rounded-2xl bg-stone-200/65 animate-pulse" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="h-56 rounded-2xl bg-stone-200/65 animate-pulse" />
              <div className="h-56 rounded-2xl bg-stone-200/65 animate-pulse" />
              <div className="h-56 rounded-2xl bg-stone-200/65 animate-pulse" />
            </div>
          </div>
        ) : loadError || !settings ? (
          <div className="mx-auto max-w-xl px-5 py-20 text-center">
            <p className="text-sm text-[#991B1B] mb-4">{loadError}</p>
            <button
              type="button"
              onClick={fetchBootstrap}
              className="px-5 py-2.5 rounded-lg bg-[#6B0F1A] text-white text-xs font-semibold cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            {route === 'home' && (
              <HomeView
                userName={pilgrimUser?.name}
                settings={settings}
                ssdCounters={ssdCounters}
                onNavigate={navigate}
              />
            )}
            {route === 'darshan' && <DarshanView settings={settings} guides={darshanGuides} />}
            {route === 'ssd' && (
              <SsdStatusView
                settings={settings}
                counters={ssdCounters}
                refreshing={refreshingSsd}
                onRefresh={handleRefreshSsd}
              />
            )}
            {route === 'rooms' && (
              <RoomsView rooms={rooms} settings={settings} onBookRoom={handleBookRoom} />
            )}
            {route === 'cabs' && (
              <CabsView
                cabs={cabs}
                selectedTemples={selectedTemples}
                onRemoveTemple={handleToggleTemple}
                preselectedCabId={preselectedCabId}
                onBookCab={handleBookCab}
              />
            )}
            {route === 'temples' && (
              <TemplesView
                temples={temples}
                selectedTemples={selectedTemples}
                onToggleTemple={handleToggleTemple}
                onGoToCabs={() => {
                  setPreselectedCabId(null);
                  navigate('cabs');
                }}
              />
            )}
            {route === 'checkout' && checkoutDraft && (
              <CheckoutView
                draft={checkoutDraft}
                onBack={() => navigate(checkoutDraft.kind === 'ROOM' ? 'rooms' : 'cabs')}
                onPaymentSuccess={handlePaymentSuccess}
              />
            )}
            {route === 'receipt' && activeReceiptId && (
              <ReceiptView bookingId={activeReceiptId} onBackHome={() => navigate('home')} />
            )}
            {route === 'my-bookings' && <MyBookingsView onOpenReceipt={handleOpenReceipt} />}
          </>
        )}
      </main>

      {/* Grounded Footer */}
      <footer className="no-print bg-[#0F172A] text-[#FFFBEB]/85 border-t border-[#D4AF37]/30 mt-12">
        <div className="mx-auto max-w-6xl px-5 py-10 grid grid-cols-1 md:grid-cols-4 gap-8 text-xs">
          <div className="md:col-span-2 space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#FDE68A]">{t.brandName}</h2>
            <p className="leading-relaxed text-slate-300 max-w-md">{t.footer.disclaimer}</p>
            <button
              type="button"
              onClick={() => setPortal('admin')}
              className="inline-flex items-center gap-1.5 text-slate-400 hover:text-[#F59E0B] cursor-pointer pt-1"
            >
              <Shield className="w-3.5 h-3.5" />
              {t.nav.admin}
            </button>
          </div>
          <div>
            <h3 className="font-semibold text-white mb-3">{t.footer.quickLinks}</h3>
            <ul className="space-y-2 text-slate-300">
              {navLinks.map((link) => (
                <li key={link.key}>
                  <button
                    type="button"
                    onClick={() => navigate(link.key)}
                    className="hover:text-[#FDE68A] cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => navigate('my-bookings')}
                  className="hover:text-[#FDE68A] cursor-pointer"
                >
                  {t.nav.myBookings}
                </button>
              </li>
            </ul>
          </div>
          <div className="space-y-3">
            <h3 className="font-semibold text-white">{t.footer.officialPortals}</h3>
            <ul className="space-y-2 text-slate-300">
              <li>
                <a
                  href={settings?.officialBookingUrl || 'https://ttdevasthanams.ap.gov.in/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#FDE68A]"
                >
                  ttdevasthanams.ap.gov.in
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a
                  href={settings?.officialInfoUrl || 'https://www.tirumala.org/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#FDE68A]"
                >
                  tirumala.org
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
            <div className="pt-2">
              <p className="text-slate-400">{t.footer.contact}</p>
              <p className="font-mono text-[#FDE68A] mt-0.5">{settings?.helplinePhone || '+91 877 228 9410'}</p>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Bottom Nav Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-white/95 backdrop-blur-md border-t border-[#D4AF37]/40 grid grid-cols-5"
      >
        {mobileNavItems.map((item) => {
          const Icon = item.icon;
          const active = route === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => navigate(item.key)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium cursor-pointer ${
                active ? 'text-[#6B0F1A] font-semibold' : 'text-[#57534E]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="truncate max-w-full px-1">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Sign In / Create Account Modal (on top-corner click OR required before booking) */}
      {authModalOpen && (
        <PilgrimAuthModal
          reason={authModalReason}
          onClose={() => {
            setAuthModalOpen(false);
            setPendingBookingDraft(null);
          }}
          onSuccess={handleAuthSuccess}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <AppShell />
    </I18nProvider>
  );
}
