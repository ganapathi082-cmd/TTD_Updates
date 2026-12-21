import { useState } from 'react';
import { ExternalLink, RefreshCw, ShieldAlert, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import type { DarshanGuide, PortalSettings } from '../types/domain';
import { formatRelativeTime, SafeImage } from './TempleArtworks';

interface DarshanViewProps {
  settings: PortalSettings;
  guides: DarshanGuide[];
}

export function DarshanView({ settings, guides }: DarshanViewProps) {
  const { t, lang, pick } = useI18n();
  const [selected, setSelected] = useState<DarshanGuide | null>(null);

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 md:py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-semibold text-[#4A0A12] mb-1.5">
            {t.darshan.title}
          </h1>
          <p className="text-sm text-[#57534E]">
            {pick(
              'Tap any Darshan photo to see release schedule, ID rules & official booking link.',
              'విడుదల సమయాలు, గుర్తింపు కార్డు & అధికారిక లింక్ కోసం ఏ ఫోటోనైనా క్లిక్ చేయండి.'
            )}
          </p>
        </div>
        <div className="inline-flex items-center gap-2 text-xs text-[#57534E] tabular-nums shrink-0">
          <RefreshCw className="w-3.5 h-3.5 text-[#B8860B]" />
          <span>
            {pick('Live Updates', 'లైవ్ అప్‌డేట్లు')} · {formatRelativeTime(settings.lastSyncedAt, lang)}
          </span>
        </div>
      </div>

      <div className="rounded-xl bg-[#FFFBEB] border border-[#D4AF37]/45 px-5 py-3.5 mb-8 flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="inline-flex items-center gap-2 text-[#4A0A12]">
          <ShieldAlert className="w-4 h-4 text-[#EA580C] shrink-0" />
          {t.darshan.disclaimerBody}
        </span>
        <a
          href={settings.officialBookingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-[#6B0F1A] hover:underline whitespace-nowrap"
        >
          ttdevasthanams.ap.gov.in
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {guides.map((guide) => (
          <button
            key={guide.id}
            type="button"
            onClick={() => setSelected(guide)}
            className="group relative h-64 rounded-2xl overflow-hidden text-left border border-stone-200/90 hover:border-[#D4AF37] shadow-sm hover:shadow-lg transition-all cursor-pointer bg-[#1C1917]"
          >
            <SafeImage
              src={guide.imageUrl}
              alt={pick(guide.titleEn, guide.titleTe)}
              fallbackVariant="temple"
              fallbackLabel={pick(guide.titleEn, guide.titleTe)}
              className="w-full h-full group-hover:scale-105 transition-transform duration-500 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1C070A]/90 via-[#1C070A]/18 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5">
              <h2 className="font-display text-xl font-semibold text-white leading-snug">
                {pick(guide.titleEn, guide.titleTe)}
              </h2>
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
            className="bg-white rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-56 shrink-0">
              <SafeImage
                src={selected.imageUrl}
                alt={pick(selected.titleEn, selected.titleTe)}
                fallbackVariant="temple"
                fallbackLabel={pick(selected.titleEn, selected.titleTe)}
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
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-5">
                <h2 className="font-display text-2xl font-semibold text-white">
                  {pick(selected.titleEn, selected.titleTe)}
                </h2>
                <p className="text-xs font-mono text-[#FDE68A] mt-0.5">
                  {pick(selected.costLabelEn, selected.costLabelTe)}
                </p>
              </div>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <p className="text-sm text-[#44403C] leading-relaxed">
                {pick(selected.summaryEn, selected.summaryTe)}
              </p>
              <dl className="space-y-3 text-xs border-y border-stone-100 py-4">
                <div>
                  <dt className="font-semibold text-[#4A0A12] mb-0.5">{t.darshan.releaseLabel}</dt>
                  <dd className="text-[#57534E]">{pick(selected.releaseScheduleEn, selected.releaseScheduleTe)}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#4A0A12] mb-0.5">{t.darshan.reportingLabel}</dt>
                  <dd className="text-[#57534E]">{pick(selected.reportingTimeEn, selected.reportingTimeTe)}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#4A0A12] mb-0.5">{t.darshan.docsLabel}</dt>
                  <dd className="text-[#57534E]">{pick(selected.documentsEn, selected.documentsTe)}</dd>
                </div>
              </dl>
              <a
                href={selected.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-lg bg-[#6B0F1A] hover:bg-[#4A0A12] text-white text-sm font-semibold"
              >
                {t.darshan.bookOfficial}
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
