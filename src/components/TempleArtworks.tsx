import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import type { CabCategory, SSDCounterStatus } from '../types/domain';

/**
 * Delicate floating divider motif inspired by sacred Namam & South Indian temple archways.
 */
export function TempleDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <div className="h-px flex-1 max-w-28 bg-gradient-to-r from-transparent to-[#D4AF37]/60" />
      <svg width="28" height="18" viewBox="0 0 28 18" fill="none" className="shrink-0">
        <path
          d="M6 3C6 9 9.5 14 14 14C18.5 14 22 9 22 3"
          stroke="#B8860B"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path d="M14 2.5L15.4 10.5H12.6L14 2.5Z" fill="#6B0F1A" />
        <circle cx="14" cy="14" r="1.4" fill="#D4AF37" />
      </svg>
      <div className="h-px flex-1 max-w-28 bg-gradient-to-l from-transparent to-[#D4AF37]/60" />
    </div>
  );
}

/**
 * Bespoke architectural SVG fallback card for secondary room / temple slots beyond the 6-image batch cap.
 */
export function ArchitecturalCardArt({
  variant,
  label,
}: {
  variant: 'room' | 'temple' | CabCategory;
  label: string;
}) {
  if (variant === 'hatchback' || variant === 'suv' || variant === 'tempo' || variant === 'sedan' || variant === 'premium_suv') {
    return (
      <div className="relative h-full w-full bg-gradient-to-br from-[#F4EFE6] via-[#FAF7F2] to-[#E8DEC8] flex flex-col items-center justify-center px-6 py-4 overflow-hidden">
        <svg viewBox="0 0 240 100" className="w-4/5 max-w-[210px] text-[#6B0F1A]" fill="none" aria-hidden="true">
          <path d="M12 78H228" stroke="#D4AF37" strokeOpacity="0.6" strokeWidth="1.5" strokeLinecap="round" />
          {variant === 'tempo' ? (
            <>
              <path
                d="M36 74V40C36 32 42 28 50 28H154C166 28 176 34 186 48L204 54C208 56 210 60 210 65V74H36Z"
                fill="#FFFFFF"
                stroke="#6B0F1A"
                strokeWidth="1.8"
              />
              <rect x="48" y="36" width="28" height="18" rx="2" fill="#FAF7F2" stroke="#D4AF37" strokeWidth="1.2" />
              <rect x="82" y="36" width="28" height="18" rx="2" fill="#FAF7F2" stroke="#D4AF37" strokeWidth="1.2" />
              <rect x="116" y="36" width="28" height="18" rx="2" fill="#FAF7F2" stroke="#D4AF37" strokeWidth="1.2" />
              <path d="M150 36H168L180 51H150V36Z" fill="#0F172A" fillOpacity="0.14" stroke="#6B0F1A" strokeWidth="1.2" />
            </>
          ) : variant === 'suv' || variant === 'premium_suv' ? (
            <>
              <path
                d="M42 74V56C42 50 48 45 56 44L78 30C84 26 92 24 102 24H156C166 24 174 30 182 44L202 50C208 52 210 58 210 64V74H42Z"
                fill="#FFFFFF"
                stroke="#6B0F1A"
                strokeWidth="1.8"
              />
              <path d="M84 32H118V45H66L84 32Z" fill="#0F172A" fillOpacity="0.12" stroke="#D4AF37" strokeWidth="1.2" />
              <path d="M124 32H154L170 45H124V32Z" fill="#0F172A" fillOpacity="0.12" stroke="#D4AF37" strokeWidth="1.2" />
            </>
          ) : (
            <>
              <path
                d="M48 74V58C48 52 54 48 64 47L86 33C92 29 100 27 110 27H144C154 27 162 32 172 47L194 52C200 54 202 60 202 66V74H48Z"
                fill="#FFFFFF"
                stroke="#6B0F1A"
                strokeWidth="1.8"
              />
              <path d="M90 34H120V46H74L90 34Z" fill="#0F172A" fillOpacity="0.12" stroke="#D4AF37" strokeWidth="1.2" />
              <path d="M126 34H146L160 46H126V34Z" fill="#0F172A" fillOpacity="0.12" stroke="#D4AF37" strokeWidth="1.2" />
            </>
          )}
          <circle cx="76" cy="74" r="11" fill="#0F172A" />
          <circle cx="76" cy="74" r="5" fill="#D4AF37" />
          <circle cx="174" cy="74" r="11" fill="#0F172A" />
          <circle cx="174" cy="74" r="5" fill="#D4AF37" />
        </svg>
        <span className="mt-2 text-xs font-medium text-[#57534E] tracking-wide truncate max-w-full">{label}</span>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full bg-gradient-to-br from-[#2B080D] via-[#4A0A12] to-[#0F172A] flex flex-col items-center justify-center p-6 text-center overflow-hidden">
      <div className="absolute inset-0 kolam-bg-dark opacity-90" />
      <svg viewBox="0 0 120 84" className="relative w-24 h-16 mb-2" fill="none" aria-hidden="true">
        <path
          d="M60 8L68 24H52L60 8ZM44 24H76L82 40H38L44 24ZM30 40H90L98 62H22L30 40ZM16 62H104V74H16V62Z"
          stroke="#D4AF37"
          strokeWidth="1.4"
          fill="#D4AF37"
          fillOpacity="0.12"
        />
        <path d="M52 74V56C52 51.5 55.6 48 60 48C64.4 48 68 51.5 68 56V74" stroke="#FFFBEB" strokeWidth="1.4" />
        <circle cx="60" cy="4" r="2.5" fill="#F59E0B" />
      </svg>
      <span className="relative text-xs text-[#FFFBEB]/85 font-medium tracking-wide truncate max-w-full">
        {label}
      </span>
    </div>
  );
}

/**
 * Crisp resilient image wrapper with guaranteed zero-broken-image fallback.
 */
export function SafeImage({
  src,
  alt,
  fallbackVariant,
  fallbackLabel,
  className = '',
}: {
  src: string | null | undefined;
  alt: string;
  fallbackVariant: 'room' | 'temple' | CabCategory;
  fallbackLabel: string;
  className?: string;
}) {
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    return (
      <div className={`overflow-hidden ${className}`}>
        <ArchitecturalCardArt variant={fallbackVariant} label={fallbackLabel} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className={`object-cover ${className}`}
    />
  );
}

/**
 * Real QR Code renderer for receipts & UPI sandbox checkout.
 */
export function QrCodeGraphic({ value, size = 128 }: { value: string; size?: number }) {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value || 'SRIVARI', {
      width: size,
      margin: 1,
      color: { dark: '#0F172A', light: '#FFFFFF' },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [value, size]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className="bg-white border border-stone-200 rounded-lg flex items-center justify-center text-[11px] text-stone-400"
      >
        QR
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt="Verification QR Code"
      width={size}
      height={size}
      className="rounded-lg border border-stone-200 bg-white p-1"
    />
  );
}

/**
 * Accessible status styling (color + explicit label, never color alone).
 */
export function getSsdStatusClasses(status: SSDCounterStatus): string {
  switch (status) {
    case 'available':
      return 'text-[#15803D] bg-[#15803D]/8';
    case 'fast_filling':
      return 'text-[#C2410C] bg-[#EA580C]/10';
    case 'exhausted':
      return 'text-[#991B1B] bg-[#DC2626]/10';
    case 'suspended':
      return 'text-[#475569] bg-[#475569]/10';
  }
}

export function formatRelativeTime(iso: string, lang: 'en' | 'te'): string {
  const diffMins = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (lang === 'te') {
    if (diffMins < 1) return 'ఇప్పుడే';
    if (diffMins < 60) return `${diffMins} నిమిషాల క్రితం`;
    const hrs = Math.floor(diffMins / 60);
    return `${hrs} గంటల క్రితం`;
  }
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min ago`;
  const hrs = Math.floor(diffMins / 60);
  return `${hrs} hr ago`;
}
