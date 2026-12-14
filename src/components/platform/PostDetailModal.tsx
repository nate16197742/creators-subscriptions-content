import { useEffect, useState } from 'react';
import { BadgeCheck, Heart, Pause, Play, Send, ShieldCheck } from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';
import { getCreator } from '@/data/platform';
import { formatCompact, formatDuration, timeAgo } from '@/lib/format';
import Modal from './Modal';
import VisibilityBadge from './VisibilityBadge';

const SEED_COMMENTS = [
  { name: 'Maya K.', text: 'This is incredible, the colors are unreal.' },
  { name: 'Devon P.', text: 'Worth every cent of the subscription. Thank you!' },
  { name: 'Lena S.', text: 'Saving this for inspiration.' },
];

export default function PostDetailModal() {
  const p = usePlatform();
  const post = p.posts.find((x) => x.id === p.detailPostId);
  const [comments, setComments] = useState(SEED_COMMENTS);
  const [text, setText] = useState('');
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => { setPlaying(false); setProgress(0); setComments(SEED_COMMENTS); }, [p.detailPostId]);
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setProgress((v) => (v >= 100 ? (setPlaying(false), 100) : v + 0.5)), 100);
    return () => clearInterval(t);
  }, [playing]);

  if (!post) return null;
  const res = p.access(post);
  const creator = getCreator(post.creatorId);
  const media = post.media[0];
  const liked = p.liked.includes(post.id);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    if (!p.requireAuth()) return;
    setComments((c) => [{ name: p.viewer.displayName, text: text.trim() }, ...c]);
    setText('');
  };


  return (
    <Modal open={!!post} onClose={p.closePost} maxWidth="max-w-4xl">
      <div className="grid md:grid-cols-[1.3fr_1fr]">
        <div className="relative flex min-h-[260px] items-center justify-center bg-black">
          {media ? (
            <>
              <img src={media.url} alt="" className="max-h-[78vh] w-full object-contain" />
              {media.type === 'VIDEO' && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-4">
                  <div className="flex items-center gap-3">
                    <button onClick={() => setPlaying(!playing)} className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-600 hover:bg-violet-500">
                      {playing ? <Pause className="h-4 w-4 fill-white text-white" /> : <Play className="ml-0.5 h-4 w-4 fill-white text-white" />}
                    </button>
                    <div className="h-1.5 flex-1 cursor-pointer overflow-hidden rounded-full bg-white/20" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setProgress(((e.clientX - r.left) / r.width) * 100); }}>
                      <div className="h-full bg-violet-500" style={{ width: `${progress}%` }} />
                    </div>
                    <span className="font-mono text-xs text-white/70">
                      {formatDuration(Math.floor(((media.durationSeconds || 0) * progress) / 100))} / {formatDuration(media.durationSeconds || 0)}
                    </span>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="p-10 text-xl font-medium leading-relaxed text-white/90">{post.content}</div>
          )}
        </div>
        <div className="flex max-h-[80vh] flex-col">
          <div className="border-b border-white/[0.06] p-5 pr-14">
            <button onClick={() => { p.closePost(); p.navigate({ name: 'creator', id: creator.id }); }} className="flex items-center gap-3 text-left">
              <img src={creator.avatar} alt="" className="h-10 w-10 rounded-full object-cover" />
              <div>
                <div className="flex items-center gap-1 text-sm font-semibold text-white">{creator.displayName}{creator.verified && <BadgeCheck className="h-4 w-4 text-violet-400" />}</div>
                <div className="text-xs text-white/45">{timeAgo(post.publishedAt)}</div>
              </div>
            </button>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <VisibilityBadge visibility={post.visibility} price={post.price} />
              {res.grantType && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2 py-0.5 text-[11px] text-white/50">
                  <ShieldCheck className="h-3 w-3" /> Access: {res.grantType.toLowerCase()}
                </span>
              )}
            </div>
            {media && <p className="mt-3 text-sm leading-relaxed text-white/80">{post.content}</p>}
          </div>
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {comments.map((c, i) => (
              <div key={i} className="flex gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-600/30 text-xs font-bold text-violet-200">{c.name[0]}</div>
                <div><div className="text-xs font-semibold text-white">{c.name}</div><p className="text-sm text-white/70">{c.text}</p></div>
              </div>
            ))}
          </div>
          <div className="border-t border-white/[0.06] p-4">
            <button onClick={() => p.toggleLike(post.id)} className={`mb-3 flex items-center gap-2 text-sm ${liked ? 'text-rose-400' : 'text-white/60 hover:text-white'}`}>
              <Heart className={`h-5 w-5 ${liked ? 'fill-rose-400' : ''}`} /> {formatCompact(post.likes + (liked ? 1 : 0))} likes
            </button>
            <form onSubmit={submit} className="flex gap-2">
              <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a comment…" className="h-10 flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm text-white placeholder:text-white/30 focus:border-violet-500/60 focus:outline-none" />
              <button type="submit" className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white hover:bg-violet-500" aria-label="Send"><Send className="h-4 w-4" /></button>
            </form>
          </div>
        </div>
      </div>
    </Modal>
  );
}
