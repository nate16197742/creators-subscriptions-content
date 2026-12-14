import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, CheckCircle2, Minus, BadgeCheck } from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';
import { getCreator, getTiersForCreator } from '@/data/platform';
import { formatDate, formatMoney } from '@/lib/format';
import Modal from './Modal';
import PaymentForm from './PaymentForm';

export default function CheckoutModal() {
  const p = usePlatform();
  const creatorId = p.checkoutCreatorId;
  const [step, setStep] = useState<'compare' | 'pay' | 'done'>('compare');
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    if (creatorId) {
      const tiers = getTiersForCreator(creatorId);
      setSelected(p.checkoutTierId || tiers.find((t) => t.highlight)?.id || tiers[0]?.id || null);
      setStep(p.checkoutTierId ? 'pay' : 'compare');
    }
  }, [creatorId, p.checkoutTierId]);

  const tiers = creatorId ? getTiersForCreator(creatorId) : [];
  // Cumulative feature matrix: each tier includes all features of lower tiers.
  const matrix = useMemo(() => {
    const features: string[] = [];
    const owned: Record<string, Set<string>> = {};
    let acc: string[] = [];
    tiers.forEach((t) => {
      const own = t.benefits.filter((b) => !b.startsWith('Everything in'));
      own.forEach((b) => !features.includes(b) && features.push(b));
      acc = [...acc, ...own];
      owned[t.id] = new Set(acc);
    });
    return { features, owned };
  }, [tiers]);

  if (!creatorId) return null;
  const creator = getCreator(creatorId);
  const tier = tiers.find((t) => t.id === selected);
  const current = p.activeSubFor(creatorId);

  return (
    <Modal open={!!creatorId} onClose={p.closeCheckout} maxWidth={step === 'compare' ? 'max-w-3xl' : 'max-w-md'}>
      <div className="relative h-24 overflow-hidden">
        <img src={creator.cover} alt="" className="h-full w-full object-cover opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#161618] to-transparent" />
      </div>
      <div className="-mt-10 px-6 pb-6 sm:px-8">
        <div className="flex items-end gap-3">
          <img src={creator.avatar} alt="" className="h-16 w-16 rounded-2xl border-4 border-[#161618] object-cover" />
          <div className="pb-1">
            <div className="flex items-center gap-1 font-bold text-white">{creator.displayName}{creator.verified && <BadgeCheck className="h-4 w-4 text-violet-400" />}</div>
            <div className="text-xs text-white/45">{step === 'compare' ? 'Compare membership tiers' : step === 'pay' ? 'Complete your subscription' : 'Welcome aboard'}</div>
          </div>
        </div>

        {step === 'compare' && (
          <div className="mt-6">
            <div className="overflow-x-auto rounded-2xl border border-white/[0.08]">
              <table className="w-full min-w-[520px] text-sm">
                <thead>
                  <tr className="border-b border-white/[0.08] bg-white/[0.02]">
                    <th className="p-4 text-left font-medium text-white/45">Benefits</th>
                    {tiers.map((t) => (
                      <th key={t.id} className="p-3">
                        <button
                          onClick={() => setSelected(t.id)}
                          className={`w-full rounded-xl border p-3 text-center transition ${selected === t.id ? 'border-violet-500 bg-violet-600/20' : 'border-white/10 hover:border-white/25'}`}
                        >
                          <div className="font-semibold text-white">{t.name}</div>
                          <div className="mt-0.5 text-lg font-extrabold text-white">{formatMoney(t.price)}</div>
                          <div className="text-[11px] font-normal text-white/40">per {t.billingDays} days</div>
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {matrix.features.map((f) => (
                    <tr key={f} className="border-b border-white/[0.04] last:border-0">
                      <td className="p-4 text-white/70">{f}</td>
                      {tiers.map((t) => (
                        <td key={t.id} className={`p-4 text-center ${selected === t.id ? 'bg-violet-600/[0.06]' : ''}`}>
                          {matrix.owned[t.id].has(f) ? <Check className="mx-auto h-4 w-4 text-violet-400" /> : <Minus className="mx-auto h-4 w-4 text-white/15" />}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button
              disabled={!tier || current?.tierId === tier?.id}
              onClick={() => setStep('pay')}
              className="mt-5 h-12 w-full rounded-xl bg-violet-600 font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {current?.tierId === tier?.id ? 'This is your current plan' : `Continue with ${tier?.name} — ${tier ? formatMoney(tier.price) : ''}`}
            </button>
          </div>
        )}

        {step === 'pay' && tier && (
          <div className="mt-6 space-y-5">
            <button onClick={() => setStep('compare')} className="flex items-center gap-1 text-xs text-white/50 hover:text-white">
              <ArrowLeft className="h-3.5 w-3.5" /> Compare tiers
            </button>
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4 text-sm">
              <div className="flex justify-between text-white"><span className="font-semibold">{tier.name}</span><span className="font-semibold">{formatMoney(tier.price)}</span></div>
              <div className="mt-1 flex justify-between text-white/45"><span>Billed every {tier.billingDays} days</span><span>Auto-renews</span></div>
              {current && <div className="mt-2 rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-300">Your current plan will be replaced immediately.</div>}
              <div className="mt-3 flex justify-between border-t border-white/[0.06] pt-3 font-semibold text-white"><span>Due today</span><span>{formatMoney(tier.price)}</span></div>
            </div>
            <PaymentForm
              buttonLabel={`Pay ${formatMoney(tier.price)} & subscribe`}
              source="checkout"
              tags={['subscriber', `creator-${creator.username}`, `tier-${tier.name.toLowerCase().replace(/\s/g, '-')}`]}
              onPay={async () => { await p.subscribe(tier.id); setStep('done'); }}
            />
          </div>
        )}

        {step === 'done' && tier && (
          <div className="mt-8 text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-400" />
            <h3 className="mt-4 text-xl font-bold text-white">You're subscribed!</h3>
            <p className="mt-2 text-sm text-white/55">
              {tier.name} access to {creator.displayName} is active. Next renewal on {formatDate(new Date(Date.now() + tier.billingDays * 86400000).toISOString())}.
            </p>
            <button
              onClick={() => { p.closeCheckout(); p.navigate({ name: 'creator', id: creator.id }); }}
              className="mt-6 h-11 w-full rounded-xl bg-violet-600 font-semibold text-white hover:bg-violet-500"
            >
              View exclusive posts
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}
