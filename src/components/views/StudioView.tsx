import { Crown, ExternalLink, Info, LogIn, Wallet } from 'lucide-react';
import { toast } from 'sonner';
import { usePlatform } from '@/context/PlatformContext';
import { useAuth } from '@/context/AuthContext';
import { EARNINGS_SERIES, STUDIO_CREATOR_ID, getCreator, getTiersForCreator } from '@/data/platform';
import { formatMoney } from '@/lib/format';
import StudioCharts from '@/components/studio/StudioCharts';
import PostComposer from '@/components/studio/PostComposer';
import PostsTable from '@/components/studio/PostsTable';

// Share of subscribers on each tier (demo distribution)
const TIER_SHARE = [0.58, 0.33, 0.09];

function Gate({ icon: Icon, title, body, cta, onClick }: { icon: React.ElementType; title: string; body: string; cta: string; onClick: () => void }) {
  return (
    <div className="mx-auto mt-10 max-w-md rounded-3xl border border-white/[0.08] bg-[#1A1A1D] p-8 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-600/15"><Icon className="h-7 w-7 text-violet-300" /></span>
      <h1 className="mt-5 text-2xl font-bold text-white">{title}</h1>
      <p className="mt-2 text-sm text-white/55">{body}</p>
      <button onClick={onClick} className="mt-6 w-full rounded-xl bg-violet-600 py-3 text-sm font-semibold text-white hover:bg-violet-500">{cta}</button>
    </div>
  );
}

export default function StudioView() {
  const p = usePlatform();
  const { profile, toggleCreator } = useAuth();

  if (!p.isAuthed) {
    return <Gate icon={LogIn} title="Sign in to open Creator Studio" body="Create an account or sign in, then flip on Creator mode to start publishing and earning." cta="Sign in / Sign up" onClick={p.openAuth} />;
  }
  if (profile && !profile.is_creator) {
    return <Gate icon={Crown} title="Become a creator" body="Turn on Creator mode to unlock your own Studio with analytics, subscription tiers, pay-per-view posts and payouts." cta="Enable Creator mode" onClick={() => { toggleCreator().then(() => toast.success('Creator mode on — welcome to your Studio!')); }} />;
  }

  const creator = getCreator(p.studioCreatorId);
  const tiers = getTiersForCreator(p.studioCreatorId);
  const last = EARNINGS_SERIES[EARNINGS_SERIES.length - 1];
  const balance = (last.subscriptions + last.ppv) * 0.9 * 0.42;
  const isDemo = p.studioCreatorId === STUDIO_CREATOR_ID;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <img src={creator.avatar} alt="" className="h-14 w-14 rounded-2xl object-cover ring-2 ring-violet-500/50" />
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white">Creator Studio</h1>
            <p className="text-sm text-white/50">Welcome back, {creator.displayName.split(' ')[0]} — here's how your membership is performing.</p>
          </div>
        </div>
        <button onClick={() => p.navigate({ name: 'creator', id: creator.id })} className="flex items-center gap-2 self-start rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/5">
          View public profile <ExternalLink className="h-4 w-4" />
        </button>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-violet-500/20 bg-violet-500/[0.06] px-4 py-3 text-xs text-violet-200/80">
        <Info className="mt-0.5 h-4 w-4 shrink-0" /> {isDemo ? 'Illustrative demo analytics. Posts you publish appear instantly on your profile and the home feed.' : `Live studio for @${creator.username}. Analytics shown are illustrative; your published posts are real.`}
      </div>


      <StudioCharts />

      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-5">
          <h2 className="text-xl font-bold text-white">Create a post</h2>
          <PostComposer />
        </div>
        <div className="space-y-5">
          <h2 className="text-xl font-bold text-white">Payouts & tiers</h2>
          <div className="rounded-2xl border border-white/[0.06] bg-gradient-to-br from-violet-600/25 to-[#1A1A1D] p-5">
            <div className="flex items-center gap-2 text-sm text-white/60"><Wallet className="h-4 w-4" /> Available balance</div>
            <div className="mt-2 text-3xl font-extrabold text-white">{formatMoney(balance)}</div>
            <div className="mt-1 text-xs text-white/45">Next automatic payout: Dec 15, 2026</div>
            <button onClick={() => toast.success('Payout requested', { description: 'Funds arrive in 1–2 business days.' })} className="mt-4 w-full rounded-xl bg-white py-2.5 text-sm font-semibold text-[#121212] hover:bg-white/90">
              Withdraw now
            </button>
          </div>
          <div className="rounded-2xl border border-white/[0.06] bg-[#1A1A1D] p-5">
            <h3 className="font-semibold text-white">Tier breakdown</h3>
            <div className="mt-4 space-y-4">
              {tiers.map((t, i) => {
                const count = Math.round(last.subscribers * TIER_SHARE[i]);
                return (
                  <div key={t.id}>
                    <div className="flex justify-between text-sm">
                      <span className="text-white">{t.name} <span className="text-white/40">· {formatMoney(t.price)}</span></span>
                      <span className="text-white/60">{count.toLocaleString()} subs</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/5">
                      <div className="h-full rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500" style={{ width: `${TIER_SHARE[i] * 100}%` }} />
                    </div>
                    <div className="mt-1 text-xs text-white/40">{formatMoney(count * t.price)} / month</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <PostsTable />
    </div>
  );
}
