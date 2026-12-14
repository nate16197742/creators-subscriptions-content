import { BadgeCheck, Crown, UserCheck, UserPlus } from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';
import { getTiersForCreator, type Creator } from '@/data/platform';
import { formatCompact, formatMoney } from '@/lib/format';

export default function CreatorCard({ creator }: { creator: Creator }) {
  const p = usePlatform();
  const following = p.isFollowing(creator.id);
  const sub = p.activeSubFor(creator.id);
  const from = getTiersForCreator(creator.id)[0];

  return (
    <div
      onClick={() => p.navigate({ name: 'creator', id: creator.id })}
      className="group cursor-pointer overflow-hidden rounded-2xl border border-white/[0.06] bg-[#1A1A1D] transition-all duration-300 hover:-translate-y-1 hover:border-violet-500/30 hover:shadow-[0_20px_50px_-15px_rgba(124,58,237,0.35)]"
    >
      <div className="relative h-28 overflow-hidden">
        <img src={creator.cover} alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1D] to-transparent" />
        <span className="absolute right-3 top-3 rounded-full bg-black/50 px-2.5 py-0.5 text-[11px] font-medium text-white/85 backdrop-blur">{creator.category}</span>
      </div>
      <div className="-mt-9 px-5 pb-5">
        <img src={creator.avatar} alt={creator.displayName} className="relative h-16 w-16 rounded-2xl border-4 border-[#1A1A1D] object-cover" />
        <div className="mt-2 flex items-center gap-1 font-bold text-white">
          {creator.displayName}
          {creator.verified && <BadgeCheck className="h-4 w-4 text-violet-400" />}
        </div>
        <div className="text-xs text-white/45">@{creator.username}</div>
        <p className="mt-2 line-clamp-2 text-sm text-white/60">{creator.bio}</p>
        <div className="mt-3 flex gap-4 text-xs text-white/50">
          <span><b className="text-white">{formatCompact(creator.followers)}</b> followers</span>
          <span><b className="text-white">{formatCompact(creator.subscribers)}</b> subs</span>
        </div>
        <div className="mt-4 flex gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); sub ? p.navigate({ name: 'creator', id: creator.id }) : p.openCheckout(creator.id); }}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-semibold transition ${sub ? 'bg-emerald-500/15 text-emerald-300' : 'bg-violet-600 text-white hover:bg-violet-500'}`}
          >
            <Crown className="h-4 w-4" /> {sub ? 'Subscribed' : `${formatMoney(from.price)}/mo`}
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); p.toggleFollow(creator.id); }}
            aria-label={following ? 'Unfollow' : 'Follow'}
            className={`flex items-center justify-center rounded-xl border px-3 transition ${following ? 'border-violet-500/40 bg-violet-500/10 text-violet-300' : 'border-white/10 text-white/70 hover:bg-white/5'}`}
          >
            {following ? <UserCheck className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
