import { BadgeCheck, Crown, MapPin, UserCheck, UserPlus, Users, Image as ImageIcon, Star } from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';
import { FEATURED_CREATOR_ID, getCreator, getTiersForCreator } from '@/data/platform';
import { formatCompact, formatMoney } from '@/lib/format';

export default function HeroSpotlight() {
  const p = usePlatform();
  const c = getCreator(FEATURED_CREATOR_ID);
  const following = p.isFollowing(c.id);
  const sub = p.activeSubFor(c.id);
  const from = getTiersForCreator(c.id)[0];
  const postCount = p.posts.filter((x) => x.creatorId === c.id && x.status === 'PUBLISHED').length;

  return (
    <section className="relative overflow-hidden rounded-[28px] border border-white/[0.06]">
      <img src={c.cover} alt="" className="absolute inset-0 h-full w-full scale-105 object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#121212] via-[#121212]/85 to-[#121212]/20" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#121212] via-transparent to-transparent" />
      <div className="absolute -left-20 top-10 h-72 w-72 rounded-full bg-violet-600/30 blur-[100px]" />

      <div className="relative grid gap-10 p-6 sm:p-10 lg:grid-cols-[1.2fr_1fr] lg:p-14">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/30 bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-200 backdrop-blur">
            <Star className="h-3.5 w-3.5 fill-violet-300 text-violet-300" /> Creator spotlight
          </span>
          <div className="mt-6 flex items-center gap-5">
            <div className="relative">
              <img src={c.avatar} alt={c.displayName} className="h-24 w-24 rounded-3xl object-cover ring-4 ring-violet-500/50 sm:h-28 sm:w-28" />
              <span className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-violet-600 ring-4 ring-[#121212]">
                <BadgeCheck className="h-4 w-4 text-white" />
              </span>
            </div>
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">{c.displayName}</h1>
              <div className="mt-1 flex items-center gap-3 text-sm text-white/55">
                <span>@{c.username}</span>
                <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{c.location}</span>
              </div>
            </div>
          </div>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">{c.bio}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            {sub ? (
              <button onClick={() => p.navigate({ name: 'creator', id: c.id })} className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500/15 px-6 py-3.5 font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
                <Crown className="h-5 w-5" /> Subscribed — view feed
              </button>
            ) : (
              <button
                onClick={() => p.openCheckout(c.id)}
                className="inline-flex items-center gap-2 rounded-2xl bg-violet-600 px-7 py-3.5 font-semibold text-white shadow-xl shadow-violet-900/50 transition hover:bg-violet-500 active:scale-[0.98]"
              >
                <Crown className="h-5 w-5" /> Subscribe from {formatMoney(from.price)}/mo
              </button>
            )}
            <button
              onClick={() => p.toggleFollow(c.id)}
              className={`inline-flex items-center gap-2 rounded-2xl border px-6 py-3.5 font-semibold backdrop-blur transition ${following ? 'border-white/20 bg-white/10 text-white' : 'border-white/15 text-white hover:bg-white/10'}`}
            >
              {following ? <UserCheck className="h-5 w-5" /> : <UserPlus className="h-5 w-5" />}
              {following ? 'Following' : 'Follow free'}
            </button>
            <button onClick={() => p.navigate({ name: 'creator', id: c.id })} className="px-3 py-3.5 font-semibold text-white/70 hover:text-white">
              View profile
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 self-end">
          {[
            { label: 'Followers', value: formatCompact(c.followers + (following ? 1 : 0)), icon: Users },
            { label: 'Subscribers', value: formatCompact(c.subscribers + (sub ? 1 : 0)), icon: Crown },
            { label: 'Posts', value: String(postCount), icon: ImageIcon },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl border border-white/10 bg-black/30 p-4 backdrop-blur-md">
              <s.icon className="h-5 w-5 text-violet-300" />
              <div className="mt-3 text-2xl font-bold text-white sm:text-3xl">{s.value}</div>
              <div className="text-xs text-white/50">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
