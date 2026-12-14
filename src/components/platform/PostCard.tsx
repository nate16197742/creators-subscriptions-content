import { Heart, MessageCircle, Bookmark, Eye, Lock, Play, BadgeCheck, Crown, UserPlus, Coins, FileText } from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';
import { getCreator, getTiersForCreator, type Post } from '@/data/platform';
import { formatCompact, formatDuration, formatMoney, timeAgo } from '@/lib/format';
import SmartImage from './SmartImage';
import VisibilityBadge from './VisibilityBadge';

export default function PostCard({ post }: { post: Post }) {
  const p = usePlatform();
  const creator = getCreator(post.creatorId);
  const res = p.access(post);
  const locked = !res.granted;
  const media = post.media[0];
  const liked = p.liked.includes(post.id);
  const saved = p.saved.includes(post.id);
  const minTier = getTiersForCreator(post.creatorId)[0];

  const unlock = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    p.logAccess(post, 'VIEW_POST');
    if (res.reasonCode === 'NOT_FOLLOWING') p.toggleFollow(post.creatorId);
    else if (res.reasonCode === 'NO_ACTIVE_SUBSCRIPTION') p.openCheckout(post.creatorId);
    else if (res.reasonCode === 'NOT_PURCHASED') p.openPPV(post.id);
  };

  const open = () => {
    if (locked) return unlock();
    p.logAccess(post, 'VIEW_POST');
    p.openPost(post.id);
  };

  const cta =
    res.reasonCode === 'NOT_FOLLOWING'
      ? { icon: UserPlus, label: 'Follow to unlock', sub: 'Free for followers' }
      : res.reasonCode === 'NO_ACTIVE_SUBSCRIPTION'
      ? { icon: Crown, label: 'Subscribe to unlock', sub: minTier ? `From ${formatMoney(minTier.price)}/mo` : '' }
      : { icon: Coins, label: `Unlock for ${formatMoney(post.price || 0)}`, sub: 'One-time purchase' };

  return (
    <article
      onClick={open}
      className="group mb-5 break-inside-avoid cursor-pointer overflow-hidden rounded-2xl border border-white/[0.06] bg-[#1A1A1D] transition-all duration-300 hover:-translate-y-1 hover:scale-[1.01] hover:border-violet-500/30 hover:shadow-[0_20px_50px_-15px_rgba(124,58,237,0.35)]"
    >
      <header className="flex items-center gap-3 p-4">
        <button
          onClick={(e) => { e.stopPropagation(); p.navigate({ name: 'creator', id: creator.id }); }}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <img src={creator.avatar} alt={creator.displayName} className="h-10 w-10 rounded-full object-cover ring-2 ring-violet-500/40" />
          <div className="min-w-0">
            <div className="flex items-center gap-1 text-sm font-semibold text-white">
              <span className="truncate hover:underline">{creator.displayName}</span>
              {creator.verified && <BadgeCheck className="h-4 w-4 shrink-0 text-violet-400" />}
            </div>
            <div className="text-xs text-white/45">@{creator.username} · {timeAgo(post.publishedAt)}</div>
          </div>
        </button>
        <VisibilityBadge visibility={post.visibility} price={post.price} />
      </header>

      {post.content && (
        <p className={`px-4 pb-4 text-[15px] leading-relaxed text-white/80 ${locked && post.type === 'TEXT' ? 'select-none blur-[5px]' : ''} ${locked && post.type !== 'TEXT' ? 'line-clamp-2' : ''}`}>
          {post.content}
        </p>
      )}

      {media && (
        <div className="relative aspect-[4/5] overflow-hidden bg-black">
          <SmartImage
            src={media.url}
            alt={post.content.slice(0, 60)}
            className="h-full w-full"
            imgClassName={`transition-transform duration-700 group-hover:scale-105 ${locked ? 'scale-110 blur-2xl brightness-75' : ''}`}
          />
          {media.type === 'VIDEO' && !locked && (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-black/50 backdrop-blur transition group-hover:scale-110 group-hover:bg-violet-600">
                <Play className="ml-1 h-7 w-7 fill-white text-white" />
              </span>
            </div>
          )}
          {media.type === 'VIDEO' && media.durationSeconds && (
            <span className="absolute bottom-3 right-3 rounded-md bg-black/70 px-2 py-0.5 text-xs font-medium text-white">
              {formatDuration(media.durationSeconds)}
            </span>
          )}
          {locked && <LockOverlay cta={cta} onClick={unlock} />}
        </div>
      )}

      {!media && locked && (
        <div className="relative mx-4 mb-4 flex h-44 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-violet-900/40 via-[#1d1730] to-[#16161a]">
          <FileText className="absolute right-4 top-4 h-5 w-5 text-white/20" />
          <LockOverlay cta={cta} onClick={unlock} />
        </div>
      )}

      <footer className="flex items-center gap-1 border-t border-white/[0.05] px-2 py-2 text-white/55">
        <button
          onClick={(e) => { e.stopPropagation(); p.toggleLike(post.id); }}
          className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm transition hover:bg-white/5 ${liked ? 'text-rose-400' : 'hover:text-white'}`}
          aria-label="Like"
        >
          <Heart className={`h-4 w-4 ${liked ? 'fill-rose-400' : ''}`} />
          {formatCompact(post.likes + (liked ? 1 : 0))}
        </button>
        <button onClick={(e) => { e.stopPropagation(); open(); }} className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm transition hover:bg-white/5 hover:text-white">
          <MessageCircle className="h-4 w-4" />
          {formatCompact(post.comments)}
        </button>
        <span className="flex items-center gap-1.5 px-2.5 py-1.5 text-sm">
          <Eye className="h-4 w-4" />
          {formatCompact(post.views)}
        </span>
        <button
          onClick={(e) => { e.stopPropagation(); p.toggleSave(post.id); }}
          className={`ml-auto rounded-lg p-2 transition hover:bg-white/5 ${saved ? 'text-violet-400' : 'hover:text-white'}`}
          aria-label="Save"
        >
          <Bookmark className={`h-4 w-4 ${saved ? 'fill-violet-400' : ''}`} />
        </button>
      </footer>
    </article>
  );
}

function LockOverlay({ cta, onClick }: { cta: { icon: React.ElementType; label: string; sub: string }; onClick: (e: React.MouseEvent) => void }) {
  const Icon = cta.icon;
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-t from-black/70 via-black/20 to-transparent p-6 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/10 backdrop-blur-md">
        <Lock className="h-5 w-5 text-white" />
      </span>
      <button
        onClick={onClick}
        className="inline-flex items-center gap-2 rounded-full bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-900/50 transition hover:bg-violet-500 active:scale-95"
      >
        <Icon className="h-4 w-4" />
        {cta.label}
      </button>
      {cta.sub && <span className="text-xs text-white/70">{cta.sub}</span>}
    </div>
  );
}
