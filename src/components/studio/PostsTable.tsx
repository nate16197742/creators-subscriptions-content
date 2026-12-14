import { useState } from 'react';
import { Archive, Eye, FileText, Heart, Image as ImageIcon, Send, Trash2, Video, RotateCcw } from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';
import { type PostStatus } from '@/data/platform';
import { formatCompact, formatMoney, timeAgo } from '@/lib/format';
import VisibilityBadge from '@/components/platform/VisibilityBadge';

const TYPE_ICON = { TEXT: FileText, IMAGE: ImageIcon, VIDEO: Video };
const STATUS_STYLE: Record<PostStatus, string> = {
  PUBLISHED: 'bg-emerald-500/10 text-emerald-300',
  DRAFT: 'bg-white/10 text-white/60',
  ARCHIVED: 'bg-amber-500/10 text-amber-300',
  DELETED: 'bg-rose-500/10 text-rose-300',
};

export default function PostsTable() {
  const p = usePlatform();
  const [filter, setFilter] = useState<'ALL' | PostStatus>('ALL');
  const mine = p.posts.filter((x) => x.creatorId === p.studioCreatorId && x.status !== 'DELETED');
  const rows = filter === 'ALL' ? mine : mine.filter((x) => x.status === filter);

  // Estimated revenue: PPV price * unlock estimate (~8% of views)
  const revenue = (views: number, price?: number) => (price ? price * Math.round(views * 0.08) : 0);

  return (
    <div className="rounded-2xl border border-white/[0.06] bg-[#1A1A1D]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] p-5">
        <div>
          <h3 className="font-semibold text-white">Post performance</h3>
          <p className="text-xs text-white/45">{mine.length} posts · manage status and visibility</p>
        </div>
        <div className="flex rounded-lg bg-white/[0.04] p-1">
          {(['ALL', 'PUBLISHED', 'DRAFT', 'ARCHIVED'] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`rounded-md px-3 py-1 text-xs font-semibold capitalize transition ${filter === f ? 'bg-violet-600 text-white' : 'text-white/50 hover:text-white'}`}>
              {f.toLowerCase()}
            </button>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wider text-white/35">
              <th className="px-5 py-3 font-medium">Post</th>
              <th className="px-3 py-3 font-medium">Visibility</th>
              <th className="px-3 py-3 font-medium">Status</th>
              <th className="px-3 py-3 font-medium">Views</th>
              <th className="px-3 py-3 font-medium">Likes</th>
              <th className="px-3 py-3 font-medium">PPV revenue</th>
              <th className="px-5 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={7} className="px-5 py-10 text-center text-white/40">No posts here yet.</td></tr>}
            {rows.map((post) => {
              const Icon = TYPE_ICON[post.type];
              return (
                <tr key={post.id} className="border-t border-white/[0.04] transition hover:bg-white/[0.02]">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      {post.media[0] ? (
                        <img src={post.media[0].url} alt="" className="h-11 w-11 rounded-lg object-cover" />
                      ) : (
                        <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-violet-600/15"><Icon className="h-4 w-4 text-violet-300" /></span>
                      )}
                      <div className="min-w-0 max-w-xs">
                        <div className="truncate text-white">{post.content || 'Untitled media post'}</div>
                        <div className="text-xs text-white/40">{post.type.toLowerCase()} · {timeAgo(post.publishedAt)}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3"><VisibilityBadge visibility={post.visibility} price={post.price} /></td>
                  <td className="px-3 py-3"><span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${STATUS_STYLE[post.status]}`}>{post.status.toLowerCase()}</span></td>
                  <td className="px-3 py-3 text-white/70"><span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" />{formatCompact(post.views)}</span></td>
                  <td className="px-3 py-3 text-white/70"><span className="flex items-center gap-1"><Heart className="h-3.5 w-3.5" />{formatCompact(post.likes)}</span></td>
                  <td className="px-3 py-3 font-medium text-white">{post.visibility === 'PAY_PER_VIEW' ? formatMoney(revenue(post.views, post.price)) : '—'}</td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1">
                      {post.status !== 'PUBLISHED' && (
                        <button title="Publish" onClick={() => p.updatePost(post.id, { status: 'PUBLISHED', publishedAt: new Date().toISOString() })} className="rounded-lg p-2 text-emerald-300 hover:bg-emerald-500/10">
                          {post.status === 'ARCHIVED' ? <RotateCcw className="h-4 w-4" /> : <Send className="h-4 w-4" />}
                        </button>
                      )}
                      {post.status === 'PUBLISHED' && (
                        <button title="Archive" onClick={() => p.updatePost(post.id, { status: 'ARCHIVED' })} className="rounded-lg p-2 text-amber-300 hover:bg-amber-500/10"><Archive className="h-4 w-4" /></button>
                      )}
                      <button
                        title="Delete"
                        onClick={() => { if (confirm('Delete this post? It will be hidden from all fans.')) p.updatePost(post.id, { status: 'DELETED' }); }}
                        className="rounded-lg p-2 text-rose-300 hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
