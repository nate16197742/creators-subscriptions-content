import { useState } from 'react';
import { Bookmark, CalendarClock, CheckCircle2, Crown, Receipt, ShieldCheck, ShoppingBag, Users, XCircle } from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';
import { CREATORS, getCreator, getTier } from '@/data/platform';
import { formatDate, formatMoney, timeAgo } from '@/lib/format';
import PostCard from '@/components/platform/PostCard';

type Tab = 'subscriptions' | 'purchases' | 'saved' | 'following' | 'billing' | 'access';
const TABS: { id: Tab; label: string }[] = [
  { id: 'subscriptions', label: 'Subscriptions' },
  { id: 'purchases', label: 'Purchases' },
  { id: 'saved', label: 'Saved' },
  { id: 'following', label: 'Following' },
  { id: 'billing', label: 'Billing history' },
  { id: 'access', label: 'Access log' },
];

export default function LibraryView() {
  const p = usePlatform();
  const [tab, setTab] = useState<Tab>('subscriptions');
  const now = Date.now();
  const subs = p.subscriptions.filter((s) => s.subscriberId === p.viewerId);
  const current = subs.filter((s) => (s.status === 'ACTIVE' || s.status === 'CANCELED') && new Date(s.expiresAt).getTime() > now);
  const past = subs.filter((s) => !current.includes(s));
  const purchases = p.purchases.filter((x) => x.buyerId === p.viewerId);
  const purchasedPosts = purchases.map((x) => p.posts.find((post) => post.id === x.postId)).filter(Boolean);
  const savedPosts = p.posts.filter((x) => p.saved.includes(x.id) && x.status === 'PUBLISHED');
  const monthly = current.filter((s) => s.autoRenew).reduce((a, s) => a + s.priceAtPurchase, 0);
  const following = CREATORS.filter((c) => p.isFollowing(c.id));

  const billing = [
    ...subs.map((s) => ({ id: s.id, date: s.startsAt, label: `${getTier(s.tierId)?.name} subscription · ${getCreator(s.creatorId).displayName}`, amount: s.priceAtPurchase, ref: s.providerSubscriptionId })),
    ...purchases.map((x) => ({ id: x.id, date: x.createdAt, label: `Pay-per-view unlock · ${getCreator(p.posts.find((post) => post.id === x.postId)?.creatorId || 'c-luna').displayName}`, amount: x.amount, ref: x.id })),
  ].sort((a, b) => +new Date(b.date) - +new Date(a.date));

  const stats = [
    { label: 'Active subscriptions', value: current.length, icon: Crown },
    { label: 'Monthly spend', value: formatMoney(monthly), icon: Receipt },
    { label: 'Unlocked posts', value: purchases.length, icon: ShoppingBag },
    { label: 'Saved posts', value: savedPosts.length, icon: Bookmark },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">My Library</h1>
        <p className="mt-1 text-white/50">Manage memberships, revisit purchases and track your access.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-white/[0.06] bg-[#1A1A1D] p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600/15"><s.icon className="h-5 w-5 text-violet-300" /></span>
            <div className="mt-4 text-2xl font-bold text-white">{s.value}</div>
            <div className="text-sm text-white/45">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="scrollbar-none flex gap-1 overflow-x-auto border-b border-white/[0.08]">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`relative whitespace-nowrap px-4 py-3 text-sm font-semibold transition ${tab === t.id ? 'text-white' : 'text-white/45 hover:text-white/80'}`}>
            {t.label}
            {tab === t.id && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-violet-500" />}
          </button>
        ))}
      </div>

      {tab === 'subscriptions' && (
        <div className="space-y-6">
          {current.length === 0 && <Empty text="You don't have any active subscriptions yet." cta="Explore creators" onClick={() => p.navigate({ name: 'explore' })} />}
          <div className="grid gap-4 lg:grid-cols-2">
            {current.map((s) => {
              const c = getCreator(s.creatorId);
              const tier = getTier(s.tierId);
              return (
                <div key={s.id} className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#1A1A1D]">
                  <div className="relative h-20"><img src={c.cover} alt="" className="h-full w-full object-cover opacity-60" /><div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1D] to-transparent" /></div>
                  <div className="-mt-8 p-5 pt-0">
                    <div className="flex items-end gap-3">
                      <img src={c.avatar} alt="" className="relative h-14 w-14 rounded-2xl border-4 border-[#1A1A1D] object-cover" />
                      <div className="flex-1">
                        <button onClick={() => p.navigate({ name: 'creator', id: c.id })} className="font-bold text-white hover:underline">{c.displayName}</button>
                        <div className="text-xs text-white/45">{tier?.name} · {formatMoney(s.priceAtPurchase)}/{tier?.billingDays}d</div>
                      </div>
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${s.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-300' : 'bg-amber-500/10 text-amber-300'}`}>
                        {s.status === 'ACTIVE' ? 'Active' : 'Canceling'}
                      </span>
                    </div>
                    <div className="mt-4 flex items-center gap-2 text-sm text-white/55">
                      <CalendarClock className="h-4 w-4" />
                      {s.autoRenew ? `Renews on ${formatDate(s.expiresAt)}` : `Access until ${formatDate(s.expiresAt)}`}
                    </div>
                    <div className="mt-4 flex gap-2">
                      <button onClick={() => p.openCheckout(c.id)} className="flex-1 rounded-xl bg-white/[0.07] py-2 text-sm font-semibold text-white hover:bg-white/[0.12]">Change plan</button>
                      {s.autoRenew ? (
                        <button onClick={() => { if (confirm(`Cancel your ${c.displayName} subscription? You'll keep access until ${formatDate(s.expiresAt)}.`)) p.cancelSubscription(s.id); }} className="flex-1 rounded-xl border border-rose-400/20 py-2 text-sm font-semibold text-rose-300 hover:bg-rose-500/10">Cancel</button>
                      ) : (
                        <button onClick={() => p.resumeSubscription(s.id)} className="flex-1 rounded-xl bg-violet-600 py-2 text-sm font-semibold text-white hover:bg-violet-500">Resume</button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {past.length > 0 && (
            <div>
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white/40">Past subscriptions</h3>
              <div className="space-y-2">
                {past.map((s) => (
                  <div key={s.id} className="flex items-center gap-3 rounded-xl border border-white/[0.05] bg-[#1A1A1D] p-3 text-sm">
                    <img src={getCreator(s.creatorId).avatar} alt="" className="h-8 w-8 rounded-full object-cover" />
                    <span className="flex-1 text-white/70">{getCreator(s.creatorId).displayName} · {getTier(s.tierId)?.name}</span>
                    <span className="text-xs text-white/40">{s.status.toLowerCase()} · {formatDate(s.expiresAt)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'purchases' && (purchasedPosts.length ? <div className="columns-1 gap-5 sm:columns-2 2xl:columns-3">{purchasedPosts.map((post) => <PostCard key={post!.id} post={post!} />)}</div> : <Empty text="Pay-per-view posts you unlock will appear here." cta="Browse feed" onClick={() => p.navigate({ name: 'home' })} />)}

      {tab === 'saved' && (savedPosts.length ? <div className="columns-1 gap-5 sm:columns-2 2xl:columns-3">{savedPosts.map((post) => <PostCard key={post.id} post={post} />)}</div> : <Empty text="Tap the bookmark icon on any post to save it." cta="Browse feed" onClick={() => p.navigate({ name: 'home' })} />)}

      {tab === 'following' && (
        following.length ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {following.map((c) => (
              <div key={c.id} className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-[#1A1A1D] p-4">
                <img src={c.avatar} alt="" className="h-12 w-12 rounded-full object-cover" />
                <button onClick={() => p.navigate({ name: 'creator', id: c.id })} className="flex-1 text-left">
                  <div className="font-semibold text-white">{c.displayName}</div>
                  <div className="text-xs text-white/45">@{c.username}</div>
                </button>
                <button onClick={() => p.toggleFollow(c.id)} className="rounded-lg border border-white/10 px-3 py-1.5 text-xs font-semibold text-white/70 hover:bg-white/5">Unfollow</button>
              </div>
            ))}
          </div>
        ) : <Empty text="You're not following anyone yet." cta="Explore creators" onClick={() => p.navigate({ name: 'explore' })} />
      )}

      {tab === 'billing' && (
        <div className="overflow-x-auto rounded-2xl border border-white/[0.06] bg-[#1A1A1D]">
          <table className="w-full min-w-[600px] text-sm">
            <thead><tr className="text-left text-xs uppercase tracking-wider text-white/35"><th className="px-5 py-3 font-medium">Date</th><th className="px-3 py-3 font-medium">Description</th><th className="px-3 py-3 font-medium">Reference</th><th className="px-5 py-3 text-right font-medium">Amount</th></tr></thead>
            <tbody>
              {billing.map((b) => (
                <tr key={b.id} className="border-t border-white/[0.04]">
                  <td className="px-5 py-3 text-white/60">{formatDate(b.date)}</td>
                  <td className="px-3 py-3 text-white">{b.label}</td>
                  <td className="px-3 py-3 font-mono text-xs text-white/40">{b.ref}</td>
                  <td className="px-5 py-3 text-right font-semibold text-white">{formatMoney(b.amount)}</td>
                </tr>
              ))}
              {billing.length === 0 && <tr><td colSpan={4} className="px-5 py-10 text-center text-white/40">No charges yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'access' && (
        <div className="rounded-2xl border border-white/[0.06] bg-[#1A1A1D]">
          <div className="flex items-center gap-2 border-b border-white/[0.06] p-4 text-xs text-white/50"><ShieldCheck className="h-4 w-4 text-violet-300" /> Every content request is authorized and logged for your security.</div>
          <div className="divide-y divide-white/[0.04]">
            {p.accessLogs.slice(0, 30).map((log) => {
              const post = p.posts.find((x) => x.id === log.postId);
              const c = post ? getCreator(post.creatorId) : null;
              return (
                <div key={log.id} className="flex items-center gap-3 px-4 py-3 text-sm">
                  {log.decision === 'GRANTED' ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" /> : <XCircle className="h-4 w-4 shrink-0 text-rose-400" />}
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-white/80">{c?.displayName} — {post?.content.slice(0, 60) || 'Post'}</div>
                    <div className="text-xs text-white/40">{log.action.replace('_', ' ').toLowerCase()} · {log.reasonCode?.replace(/_/g, ' ').toLowerCase()}</div>
                  </div>
                  <span className="text-xs text-white/35">{timeAgo(log.createdAt)}</span>
                </div>
              );
            })}
            {p.accessLogs.length === 0 && <p className="p-8 text-center text-white/40">No activity yet.</p>}
          </div>
        </div>
      )}
    </div>
  );
}

function Empty({ text, cta, onClick }: { text: string; cta: string; onClick: () => void }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-white/10 py-16 text-center">
      <Users className="h-8 w-8 text-white/25" />
      <p className="mt-3 text-white/50">{text}</p>
      <button onClick={onClick} className="mt-4 rounded-xl bg-violet-600 px-5 py-2 text-sm font-semibold text-white hover:bg-violet-500">{cta}</button>
    </div>
  );
}
