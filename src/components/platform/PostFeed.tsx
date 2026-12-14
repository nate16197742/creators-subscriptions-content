import { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, Image as ImageIcon, Video, Type, LayoutGrid } from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';
import { getCreator, type Post, type PostType, type PostVisibility } from '@/data/platform';
import PostCard from './PostCard';

type VisFilter = 'ALL' | PostVisibility | 'UNLOCKED';
const VIS_FILTERS: { id: VisFilter; label: string }[] = [
  { id: 'ALL', label: 'All' },
  { id: 'PUBLIC', label: 'Free' },
  { id: 'FOLLOWERS', label: 'Followers' },
  { id: 'SUBSCRIBERS', label: 'Subscribers' },
  { id: 'PAY_PER_VIEW', label: 'Pay-per-view' },
  { id: 'UNLOCKED', label: 'Unlocked for me' },
];
const TYPE_FILTERS: { id: 'ALL' | PostType; icon: React.ElementType; label: string }[] = [
  { id: 'ALL', icon: LayoutGrid, label: 'All types' },
  { id: 'IMAGE', icon: ImageIcon, label: 'Images' },
  { id: 'VIDEO', icon: Video, label: 'Videos' },
  { id: 'TEXT', icon: Type, label: 'Text' },
];

interface Props {
  posts: Post[];
  title?: string;
  subtitle?: string;
  showSearch?: boolean;
}

export default function PostFeed({ posts, title = 'Latest posts', subtitle, showSearch = true }: Props) {
  const { access } = usePlatform();
  const [vis, setVis] = useState<VisFilter>('ALL');
  const [type, setType] = useState<'ALL' | PostType>('ALL');
  const [sort, setSort] = useState<'latest' | 'popular' | 'views'>('latest');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 700);
    return () => clearTimeout(t);
  }, []);

  const visible = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = posts.filter((p) => {
      if (p.status !== 'PUBLISHED') return false;
      if (vis === 'UNLOCKED' ? !access(p).granted : vis !== 'ALL' && p.visibility !== vis) return false;
      if (type !== 'ALL' && p.type !== type) return false;
      if (term) {
        const c = getCreator(p.creatorId);
        if (!`${p.content} ${c.displayName} ${c.username} ${c.category}`.toLowerCase().includes(term)) return false;
      }
      return true;
    });
    if (sort === 'popular') return [...list].sort((a, b) => b.likes - a.likes);
    if (sort === 'views') return [...list].sort((a, b) => b.views - a.views);
    return list;
  }, [posts, vis, type, sort, q, access]);

  return (
    <section>
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white">{title}</h2>
          {subtitle && <p className="mt-1 text-sm text-white/50">{subtitle}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {showSearch && (
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search posts or creators"
                className="h-10 w-56 rounded-xl border border-white/10 bg-white/[0.04] pl-9 pr-3 text-sm text-white placeholder:text-white/35 focus:border-violet-500/60 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
              />
            </div>
          )}
          <div className="flex rounded-xl border border-white/10 bg-white/[0.04] p-1">
            {TYPE_FILTERS.map((t) => (
              <button
                key={t.id}
                onClick={() => setType(t.id)}
                title={t.label}
                className={`rounded-lg p-1.5 transition ${type === t.id ? 'bg-violet-600 text-white' : 'text-white/50 hover:text-white'}`}
              >
                <t.icon className="h-4 w-4" />
              </button>
            ))}
          </div>
          <div className="relative">
            <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              className="h-10 appearance-none rounded-xl border border-white/10 bg-[#1A1A1D] pl-9 pr-8 text-sm text-white focus:outline-none"
            >
              <option value="latest">Latest</option>
              <option value="popular">Most liked</option>
              <option value="views">Most viewed</option>
            </select>
          </div>
        </div>
      </div>

      <div className="scrollbar-none -mx-1 mb-6 flex gap-2 overflow-x-auto px-1">
        {VIS_FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setVis(f.id)}
            className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-sm font-medium transition ${
              vis === f.id ? 'border-violet-500 bg-violet-600/20 text-white' : 'border-white/10 text-white/60 hover:border-white/25 hover:text-white'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="columns-1 gap-5 sm:columns-2 2xl:columns-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="mb-5 break-inside-avoid overflow-hidden rounded-2xl border border-white/5 bg-[#1A1A1D] p-4">
              <div className="flex items-center gap-3">
                <div className="skeleton h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-2"><div className="skeleton h-3 w-1/2 rounded" /><div className="skeleton h-3 w-1/3 rounded" /></div>
              </div>
              <div className={`skeleton mt-4 rounded-xl ${i % 2 ? 'h-40' : 'h-72'}`} />
            </div>
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 py-20 text-center text-white/50">
          No posts match these filters.
          <button onClick={() => { setVis('ALL'); setType('ALL'); setQ(''); }} className="ml-2 font-medium text-violet-400 hover:underline">Clear filters</button>
        </div>
      ) : (
        <div className="columns-1 gap-5 sm:columns-2 2xl:columns-3">
          {visible.map((post) => <PostCard key={post.id} post={post} />)}
        </div>
      )}
    </section>
  );
}
