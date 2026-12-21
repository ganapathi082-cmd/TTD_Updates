import { useState } from 'react';
import { Car, Check, Clock, ExternalLink, MapPin, Sparkles, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import type { TempleInfo } from '../types/domain';
import { SafeImage } from './TempleArtworks';

interface TemplesViewProps {
  temples: TempleInfo[];
  selectedTemples: string[];
  onToggleTemple: (templeName: string) => void;
  onGoToCabs: () => void;
}

export function TemplesView({
  temples,
  selectedTemples,
  onToggleTemple,
  onGoToCabs,
}: TemplesViewProps) {
  const { t, pick } = useI18n();
  // Default directly to Top of 7 Hills (Tirumala) per user request!
  const [zone, setZone] = useState<'tirumala' | 'tirupati' | 'nearby' | 'all'>('tirumala');
  const [selected, setSelected] = useState<TempleInfo | null>(null);

  const filtered = zone === 'all' ? temples : temples.filter((tp) => tp.zone === zone);

  const zones: Array<{ key: typeof zone; label: string }> = [
    { key: 'tirumala', label: pick('Top of 7 Hills (Tirumala)', 'సప్తగిరుల పై ఆలయాలు') },
    { key: 'tirupati', label: t.temples.tirupati },
    { key: 'nearby', label: t.temples.nearby },
    { key: 'all', label: t.temples.all },
  ];

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 md:py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-semibold text-[#4A0A12] mb-1.5">
            {pick('Sacred Temples & Places', 'పవిత్ర ఆలయాలు & తీర్థాలు')}
          </h1>
          <p className="text-sm text-[#57534E]">
            {pick(
              'Tap any temple photo to view timings, significance, dress code, directions & cab option.',
              'వేళలు, ప్రాముఖ్యత, దారి & క్యాబ్ బుకింగ్ కోసం ఏ ఆలయ ఫోటోనైనా క్లిక్ చేయండి.'
            )}
          </p>
        </div>

        {selectedTemples.length > 0 && (
          <button
            type="button"
            onClick={onGoToCabs}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#6B0F1A] hover:bg-[#4A0A12] text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            <Car className="w-4 h-4" />
            {t.temples.proceedCabBtn} ({selectedTemples.length})
          </button>
        )}
      </div>

      {/* Zone Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-stone-200/60 rounded-xl w-fit mb-8">
        {zones.map((z) => (
          <button
            key={z.key}
            type="button"
            onClick={() => setZone(z.key)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              zone === z.key ? 'bg-[#6B0F1A] text-white' : 'text-[#44403C] hover:bg-white/75'
            }`}
          >
            {z.label}
          </button>
        ))}
      </div>

      {/* Clean Photo + Name ONLY Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((temple) => (
          <button
            key={temple.id}
            type="button"
            onClick={() => setSelected(temple)}
            className="group relative h-64 rounded-2xl overflow-hidden text-left border border-stone-200/90 hover:border-[#D4AF37] shadow-sm hover:shadow-lg transition-all cursor-pointer bg-[#1C1917]"
          >
            <SafeImage
              src={temple.imageUrl}
              alt={pick(temple.nameEn, temple.nameTe)}
              fallbackVariant="temple"
              fallbackLabel={pick(temple.nameEn, temple.nameTe)}
              className="w-full h-full group-hover:scale-105 transition-transform duration-500 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1C070A]/90 via-[#1C070A]/18 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5">
              <h2 className="font-display text-lg sm:text-xl font-semibold text-white leading-snug">
                {pick(temple.nameEn, temple.nameTe)}
              </h2>
            </div>
          </button>
        ))}
      </div>

      {/* Click-to-Open Temple Detail Modal */}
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
            <div className="relative h-64 shrink-0">
              <SafeImage
                src={selected.imageUrl}
                alt={pick(selected.nameEn, selected.nameTe)}
                fallbackVariant="temple"
                fallbackLabel={pick(selected.nameEn, selected.nameTe)}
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
                <h2 className="font-display text-2xl font-semibold text-white leading-snug">
                  {pick(selected.nameEn, selected.nameTe)}
                </h2>
                <p className="text-xs text-[#FDE68A] mt-0.5">{pick(selected.deityEn, selected.deityTe)}</p>
              </div>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              {(selected.importanceEn || selected.importanceTe) && (
                <div className="rounded-xl bg-[#FFFBEB] border border-[#D4AF37]/35 p-4 space-y-1.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-[#6B0F1A]">
                    {pick('Sacred Importance & History', 'ఆలయ ప్రాముఖ్యత & చరిత్ర')}
                  </h3>
                  <p className="text-sm text-[#44403C] leading-relaxed">
                    {pick(selected.importanceEn || '', selected.importanceTe || '')}
                  </p>
                </div>
              )}

              {(pick(
                selected.famousHighlightsEn?.join('||') || '',
                selected.famousHighlightsTe?.join('||') || ''
              )) && (
                <div className="space-y-2">
                  <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#4A0A12]">
                    <Sparkles className="w-3.5 h-3.5 text-[#B8860B]" />
                    {pick('Famous & Special Highlights', 'ప్రసిద్ధ విశేషాలు')}
                  </h3>
                  <ul className="space-y-1.5 text-xs text-[#44403C]">
                    {(pick(
                      selected.famousHighlightsEn?.join('||') || '',
                      selected.famousHighlightsTe?.join('||') || ''
                    ))
                      .split('||')
                      .filter(Boolean)
                      .map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2 leading-relaxed">
                          <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#D4AF37] shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                  </ul>
                </div>
              )}

              <p className="text-xs text-[#57534E] leading-relaxed">
                <span className="font-semibold text-[#1C1917]">
                  {pick('Pilgrim Tip: ', 'యాత్రా సూచన: ')}
                </span>
                {pick(selected.tipsEn, selected.tipsTe)}
              </p>

              <dl className="space-y-2.5 text-xs border-y border-stone-100 py-4 tabular-nums">
                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-[#B8860B] shrink-0 mt-0.5" />
                  <div>
                    <dt className="font-semibold text-[#1C1917]">{t.temples.timingsLabel}</dt>
                    <dd className="text-[#57534E]">{pick(selected.timingsEn, selected.timingsTe)}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#B8860B] shrink-0 mt-0.5" />
                  <div>
                    <dt className="font-semibold text-[#1C1917]">
                      {pick(selected.locationEn, selected.locationTe)}
                    </dt>
                    <dd className="text-[#57534E]">
                      {selected.distanceRailwayKm} km {t.temples.distanceLabel} (~{selected.travelMins} min)
                    </dd>
                  </div>
                </div>
                <div>
                  <dt className="font-semibold text-[#1C1917] mb-0.5">{t.temples.dressLabel}</dt>
                  <dd className="text-[#57534E]">{pick(selected.dressCodeEn, selected.dressCodeTe)}</dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <a
                  href={selected.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-stone-300 text-xs font-medium text-[#1C1917] hover:border-[#6B0F1A]"
                >
                  {t.temples.directionsBtn}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => onToggleTemple(selected.nameEn)}
                  className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    selectedTemples.includes(selected.nameEn)
                      ? 'bg-[#15803D]/12 text-[#15803D]'
                      : 'bg-[#6B0F1A] hover:bg-[#4A0A12] text-white'
                  }`}
                >
                  {selectedTemples.includes(selected.nameEn) ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Car className="w-4 h-4" />
                  )}
                  {selectedTemples.includes(selected.nameEn) ? t.temples.addedCabBtn : t.temples.addCabBtn}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
