import { useState } from 'react';
import { Loader2, ShieldCheck } from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';

interface Props {
  buttonLabel: string;
  onPay: () => Promise<void>;
}

// Payment is handled on Stripe's secure Checkout page (cards, and crypto when
// enabled on the Stripe account). This form only starts the redirect.
export default function PaymentForm({ buttonLabel, onPay }: Props) {
  const { viewer } = usePlatform();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await onPay();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-3 text-sm">
        <div className="text-xs text-white/45">Receipt will be sent to</div>
        <div className="mt-0.5 truncate text-white">{viewer.email}</div>
      </div>
      {error && <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-300">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-violet-600 font-semibold text-white transition hover:bg-violet-500 active:scale-[0.98] disabled:opacity-70"
      >
        {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Opening Stripe…</> : buttonLabel}
      </button>
      <p className="flex items-start justify-center gap-1.5 text-center text-[11px] text-white/40">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Secure checkout by Stripe. Pay by card or crypto — options appear on Stripe's secure page. Card details never touch our servers.
      </p>
    </form>
  );
}
