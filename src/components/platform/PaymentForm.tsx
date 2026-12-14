import { useState } from 'react';
import { CreditCard, Loader2, ShieldCheck } from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';
import { isValidEmail, subscribeToCRM } from '@/lib/crm';

interface Props {
  buttonLabel: string;
  source: string;
  tags: string[];
  onPay: () => Promise<void>;
}

const input =
  'h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 text-sm text-white placeholder:text-white/30 focus:border-violet-500/60 focus:outline-none focus:ring-2 focus:ring-violet-500/20';

// Checkout form. Card fields are tokenized by the payment provider in production —
// only opaque provider ids are stored on our side.
export default function PaymentForm({ buttonLabel, source, tags, onPay }: Props) {
  const { viewer } = usePlatform();
  const [email, setEmail] = useState(viewer.email);
  const [phone, setPhone] = useState('');
  const [card, setCard] = useState('4242 4242 4242 4242');
  const [exp, setExp] = useState('12/29');
  const [cvc, setCvc] = useState('123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const formatCard = (v: string) => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!isValidEmail(email)) return setError('Please enter a valid email address.');
    if (card.replace(/\s/g, '').length < 16) return setError('Card number must be 16 digits.');
    if (!/^\d{2}\/\d{2}$/.test(exp)) return setError('Expiry must be MM/YY.');
    if (!/^\d{3,4}$/.test(cvc)) return setError('CVC must be 3–4 digits.');
    setLoading(true);
    try {
      subscribeToCRM({ email, name: viewer.displayName, phone, smsOptIn, source, tags }).catch(() => {});
      await onPay();
    } catch {
      setError('Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <div>
        <label className="mb-1.5 block text-xs font-medium text-white/55">Email for receipts</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} placeholder="you@example.com" />
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-medium text-white/55">Phone number (optional)</label>
        <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={input} placeholder="+1 555 123 4567" />
      </div>
      <label className="flex cursor-pointer items-start gap-2.5 text-xs text-white/50">
        <input type="checkbox" checked={smsOptIn} onChange={(e) => setSmsOptIn(e.target.checked)} className="mt-0.5 h-4 w-4 accent-violet-600" />
        Text me updates. Msg &amp; data rates may apply. Reply STOP to unsubscribe.
      </label>
      <div>
        <label className="mb-1.5 block text-xs font-medium text-white/55">Card</label>
        <div className="relative">
          <CreditCard className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
          <input value={card} onChange={(e) => setCard(formatCard(e.target.value))} className={`${input} pl-10 font-mono`} inputMode="numeric" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <input value={exp} onChange={(e) => setExp(e.target.value.slice(0, 5))} className={`${input} font-mono`} placeholder="MM/YY" />
        <input value={cvc} onChange={(e) => setCvc(e.target.value.replace(/\D/g, '').slice(0, 4))} className={`${input} font-mono`} placeholder="CVC" />
      </div>
      {error && <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-300">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-violet-600 font-semibold text-white transition hover:bg-violet-500 active:scale-[0.98] disabled:opacity-70"
      >
        {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Processing…</> : buttonLabel}
      </button>
      <p className="flex items-center justify-center gap-1.5 text-[11px] text-white/40">
        <ShieldCheck className="h-3.5 w-3.5" /> Secured by Stripe. Card details never touch our servers.
      </p>
    </form>
  );
}
