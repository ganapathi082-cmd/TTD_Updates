import { useState } from 'react';
import { ArrowLeft, CreditCard, Landmark, Lock, ShieldCheck, Smartphone } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { api } from '../lib/api';
import type {
  BookingRecord,
  CabFareQuote,
  CabTripType,
  CabVehicle,
  HotelRoom,
  PaymentMethod,
} from '../types/domain';
import { QrCodeGraphic } from './TempleArtworks';

export interface CheckoutDraft {
  kind: 'ROOM' | 'CAB';
  room?: HotelRoom;
  roomParams?: { checkIn: string; checkOut: string; guests: number; roomCount: number };
  cab?: CabVehicle;
  cabQuote?: CabFareQuote;
  tripType?: CabTripType;
  distanceKm?: number;
  nightPickup?: boolean;
  selectedTemples?: string[];
}

interface CheckoutViewProps {
  draft: CheckoutDraft;
  onBack: () => void;
  onPaymentSuccess: (booking: BookingRecord) => void;
}

export function CheckoutView({ draft, onBack, onPaymentSuccess }: CheckoutViewProps) {
  const { t, pick, formatINR } = useI18n();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  // Cab specific fields
  const [pickupDate, setPickupDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [pickupTime, setPickupTime] = useState('07:00');
  const [pickupLocation, setPickupLocation] = useState('Tirupati Railway Station');
  const [dropLocation, setDropLocation] = useState(
    draft.tripType === 'airport_transfer'
      ? 'Tirupati Airport (Renigunta)'
      : draft.tripType === 'local_temples'
      ? 'Tirupati Temple Circuit'
      : 'Tirumala Main Temple'
  );

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Payment Gateway Modal State
  const [activeOrder, setActiveOrder] = useState<{
    booking: BookingRecord;
    orderId: string;
    amount: number;
    sandboxPaymentId: string;
    sandboxSignature: string;
  } | null>(null);
  const [payMethod, setPayMethod] = useState<PaymentMethod>('upi');
  const [upiId, setUpiId] = useState('pilgrim@okaxis');
  const [cardNumber, setCardNumber] = useState('4111 1111 1111 4242');
  const [cardExpiry, setCardExpiry] = useState('08/29');
  const [cardCvv, setCardCvv] = useState('123');
  const [selectedBank, setSelectedBank] = useState('State Bank of India');
  const [verifying, setVerifying] = useState(false);

  // Compute preview estimate (authoritative total always recomputed by Express server)
  const roomPreview = (() => {
    if (draft.kind !== 'ROOM' || !draft.room || !draft.roomParams) return null;
    const start = new Date(`${draft.roomParams.checkIn}T00:00:00`);
    const end = new Date(`${draft.roomParams.checkOut}T00:00:00`);
    const nights = Math.max(1, Math.round((end.getTime() - start.getTime()) / 86400000) || 1);
    const base = draft.room.baseNightlyRate * draft.roomParams.roomCount * nights;
    let surge = 0;
    for (let i = 0; i < nights; i++) {
      const d = new Date(start.getTime() + i * 86400000).getDay();
      if ((d === 0 || d === 5 || d === 6) && draft.room.weekendSurgePercent > 0) {
        surge += Math.round((draft.room.baseNightlyRate * draft.roomParams.roomCount * draft.room.weekendSurgePercent) / 100);
      }
    }
    const subtotal = base + surge;
    const gstAmount = Math.round((subtotal * draft.room.gstPercent) / 100);
    return {
      nights,
      baseAmount: base,
      surgeOrToll: surge,
      nightAllowance: 0,
      discountAmount: 0,
      subtotal,
      gstPercent: draft.room.gstPercent,
      gstAmount,
      totalAmount: subtotal + gstAmount,
    };
  })();

  const cabPreview = draft.kind === 'CAB' && draft.cabQuote ? draft.cabQuote : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (customerName.trim().length < 2 || customerPhone.replace(/\D/g, '').length < 10) {
      setError(t.checkout.validationError);
      return;
    }
    if (customerEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())) {
      setError(t.checkout.emailError);
      return;
    }

    setSubmitting(true);
    try {
      const payload =
        draft.kind === 'ROOM'
          ? {
              kind: 'ROOM',
              itemId: draft.room?.id,
              customerName,
              customerPhone,
              customerEmail,
              specialRequests,
              checkInDate: draft.roomParams?.checkIn,
              checkOutDate: draft.roomParams?.checkOut,
              guests: draft.roomParams?.guests,
              roomCount: draft.roomParams?.roomCount,
            }
          : {
              kind: 'CAB',
              itemId: draft.cab?.id,
              customerName,
              customerPhone,
              customerEmail,
              specialRequests,
              tripType: draft.tripType,
              distanceKm: draft.distanceKm,
              nightPickup: draft.nightPickup,
              pickupDate,
              pickupTime,
              pickupLocation,
              dropLocation,
              selectedTemples: draft.selectedTemples || [],
            };

      const { booking } = await api.createBooking(payload);
      const { order } = await api.createPaymentOrder(booking.id);
      setActiveOrder({
        booking,
        orderId: order.orderId,
        amount: order.amount,
        sandboxPaymentId: order.sandboxPaymentId,
        sandboxSignature: order.sandboxSignature,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start booking.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyAndPay = async () => {
    if (!activeOrder) return;
    setVerifying(true);
    setError('');
    try {
      const result = await api.verifyPayment({
        bookingId: activeOrder.booking.id,
        orderId: activeOrder.orderId,
        paymentId: activeOrder.sandboxPaymentId,
        signature: activeOrder.sandboxSignature,
        method: payMethod,
      });
      if (result.verified) {
        setActiveOrder(null);
        onPaymentSuccess(result.booking);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment verification failed.');
    } finally {
      setVerifying(false);
    }
  };

  const itemTitle =
    draft.kind === 'ROOM' && draft.room
      ? `${pick(draft.room.hotelNameEn, draft.room.hotelNameTe)} — ${pick(draft.room.categoryEn, draft.room.categoryTe)}`
      : draft.cab
      ? pick(draft.cab.nameEn, draft.cab.nameTe)
      : '';

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 md:py-14">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B0F1A] hover:underline mb-5 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        {t.checkout.backBtn}
      </button>

      <h1 className="font-display text-3xl font-semibold text-[#4A0A12] mb-1.5">{t.checkout.title}</h1>
      <p className="text-sm text-[#57534E] mb-8">{t.checkout.subtitle}</p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white rounded-xl border border-stone-200/90 p-6 space-y-5"
        >
          <h2 className="font-semibold text-base text-[#1C1917]">{t.checkout.pilgrimDetails}</h2>

          {error && (
            <div className="rounded-lg bg-[#DC2626]/8 border border-[#DC2626]/25 px-4 py-3 text-xs text-[#991B1B]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                {t.checkout.fullName} *
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm bg-[#FAF7F2]/40"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                {t.checkout.phone} *
              </label>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+91 98480 00000"
                className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm bg-[#FAF7F2]/40 tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#44403C] mb-1.5">{t.checkout.email}</label>
            <input
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm bg-[#FAF7F2]/40"
            />
          </div>

          {draft.kind === 'CAB' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-stone-100">
                <div>
                  <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                    {t.checkout.pickupDate}
                  </label>
                  <input
                    type="date"
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm bg-[#FAF7F2]/40 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                    {t.checkout.pickupTime}
                  </label>
                  <input
                    type="time"
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm bg-[#FAF7F2]/40 tabular-nums"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                    {t.checkout.pickupLocation}
                  </label>
                  <input
                    type="text"
                    value={pickupLocation}
                    onChange={(e) => setPickupLocation(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm bg-[#FAF7F2]/40"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                    {t.checkout.dropLocation}
                  </label>
                  <input
                    type="text"
                    value={dropLocation}
                    onChange={(e) => setDropLocation(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm bg-[#FAF7F2]/40"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-medium text-[#44403C] mb-1.5">
              {t.checkout.specialRequests}
            </label>
            <textarea
              rows={3}
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm bg-[#FAF7F2]/40"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-6 rounded-lg bg-[#6B0F1A] hover:bg-[#4A0A12] disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            {submitting ? t.checkout.processing : t.checkout.proceedPayBtn}
          </button>
        </form>

        {/* Order Summary */}
        <aside className="lg:col-span-5 bg-[#FFFBEB] rounded-xl border border-[#D4AF37]/45 p-6">
          <h2 className="font-semibold text-base text-[#4A0A12] mb-1">{t.checkout.orderSummary}</h2>
          <p className="text-sm font-medium text-[#1C1917] mb-3">{itemTitle}</p>

          {draft.kind === 'ROOM' && draft.roomParams && roomPreview && (
            <p className="text-xs text-[#57534E] mb-4 tabular-nums">
              {draft.roomParams.checkIn} → {draft.roomParams.checkOut} ({roomPreview.nights}n) ·{' '}
              {draft.roomParams.roomCount} room(s) · {draft.roomParams.guests} {t.rooms.guests}
            </p>
          )}
          {draft.kind === 'CAB' && draft.tripType && (
            <p className="text-xs text-[#57534E] mb-4 tabular-nums">
              {t.cabs.trips[draft.tripType]} · {draft.distanceKm} km
            </p>
          )}

          {roomPreview && (
            <dl className="space-y-2 text-xs border-t border-[#D4AF37]/30 pt-4 tabular-nums">
              <div className="flex justify-between">
                <dt className="text-[#57534E]">{t.checkout.baseAmount}</dt>
                <dd className="font-mono">{formatINR(roomPreview.baseAmount)}</dd>
              </div>
              {roomPreview.surgeOrToll > 0 && (
                <div className="flex justify-between">
                  <dt className="text-[#57534E]">{t.checkout.surgeOrToll}</dt>
                  <dd className="font-mono">{formatINR(roomPreview.surgeOrToll)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-[#57534E]">{t.checkout.subtotal}</dt>
                <dd className="font-mono">{formatINR(roomPreview.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#57534E]">
                  {t.checkout.gstLabel} ({roomPreview.gstPercent}%)
                </dt>
                <dd className="font-mono">{formatINR(roomPreview.gstAmount)}</dd>
              </div>
              <div className="flex justify-between pt-3 mt-2 border-t border-[#D4AF37]/40 items-baseline">
                <dt className="font-semibold text-sm text-[#1C1917]">{t.checkout.grandTotal}</dt>
                <dd className="font-mono font-bold text-xl text-[#4A0A12]">
                  {formatINR(roomPreview.totalAmount)}
                </dd>
              </div>
            </dl>
          )}

          {cabPreview && (
            <dl className="space-y-2 text-xs border-t border-[#D4AF37]/30 pt-4 tabular-nums">
              <div className="flex justify-between">
                <dt className="text-[#57534E]">{t.checkout.baseAmount}</dt>
                <dd className="font-mono">{formatINR(cabPreview.baseFare + cabPreview.extraKmCharge)}</dd>
              </div>
              {cabPreview.ghatTollFee > 0 && (
                <div className="flex justify-between">
                  <dt className="text-[#57534E]">{t.checkout.surgeOrToll}</dt>
                  <dd className="font-mono">{formatINR(cabPreview.ghatTollFee)}</dd>
                </div>
              )}
              {cabPreview.nightAllowance > 0 && (
                <div className="flex justify-between">
                  <dt className="text-[#57534E]">{t.checkout.nightAllowance}</dt>
                  <dd className="font-mono">{formatINR(cabPreview.nightAllowance)}</dd>
                </div>
              )}
              {cabPreview.discountAmount > 0 && (
                <div className="flex justify-between text-[#15803D]">
                  <dt>{t.checkout.discountAmount}</dt>
                  <dd className="font-mono">-{formatINR(cabPreview.discountAmount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-[#57534E]">
                  {t.checkout.gstLabel} ({cabPreview.gstPercent}%)
                </dt>
                <dd className="font-mono">{formatINR(cabPreview.gstAmount)}</dd>
              </div>
              <div className="flex justify-between pt-3 mt-2 border-t border-[#D4AF37]/40 items-baseline">
                <dt className="font-semibold text-sm text-[#1C1917]">{t.checkout.grandTotal}</dt>
                <dd className="font-mono font-bold text-xl text-[#4A0A12]">
                  {formatINR(cabPreview.totalAmount)}
                </dd>
              </div>
            </dl>
          )}

          <div className="mt-5 pt-4 border-t border-[#D4AF37]/25 flex items-start gap-2 text-[11px] text-[#57534E]">
            <ShieldCheck className="w-4 h-4 text-[#B8860B] shrink-0 mt-0.5" />
            <span>{t.darshan.disclaimerBody}</span>
          </div>
        </aside>
      </div>

      {/* Sandbox Payment Gateway Modal */}
      {activeOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-[#D4AF37]/40">
            <div className="bg-[#0F172A] text-white px-6 py-5 flex items-start justify-between gap-4">
              <div>
                <h3 className="font-semibold text-base">{t.payment.modalTitle}</h3>
                <p className="text-[11px] text-[#FDE68A] mt-0.5">{t.payment.sandboxBadge}</p>
              </div>
              <div className="text-right tabular-nums shrink-0">
                <div className="text-[10px] text-white/60">{t.payment.amountLabel}</div>
                <div className="font-mono font-bold text-lg text-[#F59E0B]">
                  {formatINR(activeOrder.amount)}
                </div>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <div className="flex items-center justify-between text-xs text-[#57534E] bg-[#FAF7F2] px-3 py-2 rounded-lg font-mono">
                <span>{t.payment.orderIdLabel}</span>
                <span className="text-[#1C1917] font-medium">{activeOrder.orderId}</span>
              </div>

              {/* Payment Method Tabs */}
              <div className="grid grid-cols-3 gap-1.5 bg-stone-100 p-1 rounded-lg">
                {(
                  [
                    { key: 'upi', icon: Smartphone, label: t.payment.upiTab },
                    { key: 'card', icon: CreditCard, label: t.payment.cardTab },
                    { key: 'netbanking', icon: Landmark, label: t.payment.nbTab },
                  ] as const
                ).map((m) => {
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.key}
                      type="button"
                      onClick={() => setPayMethod(m.key)}
                      className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap ${
                        payMethod === m.key ? 'bg-white text-[#4A0A12] shadow-sm' : 'text-[#57534E]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      {m.label}
                    </button>
                  );
                })}
              </div>

              {payMethod === 'upi' && (
                <div className="space-y-4">
                  <div className="flex flex-col items-center gap-2 py-2">
                    <QrCodeGraphic
                      value={`upi://pay?pa=srivarisandbox@okaxis&pn=Srivari%20Seva&am=${activeOrder.amount}&tn=${activeOrder.orderId}`}
                      size={132}
                    />
                    <p className="text-[11px] text-[#78716C] text-center">{t.payment.upiScanHint}</p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#44403C] mb-1">
                      {t.payment.upiIdLabel}
                    </label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm font-mono"
                    />
                  </div>
                </div>
              )}

              {payMethod === 'card' && (
                <div className="space-y-3">
                  <p className="text-[11px] text-[#78716C]">{t.payment.cardHint}</p>
                  <div>
                    <label className="block text-xs font-medium text-[#44403C] mb-1">
                      {t.payment.cardNumberLabel}
                    </label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm font-mono"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#44403C] mb-1">
                        {t.payment.cardExpiryLabel}
                      </label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#44403C] mb-1">
                        {t.payment.cardCvvLabel}
                      </label>
                      <input
                        type="text"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {payMethod === 'netbanking' && (
                <div>
                  <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                    {t.payment.bankSelectLabel}
                  </label>
                  <select
                    value={selectedBank}
                    onChange={(e) => setSelectedBank(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm bg-white"
                  >
                    <option>State Bank of India</option>
                    <option>HDFC Bank</option>
                    <option>ICICI Bank</option>
                    <option>Axis Bank</option>
                    <option>Union Bank of India</option>
                    <option>Indian Bank</option>
                  </select>
                </div>
              )}

              {error && (
                <p className="text-xs text-[#991B1B] bg-[#DC2626]/8 px-3 py-2 rounded-lg">{error}</p>
              )}

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveOrder(null)}
                  disabled={verifying}
                  className="px-4 py-2.5 rounded-lg border border-stone-300 text-xs font-medium text-[#44403C] cursor-pointer"
                >
                  {t.payment.cancelBtn}
                </button>
                <button
                  type="button"
                  onClick={handleVerifyAndPay}
                  disabled={verifying}
                  className="flex-1 py-2.5 px-4 rounded-lg bg-[#6B0F1A] hover:bg-[#4A0A12] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                >
                  {verifying ? t.payment.verifying : `${t.payment.payNowBtn} · ${formatINR(activeOrder.amount)}`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
