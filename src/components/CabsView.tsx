import { useEffect, useState } from 'react';
import { Briefcase, Moon, Users, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { api } from '../lib/api';
import type { CabFareQuote, CabTripType, CabVehicle } from '../types/domain';
import { SafeImage } from './TempleArtworks';

interface CabsViewProps {
  cabs: CabVehicle[];
  selectedTemples: string[];
  onRemoveTemple: (name: string) => void;
  preselectedCabId?: string | null;
  onBookCab: (cab: CabVehicle, quote: CabFareQuote, tripType: CabTripType, distanceKm: number, nightPickup: boolean) => void;
}

const DEFAULT_DISTANCES: Record<CabTripType, number> = {
  airport_transfer: 20,
  railway_transfer: 10,
  ghat_oneway: 26,
  ghat_roundtrip: 56,
  local_temples: 85,
};

export function CabsView({
  cabs,
  selectedTemples,
  onRemoveTemple,
  preselectedCabId,
  onBookCab,
}: CabsViewProps) {
  const { t, pick, formatINR } = useI18n();
  const [selectedCab, setSelectedCab] = useState<CabVehicle | null>(() =>
    preselectedCabId ? cabs.find((c) => c.id === preselectedCabId) || null : null
  );
  const [tripType, setTripType] = useState<CabTripType>(
    selectedTemples.length > 0 ? 'local_temples' : 'ghat_roundtrip'
  );
  const [distanceKm, setDistanceKm] = useState<number>(
    selectedTemples.length > 0 ? 85 : DEFAULT_DISTANCES.ghat_roundtrip
  );
  const [nightPickup, setNightPickup] = useState(false);
  const [quote, setQuote] = useState<CabFareQuote | null>(null);
  const [loadingQuote, setLoadingQuote] = useState(false);

  useEffect(() => {
    if (!selectedCab) {
      setQuote(null);
      return;
    }
    let active = true;
    setLoadingQuote(true);
    api
      .estimateCabFare({ vehicleId: selectedCab.id, tripType, distanceKm, nightPickup })
      .then((res) => {
        if (active) setQuote(res.quote);
      })
      .catch(() => {
        if (active) setQuote(null);
      })
      .finally(() => {
        if (active) setLoadingQuote(false);
      });
    return () => {
      active = false;
    };
  }, [selectedCab, tripType, distanceKm, nightPickup]);

  const tripTypes: CabTripType[] = [
    'airport_transfer',
    'railway_transfer',
    'ghat_oneway',
    'ghat_roundtrip',
    'local_temples',
  ];

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 md:py-12">
      <div className="mb-7">
        <h1 className="font-display text-3xl md:text-4xl font-semibold text-[#4A0A12] mb-1.5">
          {pick('Private Cabs & Ghat Fleet', 'ప్రైవేట్ క్యాబ్‌లు & ఘాట్ ఫ్లీట్')}
        </h1>
        <p className="text-sm text-[#57534E]">
          {pick(
            'Tap any cab photo to see live fare rates, trip options, capacity & book instantly.',
            'లైవ్ ధరలు, ప్రయాణ రకాలు & బుకింగ్ కోసం ఏ క్యాబ్ ఫోటోనైనా క్లిక్ చేయండి.'
          )}
        </p>
      </div>

      {selectedTemples.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#4A0A12]">{t.cabs.selectedTemplesLabel}:</span>
          {selectedTemples.map((tp) => (
            <span
              key={tp}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#FFFBEB] border border-[#D4AF37]/50 text-xs text-[#4A0A12]"
            >
              {tp}
              <button
                type="button"
                onClick={() => onRemoveTemple(tp)}
                className="hover:text-[#DC2626] cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Clean Photo + Name ONLY Cab Fleet Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cabs.map((cab) => (
          <button
            key={cab.id}
            type="button"
            onClick={() => setSelectedCab(cab)}
            className="group relative h-64 rounded-2xl overflow-hidden text-left border border-stone-200/90 hover:border-[#D4AF37] shadow-sm hover:shadow-lg transition-all cursor-pointer bg-[#1C1917]"
          >
            <SafeImage
              src={cab.imageUrl}
              alt={pick(cab.nameEn, cab.nameTe)}
              fallbackVariant={cab.category}
              fallbackLabel={pick(cab.modelsEn, cab.modelsTe)}
              className="w-full h-full group-hover:scale-105 transition-transform duration-500 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1C070A]/90 via-[#1C070A]/15 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5">
              <h2 className="font-display text-xl font-semibold text-white leading-snug">
                {pick(cab.nameEn, cab.nameTe)}
              </h2>
            </div>
          </button>
        ))}
      </div>

      {/* Click-to-Open Cab Detail & Live Fare Calculator Modal */}
      {selectedCab && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedCab(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl max-h-[92vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-56 shrink-0">
              <SafeImage
                src={selectedCab.imageUrl}
                alt={pick(selectedCab.nameEn, selectedCab.nameTe)}
                fallbackVariant={selectedCab.category}
                fallbackLabel={pick(selectedCab.modelsEn, selectedCab.modelsTe)}
                className="w-full h-full"
              />
              <button
                type="button"
                onClick={() => setSelectedCab(null)}
                aria-label={t.rooms.close}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/92 text-[#1C1917] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-5">
                <h2 className="font-display text-2xl font-semibold text-white">
                  {pick(selectedCab.nameEn, selectedCab.nameTe)}
                </h2>
                <p className="text-xs text-[#FDE68A]">{pick(selectedCab.modelsEn, selectedCab.modelsTe)}</p>
              </div>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              <p className="text-sm text-[#44403C] leading-relaxed">
                {pick(selectedCab.descriptionEn, selectedCab.descriptionTe)}
              </p>

              <div className="flex flex-wrap gap-5 text-xs text-[#57534E] tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#B8860B]" />
                  {selectedCab.seats} {t.cabs.seatsLabel}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-[#B8860B]" />
                  {selectedCab.luggageBags} {t.cabs.bagsLabel}
                </span>
                <span>
                  {formatINR(selectedCab.perKmRate)} {t.cabs.perKm}
                </span>
              </div>

              {/* Trip Type Selection */}
              <div className="space-y-2 border-t border-stone-100 pt-4">
                <span className="text-xs font-semibold text-[#4A0A12]">{t.cabs.tripType}</span>
                <div className="flex flex-wrap gap-1.5">
                  {tripTypes.map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setTripType(key);
                        setDistanceKm(DEFAULT_DISTANCES[key]);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                        tripType === key
                          ? 'bg-[#6B0F1A] text-white'
                          : 'bg-[#FAF7F2] text-[#44403C] border border-stone-200'
                      }`}
                    >
                      {t.cabs.trips[key]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="flex justify-between text-xs text-[#44403C] mb-1 tabular-nums">
                    <span>{t.cabs.distanceLabel}</span>
                    <span className="font-mono font-semibold text-[#4A0A12]">{distanceKm} km</span>
                  </label>
                  <input
                    type="range"
                    min={8}
                    max={240}
                    step={2}
                    value={distanceKm}
                    onChange={(e) => setDistanceKm(Number(e.target.value))}
                    className="w-full accent-[#6B0F1A]"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs text-[#44403C] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={nightPickup}
                    onChange={(e) => setNightPickup(e.target.checked)}
                    className="accent-[#6B0F1A]"
                  />
                  <Moon className="w-4 h-4 text-[#B8860B]" />
                  <span>{t.cabs.nightPickupLabel}</span>
                </label>
              </div>

              {/* Live Authoritative Fare Breakdown */}
              <div className="rounded-xl bg-[#FAF7F2] border border-[#D4AF37]/35 p-4">
                {loadingQuote && !quote ? (
                  <p className="text-xs text-[#78716C]">{t.cabs.calculating}</p>
                ) : quote ? (
                  <dl className="space-y-1.5 text-xs tabular-nums">
                    <div className="flex justify-between">
                      <dt className="text-[#57534E]">{t.cabs.baseFare}</dt>
                      <dd className="font-mono">{formatINR(quote.baseFare)}</dd>
                    </div>
                    {quote.extraKmCharge > 0 && (
                      <div className="flex justify-between">
                        <dt className="text-[#57534E]">{t.cabs.extraKm}</dt>
                        <dd className="font-mono">{formatINR(quote.extraKmCharge)}</dd>
                      </div>
                    )}
                    {quote.ghatTollFee > 0 && (
                      <div className="flex justify-between">
                        <dt className="text-[#57534E]">{t.cabs.ghatToll}</dt>
                        <dd className="font-mono">{formatINR(quote.ghatTollFee)}</dd>
                      </div>
                    )}
                    {quote.nightAllowance > 0 && (
                      <div className="flex justify-between">
                        <dt className="text-[#57534E]">{t.cabs.nightBeta}</dt>
                        <dd className="font-mono">{formatINR(quote.nightAllowance)}</dd>
                      </div>
                    )}
                    {quote.discountAmount > 0 && (
                      <div className="flex justify-between text-[#15803D]">
                        <dt>{t.cabs.discount}</dt>
                        <dd className="font-mono">-{formatINR(quote.discountAmount)}</dd>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <dt className="text-[#57534E]">
                        {t.cabs.gst} ({quote.gstPercent}%)
                      </dt>
                      <dd className="font-mono">{formatINR(quote.gstAmount)}</dd>
                    </div>
                    <div className="pt-2 mt-1 border-t border-stone-200 flex justify-between items-baseline">
                      <dt className="font-semibold text-sm text-[#1C1917]">{t.cabs.totalEstimate}</dt>
                      <dd className="font-mono font-bold text-xl text-[#4A0A12]">
                        {formatINR(quote.totalAmount)}
                      </dd>
                    </div>
                  </dl>
                ) : null}
              </div>

              <button
                type="button"
                disabled={!quote}
                onClick={() => {
                  if (!quote) return;
                  const chosen = selectedCab;
                  setSelectedCab(null);
                  onBookCab(chosen, quote, tripType, distanceKm, nightPickup);
                }}
                className="w-full py-3 rounded-lg bg-[#6B0F1A] hover:bg-[#4A0A12] disabled:bg-stone-300 text-white text-sm font-semibold cursor-pointer"
              >
                {t.cabs.selectCabBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
