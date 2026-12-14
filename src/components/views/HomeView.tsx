import { ArrowRight, Lock, ShieldCheck, Wallet, Zap } from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';
import { CREATORS, FEATURED_CREATOR_ID } from '@/data/platform';
import HeroSpotlight from '@/components/platform/HeroSpotlight';
import CreatorCard from '@/components/platform/CreatorCard';
import PostFeed from '@/components/platform/PostFeed';

const VALUE_PROPS = [
  { icon: Lock, title: 'Flexible paywalls', text: 'Public, follower-only, subscriber-only or pay-per-view — per post.' },
  { icon: Wallet, title: 'Keep 90% of earnings', text: 'Transparent payouts with recurring tiers and one-time unlocks.' },
  { icon: ShieldCheck, title: 'Private media delivery', text: 'Every view is authorized and logged. No public file URLs, ever.' },
  { icon: Zap, title: 'Instant access', text: 'Fans unlock content the moment payment clears — no waiting.' },
];

export default function HomeView() {
  const p = usePlatform();
  const others = CREATORS.filter((c) => c.id !== FEATURED_CREATOR_ID);

  return (
    <div className="space-y-14">
      <HeroSpotlight />

      <section>
        <div className="mb-5 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">Trending creators</h2>
            <p className="mt-1 text-sm text-white/50">Hand-picked from this week's fastest-growing memberships</p>
          </div>
          <button onClick={() => p.navigate({ name: 'explore' })} className="flex items-center gap-1 text-sm font-semibold text-violet-400 hover:text-violet-300">
            See all <ArrowRight className="h-4 w-4" />
          </button>
        </div>
        <div className="scrollbar-none -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 xl:grid-cols-5">
          {others.map((c) => (
            <div key={c.id} className="w-72 shrink-0 snap-start sm:w-auto"><CreatorCard creator={c} /></div>
          ))}
        </div>
      </section>

      <PostFeed posts={p.posts} title="Your feed" subtitle="Fresh posts from creators across Velvet — unlock what you love" />

      <section className="grid gap-4 rounded-[28px] border border-white/[0.06] bg-gradient-to-br from-violet-600/15 via-[#17171a] to-[#121212] p-6 sm:grid-cols-2 sm:p-10 lg:grid-cols-4">
        {VALUE_PROPS.map((v) => (
          <div key={v.title}>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-600/20"><v.icon className="h-5 w-5 text-violet-300" /></span>
            <h3 className="mt-4 font-semibold text-white">{v.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-white/55">{v.text}</p>
          </div>
        ))}
        <div className="sm:col-span-2 lg:col-span-4">
          <button onClick={() => p.navigate({ name: 'studio' })} className="mt-2 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#121212] transition hover:bg-white/90">
            Start creating on Velvet <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
