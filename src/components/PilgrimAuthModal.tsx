import { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { api } from '../lib/api';
import type { PilgrimProfile } from '../types/domain';
import { TempleDivider } from './TempleArtworks';

interface PilgrimAuthModalProps {
  reason?: 'booking' | 'general';
  onClose: () => void;
  onSuccess: (token: string, user: PilgrimProfile) => void;
}

export function PilgrimAuthModal({ reason = 'general', onClose, onSuccess }: PilgrimAuthModalProps) {
  const { pick } = useI18n();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'register') {
        const res = await api.authRegister({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
        });
        onSuccess(res.token, res.user);
      } else {
        const res = await api.authLogin({
          email: email.trim(),
          password,
        });
        onSuccess(res.token, res.user);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl overflow-hidden bg-[#FAF7F2] text-[#1C1917] border border-[#D4AF37]/50 shadow-2xl max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-32 shrink-0 overflow-hidden bg-[#24060A]">
          <img
            src="/src/assets/images/hero_tirumala_real_1797840008123.jpg"
            alt="Tirumala Hills and Sri Venkateswara Swamy"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-[center_18%]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#24060A]/88 via-[#24060A]/30 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 text-[#1C1917] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute inset-x-0 bottom-0 px-6 pb-3">
            <h2 className="font-display text-xl font-semibold text-white">
              {pick('Pilgrim Sign In', 'భక్తుల లాగిన్')}
            </h2>
          </div>
        </div>

        <div className="p-6 overflow-y-auto">
          {reason === 'booking' && (
            <p className="text-xs text-[#6B0F1A] bg-[#FFFBEB] border border-[#D4AF37]/45 rounded-lg px-3.5 py-2.5 mb-4">
              {pick(
                'Please sign in or create an account to continue your booking.',
                'మీ బుకింగ్ కొనసాగించడానికి దయచేసి లాగిన్ అవ్వండి లేదా కొత్త ఖాతా సృష్టించండి.'
              )}
            </p>
          )}

          <div className="grid grid-cols-2 gap-1.5 p-1 bg-stone-200/70 rounded-xl mb-5">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'login' ? 'bg-[#6B0F1A] text-white' : 'text-[#44403C]'
              }`}
            >
              {pick('Sign In', 'లాగిన్')}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'register' ? 'bg-[#6B0F1A] text-white' : 'text-[#44403C]'
              }`}
            >
              {pick('Create Account', 'కొత్త ఖాతా')}
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-lg bg-[#DC2626]/10 border border-[#DC2626]/25 px-3.5 py-2.5 text-xs text-[#991B1B]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-[#44403C] mb-1">
                  {pick('Full Name', 'పూర్తి పేరు')}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#44403C] mb-1">
                {mode === 'login'
                  ? pick('Email or Mobile Number', 'ఇమెయిల్ లేదా మొబైల్ నంబర్')
                  : pick('Email Address', 'ఇమెయిల్ చిరునామా')}
              </label>
              <input
                type={mode === 'register' ? 'email' : 'text'}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm"
              />
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-[#44403C] mb-1">
                  {pick('Mobile Number (10 digits)', 'మొబైల్ నంబర్ (10 అంకెలు)')}
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98480 00000"
                  className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm font-mono"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#44403C] mb-1">
                {pick('Password', 'పాస్‌వర్డ్')}
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-lg bg-[#6B0F1A] hover:bg-[#4A0A12] disabled:opacity-60 text-white font-semibold text-sm cursor-pointer mt-1"
            >
              {submitting
                ? pick('Please wait...', 'దయచేసి వేచి ఉండండి...')
                : mode === 'register'
                ? pick('Create Account & Continue', 'ఖాతా సృష్టించి కొనసాగండి')
                : pick('Sign In & Continue', 'లాగిన్ అయి కొనసాగండి')}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <TempleDivider className="my-4" />
          <p className="text-[11px] text-center text-[#78716C]">
            {pick(
              'You can browse all temples, timings & prices freely without logging in.',
              'లాగిన్ కాకుండానే అన్ని ఆలయాలు, వేళలు & ధరలను చూడవచ్చు.'
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
