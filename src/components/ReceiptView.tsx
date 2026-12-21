import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Globe, Printer } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { api } from '../lib/api';
import type { BookingRecord } from '../types/domain';
import { QrCodeGraphic, TempleDivider } from './TempleArtworks';

interface ReceiptViewProps {
  bookingId: string;
  onBackHome: () => void;
}

export function ReceiptView({ bookingId, onBackHome }: ReceiptViewProps) {
  const { t, lang, toggleLang, pick, formatINR } = useI18n();
  const [data, setData] = useState<{
    booking: BookingRecord;
    issuer: {
      nameEn: string;
      nameTe: string;
      addressEn: string;
      addressTe: string;
      helplinePhone: string;
      supportEmail: string;
      gstin: string;
    };
    qrPayload: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getReceipt(bookingId)
      .then((res) => {
        if (active) setData(res.receipt);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : t.receipt.notFound);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [bookingId, t.receipt.notFound]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16 text-center">
        <div className="h-72 rounded-2xl bg-stone-200/60 animate-pulse" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16 text-center">
        <p className="text-sm text-[#991B1B] mb-4">{error || t.receipt.notFound}</p>
        <button
          type="button"
          onClick={onBackHome}
          className="px-4 py-2 rounded-lg bg-[#6B0F1A] text-white text-xs font-semibold cursor-pointer"
        >
          {t.receipt.backHome}
        </button>
      </div>
    );
  }

  const { booking, issuer, qrPayload } = data;
  const p = booking.pricingBreakdown;

  return (
    <div className="mx-auto max-w-3xl px-5 py-10 md:py-14">
      {/* Action Bar (hidden when printing) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 mb-6">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B0F1A] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {t.receipt.backHome}
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLang}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D4AF37]/60 bg-white text-xs font-medium text-[#4A0A12] cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" />
            {lang === 'en' ? 'తెలుగు' : 'English'}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#6B0F1A] hover:bg-[#4A0A12] text-white text-xs font-semibold cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            {t.receipt.printBtn}
          </button>
        </div>
      </div>

      {/* Printable Bilingual Digital Voucher */}
      <article className="print-only-card bg-white rounded-2xl border border-[#D4AF37]/50 shadow-[0_14px_40px_-18px_rgba(74,10,18,0.2)] overflow-hidden">
        <header className="bg-[#4A0A12] text-[#FFFBEB] px-7 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-semibold text-white">
              {pick(issuer.nameEn, issuer.nameTe)}
            </h1>
            <p className="text-xs text-[#FDE68A]/90 mt-1">{pick(issuer.addressEn, issuer.addressTe)}</p>
            <p className="text-[11px] text-white/70 font-mono mt-1">GSTIN: {issuer.gstin}</p>
          </div>
          <div className="flex items-center gap-2 text-[#FDE68A] text-xs font-semibold sm:text-right">
            <CheckCircle2 className="w-5 h-5 text-[#D4AF37] shrink-0" />
            <div>
              <div>{t.receipt.subtitle}</div>
              <div className="text-[11px] text-white/80 font-mono">{t.status[booking.status]}</div>
            </div>
          </div>
        </header>

        <div className="p-7 space-y-6">
          {/* Reference & QR Row */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 pb-6 border-b border-stone-200">
            <dl className="grid grid-cols-2 gap-x-8 gap-y-3 text-xs tabular-nums">
              <div>
                <dt className="text-[#78716C]">{t.receipt.bookingId}</dt>
                <dd className="font-mono font-bold text-[#4A0A12] text-sm mt-0.5">
                  {booking.referenceCode}
                </dd>
              </div>
              <div>
                <dt className="text-[#78716C]">{t.receipt.verifyCode}</dt>
                <dd className="font-mono font-semibold text-[#1C1917] text-sm mt-0.5">
                  {booking.receiptHash || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-[#78716C]">{t.receipt.paymentRef}</dt>
                <dd className="font-mono text-[#1C1917] mt-0.5">{booking.paymentId || '—'}</dd>
              </div>
              <div>
                <dt className="text-[#78716C]">{t.receipt.paymentMethod}</dt>
                <dd className="font-medium text-[#1C1917] uppercase mt-0.5">
                  {booking.paymentMethod || t.status[booking.paymentStatus]}
                </dd>
              </div>
            </dl>
            <div className="flex flex-col items-center shrink-0">
              <QrCodeGraphic value={qrPayload} size={108} />
              <span className="text-[10px] text-[#78716C] mt-1">{t.receipt.scanVerify}</span>
            </div>
          </div>

          {/* Pilgrim & Service Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <div className="space-y-2">
              <div>
                <span className="text-[#78716C] block">{t.receipt.customer}</span>
                <span className="font-semibold text-sm text-[#1C1917]">{booking.customerName}</span>
              </div>
              <div>
                <span className="text-[#78716C] block">{t.receipt.phone}</span>
                <span className="font-mono text-[#1C1917]">{booking.customerPhone}</span>
              </div>
              {booking.customerEmail && (
                <div>
                  <span className="text-[#78716C] block">{t.receipt.email}</span>
                  <span className="text-[#1C1917]">{booking.customerEmail}</span>
                </div>
              )}
            </div>
            <div className="space-y-2">
              <div>
                <span className="text-[#78716C] block">{t.receipt.service}</span>
                <span className="font-semibold text-sm text-[#1C1917]">
                  {pick(booking.itemNameEn, booking.itemNameTe)}
                </span>
              </div>
              <div>
                <span className="text-[#78716C] block">{t.receipt.schedule}</span>
                <span className="text-[#1C1917] tabular-nums">
                  {booking.kind === 'ROOM'
                    ? `${booking.checkInDate} → ${booking.checkOutDate} (${booking.nights}n · ${booking.roomCount} room)`
                    : `${booking.pickupDate} · ${booking.pickupTime} · ${booking.pickupLocation} → ${booking.dropLocation}`}
                </span>
              </div>
              <div>
                <span className="text-[#78716C] block">{t.receipt.assignment}</span>
                <span className="text-[#4A0A12] font-medium">
                  {booking.kind === 'ROOM'
                    ? booking.assignedRoomNo || 'Assigned at front desk'
                    : `${booking.assignedDriverName || 'Assigned prior to pickup'}${
                        booking.assignedVehicleNo ? ` · ${booking.assignedVehicleNo}` : ''
                      }${booking.assignedDriverPhone ? ` · ${booking.assignedDriverPhone}` : ''}`}
                </span>
              </div>
            </div>
          </div>

          <TempleDivider />

          {/* Itemized Fare Table */}
          <dl className="space-y-2 text-xs tabular-nums bg-[#FAF7F2] rounded-xl p-5 border border-stone-200/80">
            <div className="flex justify-between">
              <dt className="text-[#57534E]">{t.checkout.baseAmount}</dt>
              <dd className="font-mono text-[#1C1917]">{formatINR(p.baseAmount)}</dd>
            </div>
            {p.surgeOrToll > 0 && (
              <div className="flex justify-between">
                <dt className="text-[#57534E]">{t.checkout.surgeOrToll}</dt>
                <dd className="font-mono text-[#1C1917]">{formatINR(p.surgeOrToll)}</dd>
              </div>
            )}
            {p.nightAllowance > 0 && (
              <div className="flex justify-between">
                <dt className="text-[#57534E]">{t.checkout.nightAllowance}</dt>
                <dd className="font-mono text-[#1C1917]">{formatINR(p.nightAllowance)}</dd>
              </div>
            )}
            {p.discountAmount > 0 && (
              <div className="flex justify-between text-[#15803D]">
                <dt>{t.checkout.discountAmount}</dt>
                <dd className="font-mono">-{formatINR(p.discountAmount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-[#57534E]">
                {t.checkout.gstLabel} ({p.gstPercent}%)
              </dt>
              <dd className="font-mono text-[#1C1917]">{formatINR(p.gstAmount)}</dd>
            </div>
            <div className="flex justify-between pt-3 mt-2 border-t border-stone-300/70 items-baseline">
              <dt className="font-semibold text-sm text-[#1C1917]">{t.checkout.grandTotal}</dt>
              <dd className="font-mono font-bold text-xl text-[#4A0A12]">{formatINR(p.totalAmount)}</dd>
            </div>
          </dl>

          {/* Footer Helpline & Legal Disclaimer */}
          <footer className="text-[11px] text-[#57534E] space-y-2 pt-2 border-t border-stone-200">
            <div className="flex flex-wrap justify-between gap-2">
              <span>
                <strong className="text-[#1C1917]">{t.receipt.helpline}:</strong>{' '}
                <span className="font-mono">{issuer.helplinePhone}</span>
              </span>
              <span>{issuer.supportEmail}</span>
            </div>
            <p className="leading-relaxed text-[#78716C]">{t.receipt.disclaimer}</p>
          </footer>
        </div>
      </article>
    </div>
  );
}
