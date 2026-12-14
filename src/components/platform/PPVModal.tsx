import { useEffect, useState } from 'react';
import { CheckCircle2, Coins, Lock, Play } from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';
import { getCreator } from '@/data/platform';
import { formatDuration, formatMoney } from '@/lib/format';
import Modal from './Modal';
import PaymentForm from './PaymentForm';

export default function PPVModal() {
  const p = usePlatform();
  const post = p.posts.find((x) => x.id === p.ppvPostId);
  const [done, setDone] = useState(false);

  useEffect(() => setDone(false), [p.ppvPostId]);

  if (!post) return null;
  const creator = getCreator(post.creatorId);
  const media = post.media[0];
  const subDiscount = p.activeSubFor(post.creatorId)?.tierId.endsWith('-2');

  return (
    <Modal open={!!post} onClose={p.closePPV} maxWidth="max-w-md">
      {media && (
        <div className="relative h-52 overflow-hidden">
          <img src={media.url} alt="" className={`h-full w-full object-cover transition-all duration-700 ${done ? '' : 'scale-110 blur-2xl brightness-75'}`} />
          <div className="absolute inset-0 flex items-center justify-center">
            {done ? (
              media.type === 'VIDEO' && <span className="flex h-14 w-14 items-center justify-center rounded-full bg-violet-600"><Play className="ml-1 h-6 w-6 fill-white text-white" /></span>
            ) : (
              <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/20 bg-white/10 backdrop-blur"><Lock className="h-6 w-6 text-white" /></span>
            )}
          </div>
          {media.type === 'VIDEO' && media.durationSeconds && (
            <span className="absolute bottom-3 right-3 rounded-md bg-black/70 px-2 py-0.5 text-xs text-white">{formatDuration(media.durationSeconds)} video</span>
          )}
        </div>
      )}
      <div className="p-6 sm:p-7">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
          <Coins className="h-4 w-4" /> Pay-per-view
        </div>
        <p className="mt-2 text-[15px] leading-relaxed text-white/80">{post.content}</p>
        <div className="mt-3 flex items-center gap-2 text-sm text-white/50">
          <img src={creator.avatar} alt="" className="h-6 w-6 rounded-full object-cover" /> by {creator.displayName}
        </div>

        {done ? (
          <div className="mt-6 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
            <h3 className="mt-3 text-lg font-bold text-white">Unlocked forever</h3>
            <p className="mt-1 text-sm text-white/50">Find it any time in My Library → Purchases.</p>
            <button
              onClick={() => { p.closePPV(); p.logAccess(post, 'REQUEST_MEDIA'); p.openPost(post.id); }}
              className="mt-5 h-11 w-full rounded-xl bg-violet-600 font-semibold text-white hover:bg-violet-500"
            >
              View now
            </button>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between rounded-2xl border border-amber-400/20 bg-amber-500/[0.06] p-4">
              <span className="text-sm text-white/70">One-time unlock</span>
              <span className="text-2xl font-extrabold text-white">{formatMoney(post.price || 0)}</span>
            </div>
            {subDiscount && <p className="text-xs text-violet-300">Inner Circle members receive 20% back as credit after purchase.</p>}
            <PaymentForm
              buttonLabel={`Unlock for ${formatMoney(post.price || 0)}`}
              source="checkout"
              tags={['ppv-buyer', `creator-${creator.username}`]}
              onPay={async () => { await p.purchasePost(post.id); setDone(true); }}
            />
          </div>
        )}
      </div>
    </Modal>
  );
}
