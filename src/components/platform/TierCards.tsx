import { Check, Sparkles } from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';
import { getTiersForCreator } from '@/data/platform';
import { formatMoney } from '@/lib/format';

export default function TierCards({ creatorId, compact = false }: { creatorId: string; compact?: boolean }) {
  const { activeSubFor, openCheckout } = usePlatform();
  const tiers = getTiersForCreator(creatorId);
  const active = activeSubFor(creatorId);

  return (
    <div className={`grid gap-4 ${compact ? 'grid-cols-1' : 'md:grid-cols-3'}`}>
      {tiers.map((t) => {
        const isCurrent = active?.tierId === t.id;
        return (
          <div
            key={t.id}
            className={`relative flex flex-col rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-1 ${
              t.highlight
                ? 'border-violet-500/60 bg-gradient-to-b from-violet-600/20 to-[#1A1A1D] shadow-[0_20px_60px_-20px_rgba(124,58,237,0.5)]'
                : 'border-white/[0.08] bg-[#1A1A1D] hover:border-white/20'
            }`}
          >
            {t.highlight && (
              <span className="absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full bg-violet-600 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                <Sparkles className="h-3 w-3" /> Most popular
              </span>
            )}
            <h3 className="text-lg font-bold text-white">{t.name}</h3>
            <p className="mt-1 text-sm text-white/50">{t.description}</p>
            <div className="mt-5 flex items-baseline gap-1">
              <span className="text-4xl font-extrabold tracking-tight text-white">{formatMoney(t.price, t.currency)}</span>
              <span className="text-sm text-white/45">/ {t.billingDays} days</span>
            </div>
            <ul className="mt-5 flex-1 space-y-2.5">
              {t.benefits.map((b) => (
                <li key={b} className="flex items-start gap-2.5 text-sm text-white/75">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-violet-500/20">
                    <Check className="h-3 w-3 text-violet-300" />
                  </span>
                  {b}
                </li>
              ))}
            </ul>
            <button
              onClick={() => openCheckout(creatorId, t.id)}
              disabled={isCurrent}
              className={`mt-6 w-full rounded-xl py-3 text-sm font-semibold transition active:scale-[0.98] ${
                isCurrent
                  ? 'cursor-default border border-emerald-400/30 bg-emerald-500/10 text-emerald-300'
                  : t.highlight
                  ? 'bg-violet-600 text-white hover:bg-violet-500'
                  : 'bg-white/[0.07] text-white hover:bg-white/[0.12]'
              }`}
            >
              {isCurrent ? 'Your current plan' : active ? `Switch to ${t.name}` : `Subscribe — ${formatMoney(t.price)}`}
            </button>
          </div>
        );
      })}
    </div>
  );
}
