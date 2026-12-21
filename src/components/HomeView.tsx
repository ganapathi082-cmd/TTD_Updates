import { motion } from 'framer-motion';
import { ArrowRight, ExternalLink, RefreshCw } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import type { PortalSettings, SSDCounterLog } from '../types/domain';
import { formatRelativeTime } from './TempleArtworks';

export type CustomerRoute =
  | 'home'
  | 'darshan'
  | 'ssd'
  | 'rooms'
  | 'cabs'
  | 'temples'
  | 'my-bookings'
  | 'checkout'
  | 'receipt';

interface HomeViewProps {
  userName?: string;
  settings: PortalSettings;
  ssdCounters: SSDCounterLog[];
  onNavigate: (route: CustomerRoute) => void;
}

export function HomeView({
  userName,
  settings,
  ssdCounters,
  onNavigate,
}: HomeViewProps) {
  const { t, lang, pick } = useI18n();

  const tickerText = ssdCounters
    .map((c) => `${pick(c.counterNameEn, c.counterNameTe)}: ${t.status[c.status]}`)
    .join('   ·   ');

  const photoCards: Array<{
    route: CustomerRoute;
    title: string;
    imageUrl: string;
    span?: string;
  }> = [
    {
      route: 'temples',
      title: pick('Top of 7 Hills Temples', 'సప్తగిరుల ఆలయాలు'),
      imageUrl: '/src/assets/images/temple_main_ananda_nilayam_1797840006194.jpg',
      span: 'md:col-span-2',
    },
    {
      route: 'darshan',
      title: pick('TTD Darshan Guide', 'టీటీడీ దర్శన సమాచారం'),
      imageUrl: '/src/assets/images/darshan_arjitha_seva_1797840064720.jpg',
    },
    {
      route: 'ssd',
      title: pick('SSD Token Counters', 'SSD టోకెన్ కౌంటర్లు'),
      imageUrl: '/src/assets/images/ssd_bhudevi_complex_1797840063917.jpg',
    },
    {
      route: 'rooms',
      title: pick('Private Rooms & Stays', 'ప్రైవేట్ గదులు'),
      imageUrl: '/src/assets/images/room_luxury_suite_1797837098729.jpg',
    },
    {
      route: 'cabs',
      title: pick('Ghat & Temple Cabs', 'ఘాట్ & ఆలయ క్యాబ్‌లు'),
      imageUrl: '/src/assets/images/cab_innova_suv_1797837098861.jpg',
    },
  ];

  return (
    <div>
      {/* Majestic Tirumala Hills & Sri Venkateswara Swamy Hero */}
      <section className="relative overflow-hidden bg-[#24060A] text-[#FFFBEB] min-h-[420px] md:min-h-[500px] flex items-end">
        <img
          src="/src/assets/images/hero_tirumala_real_1797840008123.jpg"
          alt="Tirumala Seven Hills and Lord Sri Venkateswara Swamy"
          className="absolute inset-0 h-full w-full object-cover object-[center_22%]"
          referrerPolicy="no-referrer"
        />
        {/* Measured left/bottom scrim keeping Lord Venkateswara Swamy vividly clear in upper-right sky */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#1A0508]/86 via-[#23060A]/36 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A0508]/75 via-transparent to-transparent" />

        <div className="relative mx-auto max-w-6xl w-full px-5 py-14 md:py-20">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-xl"
          >
            {userName && (
              <p className="text-sm text-[#FDE68A] font-medium mb-2">
                {pick(`Namaskaram, ${userName}`, `నమస్కారం, ${userName}`)}
              </p>
            )}
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[46px] font-semibold leading-[1.16] text-white mb-5">
              {pick(
                'Sri Venkateswara Swamy — Tirumala Pilgrim Guide',
                'శ్రీ వెంకటేశ్వర స్వామి — తిరుమల యాత్రా మార్గదర్శి'
              )}
            </h1>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('temples')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#D4AF37] hover:bg-[#F59E0B] text-[#1C1917] font-semibold text-sm cursor-pointer transition-colors"
              >
                {pick('Explore 7 Hills Temples', 'సప్తగిరుల ఆలయాలు చూడండి')}
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href={settings.officialBookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white/12 hover:bg-white/22 backdrop-blur-md text-white text-sm font-medium border border-[#D4AF37]/45 transition-colors"
              >
                {t.darshan.bookOfficial}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Clean Live Updates Ticker */}
      <div className="bg-[#0F172A] text-[#FFFBEB] border-y border-[#D4AF37]/30 overflow-hidden">
        <div className="mx-auto max-w-6xl px-5 py-2.5 flex items-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate('ssd')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F59E0B] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            <span>{pick('Live Updates', 'లైవ్ అప్‌డేట్లు')}</span>
          </button>
          <div className="h-3.5 w-px bg-[#D4AF37]/35 shrink-0" />
          <div className="overflow-hidden flex-1 text-xs text-[#FFFBEB]/90">
            <div className="ticker-track">
              <span className="pr-14 whitespace-nowrap">
                {tickerText}   ·   {pick(settings.announcementEn, settings.announcementTe)}
              </span>
              <span className="pr-14 whitespace-nowrap" aria-hidden="true">
                {tickerText}   ·   {pick(settings.announcementEn, settings.announcementTe)}
              </span>
            </div>
          </div>
          <span className="hidden md:inline text-[11px] text-slate-300 tabular-nums whitespace-nowrap shrink-0">
            {formatRelativeTime(settings.lastSyncedAt, lang)}
          </span>
        </div>
      </div>

      {/* Pure Photo + Name Bento Gallery */}
      <section className="mx-auto max-w-6xl px-5 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {photoCards.map((card) => (
            <button
              key={card.route}
              type="button"
              onClick={() => onNavigate(card.route)}
              className={`group relative h-64 md:h-72 rounded-2xl overflow-hidden text-left border border-[#D4AF37]/30 shadow-sm hover:shadow-xl transition-all cursor-pointer ${
                card.span || ''
              }`}
            >
              <img
                src={card.imageUrl}
                alt={card.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1C070A]/88 via-[#1C070A]/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 flex items-end justify-between gap-4">
                <h2 className="font-display text-2xl md:text-[26px] font-semibold text-white leading-tight">
                  {card.title}
                </h2>
                <span className="w-9 h-9 rounded-full bg-[#D4AF37] text-[#1C1917] flex items-center justify-center shrink-0 group-hover:translate-x-1 transition-transform">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
