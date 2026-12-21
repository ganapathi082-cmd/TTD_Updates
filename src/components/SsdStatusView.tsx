import { useState } from 'react';
import { ExternalLink, MapPin, RefreshCw, ShieldCheck, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import type { PortalSettings, SSDCounterLog } from '../types/domain';
import { formatRelativeTime, getSsdStatusClasses, SafeImage } from './TempleArtworks';

interface SsdStatusViewProps {
  settings: PortalSettings;
  counters: SSDCounterLog[];
  refreshing: boolean;
  onRefresh: () => void;
}

export function SsdStatusView({
  settings,
  counters,
  refreshing,
  onRefresh,
}: SsdStatusViewProps) {
  const { t, lang, pick } = useI18n();
  const [selected, setSelected] = useState<SSDCounterLog | null>(null);

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 md:py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-semibold text-[#4A0A12] mb-1.5">
            {t.ssd.title}
          </h1>
          <p className="text-sm text-[#57534E] tabular-nums">
            {pick('Live Updates', 'లైవ్ అప్‌డేట్లు')} · {formatRelativeTime(settings.lastSyncedAt, lang)}
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#6B0F1A] hover:bg-[#4A0A12] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          {t.ssd.refreshBtn}
        </button>
      </div>

      {/* Clean Photo + Counter Name Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {counters.map((counter) => (
          <button
            key={counter.id}
            type="button"
            onClick={() => setSelected(counter)}
            className="group relative h-64 rounded-2xl overflow-hidden text-left border border-stone-200/90 hover:border-[#D4AF37] shadow-sm hover:shadow-lg transition-all cursor-pointer bg-[#1C1917]"
          >
            <SafeImage
              src={counter.imageUrl}
              alt={pick(counter.counterNameEn, counter.counterNameTe)}
              fallbackVariant="temple"
              fallbackLabel={pick(counter.counterNameEn, counter.counterNameTe)}
              className="w-full h-full group-hover:scale-105 transition-transform duration-500 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1C070A]/90 via-[#1C070A]/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-3">
              <h2 className="font-display text-xl font-semibold text-white leading-snug">
                {pick(counter.counterNameEn, counter.counterNameTe)}
              </h2>
              <span
                className={`px-2.5 py-1 rounded text-[11px] font-semibold whitespace-nowrap shrink-0 bg-white/92 ${
                  counter.status === 'available'
                    ? 'text-[#15803D]'
                    : counter.status === 'fast_filling'
                    ? 'text-[#C2410C]'
                    : 'text-[#991B1B]'
                }`}
              >
                {t.status[counter.status]}
              </span>
            </div>
          </button>
        ))}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-52">
              <SafeImage
                src={selected.imageUrl}
                alt={pick(selected.counterNameEn, selected.counterNameTe)}
                fallbackVariant="temple"
                fallbackLabel={pick(selected.counterNameEn, selected.counterNameTe)}
                className="w-full h-full"
              />
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label={t.rooms.close}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/92 text-[#1C1917] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-display text-2xl font-semibold text-[#4A0A12]">
                  {pick(selected.counterNameEn, selected.counterNameTe)}
                </h2>
                <span className={`px-3 py-1 rounded text-xs font-semibold shrink-0 ${getSsdStatusClasses(selected.status)}`}>
                  {t.status[selected.status]}
                </span>
              </div>
              <p className="text-xs text-[#78716C] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#B8860B]" />
                {pick(selected.locationNoteEn, selected.locationNoteTe)}
              </p>
              <p className="text-sm font-semibold text-[#1C1917]">
                {pick(selected.slotsRemainingNoteEn, selected.slotsRemainingNoteTe)}
              </p>
              <p className="text-sm text-[#44403C] leading-relaxed">
                {pick(selected.messageEn, selected.messageTe)}
              </p>
              <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-[#78716C] tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#B8860B]" />
                  {selected.source === 'admin_verified' ? t.ssd.sourceAdmin : t.ssd.sourceOfficial}
                </span>
                <span>{formatRelativeTime(selected.updatedAt, lang)}</span>
              </div>
              <a
                href={settings.officialInfoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#6B0F1A] text-white text-xs font-semibold"
              >
                {t.ssd.officialLinkBtn}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
