import { useState } from 'react';
import { ArrowLeft, BadgeCheck, CalendarClock, Crown, MapPin, Share2, UserCheck, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { usePlatform } from '@/context/PlatformContext';
import { getCreator, getTier, getTiersForCreator } from '@/data/platform';
import { formatCompact, formatDate, formatMoney } from '@/lib/format';
import PostFeed from '@/components/platform/PostFeed';
import TierCards from '@/components/platform/TierCards';

export default function CreatorProfileView({ id }: { id: string }) {
  const p = usePlatform();
  const c = getCreator(id);
  const [tab, setTab] = useState<'posts' | 'tiers' | 'about'>('posts');
  if (!c) return null;

  const following = p.isFollowing(c.id);
  const sub = p.activeSubFor(c.id);
  const tier = sub ? getTier(sub.tierId) : undefined;
  const posts = p.posts.filter((x) => x.creatorId === c.id);
  const published = posts.filter((x) => x.status === 'PUBLISHED');
  const from = getTiersForCreator(c.id)[0];

  const share = async () => {
    const url = `${window.location.origin}/@${c.username}`;
    try { await navigator.clipboard.writeText(url); toast.success('Profile link copied'); } catch { toast(url); }
  };

  return (
    <div>
      <button onClick={() => p.navigate({ name: 'home' })} className="mb-4 flex items-center gap-1.5 text-sm text-white/50 hover:text-white">
        <ArrowLeft className="h-4 w-4" /> Back
      </button>
      <div className="relative h-48 overflow-hidden rounded-[28px] sm:h-72">
        <img src={c.cover} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#121212] via-[#121212]/30 to-transparent" />
      </div>

      <div className="relative -mt-16 px-2 sm:-mt-20 sm:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
          <img src={c.avatar} alt={c.displayName} className="h-28 w-28 rounded-3xl border-[5px] border-[#121212] object-cover shadow-2xl sm:h-36 sm:w-36" />
          <div className="flex-1 pb-2">
            <h1 className="flex items-center gap-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {c.displayName} {c.verified && <BadgeCheck className="h-7 w-7 text-violet-400" />}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/50">
              <span>@{c.username}</span>
              <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {c.location}</span>
              <span className="rounded-full bg-white/5 px-2 py-0.5 text-xs">{c.category}</span>
            </div>
          </div>
          <div className="flex gap-2 pb-2">
            <button onClick={share} className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 text-white/70 hover:bg-white/5" aria-label="Share">
              <Share2 className="h-4 w-4" />
            </button>
            <button
              onClick={() => p.toggleFollow(c.id)}
              className={`flex h-11 items-center gap-2 rounded-xl border px-5 text-sm font-semibold transition ${following ? 'border-violet-500/40 bg-violet-500/10 text-violet-200' : 'border-white/15 text-white hover:bg-white/5'}`}
            >
              {following ? <UserCheck className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
              {following ? 'Following' : 'Follow'}
            </button>
            {!sub && (
              <button onClick={() => p.openCheckout(c.id)} className="flex h-11 items-center gap-2 rounded-xl bg-violet-600 px-5 text-sm font-semibold text-white shadow-lg shadow-violet-900/40 hover:bg-violet-500">
                <Crown className="h-4 w-4" /> Subscribe · {formatMoney(from.price)}
              </button>
            )}
          </div>
        </div>

        <p className="mt-5 max-w-3xl leading-relaxed text-white/70">{c.bio}</p>
        <div className="mt-4 flex gap-6 text-sm text-white/50">
          <span><b className="text-lg text-white">{formatCompact(c.followers + (following ? 1 : 0))}</b> followers</span>
          <span><b className="text-lg text-white">{formatCompact(c.subscribers + (sub ? 1 : 0))}</b> subscribers</span>
          <span><b className="text-lg text-white">{published.length}</b> posts</span>
        </div>

        {sub && tier && (
          <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-500/[0.07] p-4 sm:flex-row sm:items-center">
            <Crown className="h-6 w-6 text-emerald-300" />
            <div className="flex-1 text-sm">
              <div className="font-semibold text-white">You're a {tier.name} member</div>
              <div className="flex items-center gap-1 text-white/55">
                <CalendarClock className="h-3.5 w-3.5" />
                {sub.autoRenew ? `Renews ${formatDate(sub.expiresAt)} at ${formatMoney(sub.priceAtPurchase)}` : `Access ends ${formatDate(sub.expiresAt)}`}
              </div>
            </div>
            <button onClick={() => setTab('tiers')} className="text-sm font-semibold text-emerald-300 hover:underline">Change plan</button>
          </div>
        )}

        <div className="mt-8 flex gap-1 border-b border-white/[0.08]">
          {(['posts', 'tiers', 'about'] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`relative px-4 py-3 text-sm font-semibold capitalize transition ${tab === t ? 'text-white' : 'text-white/45 hover:text-white/80'}`}>
              {t === 'tiers' ? 'Membership' : t}
              {tab === t && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-violet-500" />}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {tab === 'posts' && <PostFeed key={c.id} posts={posts} title={`Posts by ${c.displayName}`} showSearch={false} />}
          {tab === 'tiers' && (
            <div>
              <h2 className="mb-6 text-2xl font-bold text-white">Choose your membership</h2>
              <TierCards creatorId={c.id} />
            </div>
          )}
          {tab === 'about' && (
            <div className="grid gap-4 md:grid-cols-3">
              {[
                ['Category', c.category], ['Based in', c.location], ['Content mix', `${published.filter((x) => x.type === 'IMAGE').length} images · ${published.filter((x) => x.type === 'VIDEO').length} videos · ${published.filter((x) => x.type === 'TEXT').length} text`],
              ].map(([k, v]) => (
                <div key={k} className="rounded-2xl border border-white/[0.06] bg-[#1A1A1D] p-5">
                  <div className="text-xs uppercase tracking-wider text-white/40">{k}</div>
                  <div className="mt-2 font-semibold text-white">{v}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
