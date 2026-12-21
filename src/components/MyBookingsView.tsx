import { useState } from 'react';
import { FileText, Search } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { api } from '../lib/api';
import type { BookingRecord } from '../types/domain';

interface MyBookingsViewProps {
  onOpenReceipt: (bookingId: string) => void;
}

export function MyBookingsView({ onOpenReceipt }: MyBookingsViewProps) {
  const { t, pick, formatINR } = useI18n();
  const [referenceCode, setReferenceCode] = useState('');
  const [phone, setPhone] = useState('');
  const [results, setResults] = useState<BookingRecord[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const res = await api.lookupBookings({ referenceCode, phone });
      setResults(res.bookings);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lookup failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelRequest = async (b: BookingRecord) => {
    setError('');
    setNotice('');
    const verifyPhone = phone.replace(/\D/g, '').length >= 4 ? phone : b.customerPhone;
    try {
      const res = await api.requestCancellation(b.id, verifyPhone);
      setResults((prev) => (prev ? prev.map((x) => (x.id === b.id ? res.booking : x)) : prev));
      setNotice(t.myBookings.cancelConfirm);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not request cancellation.');
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 md:py-14">
      <h1 className="font-display text-3xl md:text-4xl font-semibold text-[#4A0A12] mb-2">
        {t.myBookings.title}
      </h1>
      <p className="text-sm text-[#57534E] mb-8">{t.myBookings.subtitle}</p>

      <form
        onSubmit={handleLookup}
        className="bg-white rounded-xl border border-[#D4AF37]/40 p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-end mb-8"
      >
        <div className="md:col-span-5">
          <label className="block text-xs font-medium text-[#44403C] mb-1.5">
            {t.myBookings.refLabel}
          </label>
          <input
            type="text"
            value={referenceCode}
            onChange={(e) => setReferenceCode(e.target.value)}
            placeholder="SST-2026-1001"
            className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm font-mono bg-[#FAF7F2]/50"
          />
        </div>
        <div className="md:col-span-4">
          <label className="block text-xs font-medium text-[#44403C] mb-1.5">
            {t.myBookings.phoneLabel}
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98480 44210"
            className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm font-mono bg-[#FAF7F2]/50"
          />
        </div>
        <div className="md:col-span-3">
          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#6B0F1A] hover:bg-[#4A0A12] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <Search className="w-3.5 h-3.5" />
            {loading ? t.myBookings.searching : t.myBookings.searchBtn}
          </button>
        </div>
      </form>

      {error && (
        <div className="rounded-lg bg-[#DC2626]/8 border border-[#DC2626]/25 px-4 py-3 text-xs text-[#991B1B] mb-5">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-lg bg-[#15803D]/10 border border-[#15803D]/25 px-4 py-3 text-xs text-[#15803D] mb-5">
          {notice}
        </div>
      )}

      {results === null ? (
        <p className="text-sm text-[#78716C] text-center py-10">{t.myBookings.emptyPrompt}</p>
      ) : results.length === 0 ? (
        <p className="text-sm text-[#57534E] text-center py-10 bg-white rounded-xl border border-stone-200">
          {t.myBookings.noMatches}
        </p>
      ) : (
        <div className="space-y-4">
          {results.map((b) => (
            <article
              key={b.id}
              className="bg-white rounded-xl border border-stone-200/90 p-6 flex flex-col md:flex-row md:items-center justify-between gap-5"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5 text-xs tabular-nums">
                  <span className="font-mono font-bold text-[#4A0A12]">{b.referenceCode}</span>
                  <span className="text-stone-300">·</span>
                  <span className="font-medium text-[#1C1917]">{t.status[b.status]}</span>
                  <span className="text-stone-300">·</span>
                  <span className="text-[#57534E]">{t.status[b.paymentStatus]}</span>
                </div>
                <h3 className="font-semibold text-base text-[#1C1917]">
                  {pick(b.itemNameEn, b.itemNameTe)}
                </h3>
                <p className="text-xs text-[#57534E] tabular-nums">
                  {b.kind === 'ROOM'
                    ? `${b.checkInDate} → ${b.checkOutDate}`
                    : `${b.pickupDate} ${b.pickupTime} · ${b.pickupLocation} → ${b.dropLocation}`}
                </p>
                {(b.assignedDriverName || b.assignedRoomNo) && (
                  <p className="text-xs text-[#6B0F1A]">
                    {t.myBookings.assignedLabel}:{' '}
                    {b.kind === 'ROOM' ? b.assignedRoomNo : `${b.assignedDriverName} (${b.assignedDriverPhone || ''})`}
                  </p>
                )}
              </div>

              <div className="flex flex-col sm:items-end gap-3 shrink-0">
                <div className="font-mono font-bold text-lg text-[#4A0A12] tabular-nums">
                  {formatINR(b.pricingBreakdown.totalAmount)}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenReceipt(b.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#6B0F1A] hover:bg-[#4A0A12] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    {t.myBookings.viewReceipt}
                  </button>
                  {(b.status === 'confirmed' || b.status === 'pending') && (
                    <button
                      type="button"
                      onClick={() => handleCancelRequest(b)}
                      className="px-3 py-2 rounded-lg border border-stone-300 hover:border-[#DC2626] text-xs font-medium text-[#57534E] hover:text-[#991B1B] cursor-pointer whitespace-nowrap"
                    >
                      {t.myBookings.requestCancel}
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
