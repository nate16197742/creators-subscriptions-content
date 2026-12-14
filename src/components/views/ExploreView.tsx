import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { CATEGORIES, CREATORS } from '@/data/platform';
import CreatorCard from '@/components/platform/CreatorCard';
import PostFeed from '@/components/platform/PostFeed';
import { usePlatform } from '@/context/PlatformContext';

export default function ExploreView() {
  const p = usePlatform();
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<'followers' | 'subscribers' | 'name'>('followers');

  const creators = useMemo(() => {
    const term = q.trim().toLowerCase();
    return CREATORS.filter((c) => (cat === 'All' || c.category === cat) && (!term || `${c.displayName} ${c.username} ${c.bio}`.toLowerCase().includes(term)))
      .sort((a, b) => (sort === 'name' ? a.displayName.localeCompare(b.displayName) : b[sort] - a[sort]));
  }, [cat, q, sort]);

  const ids = new Set(creators.map((c) => c.id));

  return (
    <div className="space-y-12">
      <section>
        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Explore creators</h1>
        <p className="mt-2 text-white/55">Discover photographers, coaches, artists and more — follow for free, subscribe for everything.</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/40" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by name, username or topic"
              className="h-12 w-full rounded-2xl border border-white/10 bg-white/[0.04] pl-12 pr-4 text-white placeholder:text-white/35 focus:border-violet-500/60 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
            />
          </div>
          <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="h-12 rounded-2xl border border-white/10 bg-[#1A1A1D] px-4 text-sm text-white focus:outline-none">
            <option value="followers">Most followers</option>
            <option value="subscribers">Most subscribers</option>
            <option value="name">Name A–Z</option>
          </select>
        </div>
        <div className="scrollbar-none mt-4 flex gap-2 overflow-x-auto">
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${cat === c ? 'bg-violet-600 text-white' : 'bg-white/[0.05] text-white/60 hover:text-white'}`}>
              {c}
            </button>
          ))}
        </div>
        {creators.length === 0 ? (
          <p className="mt-10 text-center text-white/50">No creators found.</p>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {creators.map((c) => <CreatorCard key={c.id} creator={c} />)}
          </div>
        )}
      </section>
      <PostFeed key={cat + q} posts={p.posts.filter((x) => ids.has(x.creatorId))} title="Posts from these creators" showSearch={false} />
    </div>
  );
}
