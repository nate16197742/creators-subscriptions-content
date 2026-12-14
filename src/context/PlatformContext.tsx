import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  CURRENT_USER, SEED_POSTS, STUDIO_CREATOR_ID, getCreator, getTier,
  type Post, type PostAccessLog, type PostPurchase, type Subscription,
} from '@/data/platform';
import { evaluateAccess, getActiveSubscription, type AccessResult } from '@/lib/access';
import { formatMoney } from '@/lib/format';
import { useAuth } from '@/context/AuthContext';

export interface Viewer {
  id: string;
  username: string;
  displayName: string;
  email: string;
  isCreator: boolean;
}


export type View =
  | { name: 'home' }
  | { name: 'explore' }
  | { name: 'creator'; id: string }
  | { name: 'studio' }
  | { name: 'library' };

interface PersistedState {
  follows: string[];
  subscriptions: Subscription[];
  purchases: PostPurchase[];
  createdPosts: Post[];
  postOverrides: Record<string, Partial<Post>>;
  liked: string[];
  saved: string[];
  accessLogs: PostAccessLog[];
}

const DAY = 86400000;
const iso = (offsetDays: number) => new Date(Date.now() + offsetDays * DAY).toISOString();

const initialState = (): PersistedState => ({
  follows: ['c-aria', 'c-sienna'],
  subscriptions: [
    { id: 'sub-seed-1', subscriberId: CURRENT_USER.id, creatorId: 'c-aria', tierId: 't-c-aria-1', status: 'ACTIVE', startsAt: iso(-24), expiresAt: iso(6), renewsAt: iso(6), canceledAt: null, autoRenew: true, paymentProvider: 'stripe', providerSubscriptionId: 'sub_1Qx8aria', priceAtPurchase: 9.99, currency: 'USD' },
  ],
  purchases: [
    { id: 'pur-seed-1', postId: 'p8', buyerId: CURRENT_USER.id, amount: 4.99, currency: 'USD', createdAt: iso(-2), refundedAt: null },
  ],
  createdPosts: [],
  postOverrides: {},
  liked: ['p7'],
  saved: [],
  accessLogs: [
    { id: 1, postId: 'p8', viewerId: CURRENT_USER.id, subscriptionId: null, action: 'VIEW_POST', decision: 'GRANTED', reasonCode: 'PURCHASED', createdAt: iso(-2) },
    { id: 2, postId: 'p3', viewerId: CURRENT_USER.id, subscriptionId: null, action: 'REQUEST_MEDIA', decision: 'DENIED', reasonCode: 'NOT_PURCHASED', createdAt: iso(-1) },
  ],
});

const STORAGE_KEY = 'velvet-platform-v1';

interface PlatformCtx extends PersistedState {
  viewerId: string;
  viewer: Viewer;
  isAuthed: boolean;
  studioCreatorId: string;
  view: View;
  navigate: (v: View) => void;
  posts: Post[];
  isFollowing: (creatorId: string) => boolean;
  toggleFollow: (creatorId: string) => void;
  activeSubFor: (creatorId: string) => Subscription | undefined;
  subscribe: (tierId: string) => Promise<void>;
  cancelSubscription: (id: string) => void;
  resumeSubscription: (id: string) => void;
  purchasePost: (postId: string) => Promise<void>;
  access: (post: Post) => AccessResult;
  logAccess: (post: Post, action: 'VIEW_POST' | 'REQUEST_MEDIA') => AccessResult;
  toggleLike: (postId: string) => void;
  toggleSave: (postId: string) => void;
  createPost: (p: Omit<Post, 'id' | 'creatorId' | 'likes' | 'comments' | 'views'>) => void;
  updatePost: (id: string, patch: Partial<Post>) => void;
  // auth
  requireAuth: (then?: () => void) => boolean;
  authOpen: boolean;
  openAuth: () => void;
  closeAuth: () => void;
  // modals
  checkoutCreatorId: string | null;
  checkoutTierId: string | null;
  openCheckout: (creatorId: string, tierId?: string) => void;
  closeCheckout: () => void;
  ppvPostId: string | null;
  openPPV: (postId: string) => void;
  closePPV: () => void;
  detailPostId: string | null;
  openPost: (postId: string) => void;
  closePost: () => void;
  resetDemo: () => void;
}


const Ctx = createContext<PlatformCtx | null>(null);

export const PlatformProvider = ({ children }: { children: React.ReactNode }) => {
  const { profile } = useAuth();
  const [state, setState] = useState<PersistedState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return { ...initialState(), ...JSON.parse(raw) };
    } catch { /* ignore */ }
    return initialState();
  });
  const [view, setView] = useState<View>({ name: 'home' });
  const [authOpen, setAuthOpen] = useState(false);
  const [checkoutCreatorId, setCheckoutCreatorId] = useState<string | null>(null);
  const [checkoutTierId, setCheckoutTierId] = useState<string | null>(null);
  const [ppvPostId, setPpvPostId] = useState<string | null>(null);
  const [detailPostId, setDetailPostId] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const isAuthed = !!profile;
  const viewer: Viewer = profile
    ? { id: profile.id, username: profile.username, displayName: profile.display_name || profile.username, email: profile.email, isCreator: profile.is_creator }
    : { id: CURRENT_USER.id, username: CURRENT_USER.username, displayName: CURRENT_USER.displayName, email: CURRENT_USER.email, isCreator: false };
  const viewerId = viewer.id;
  // Signed-in creators manage their own studio; otherwise fall back to the Luna Vale demo.
  const studioCreatorId = profile?.is_creator ? profile.id : STUDIO_CREATOR_ID;

  const requireAuth = useCallback((then?: () => void) => {
    if (profile) { then?.(); return true; }
    setAuthOpen(true);
    toast('Please sign in to continue');
    return false;
  }, [profile]);


  const posts = useMemo(() => {
    const all = [...state.createdPosts, ...SEED_POSTS].map((p) => ({ ...p, ...(state.postOverrides[p.id] || {}) }));
    return all.sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt));
  }, [state.createdPosts, state.postOverrides]);

  const navigate = useCallback((v: View) => {
    setView(v);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const isFollowing = useCallback((id: string) => state.follows.includes(id), [state.follows]);

  const toggleFollow = (creatorId: string) => {
    if (!requireAuth()) return;
    const following = state.follows.includes(creatorId);
    setState((s) => ({ ...s, follows: following ? s.follows.filter((f) => f !== creatorId) : [...s.follows, creatorId] }));
    toast.success(following ? `Unfollowed ${getCreator(creatorId).displayName}` : `Following ${getCreator(creatorId).displayName}`);
  };


  const activeSubFor = useCallback(
    (creatorId: string) => getActiveSubscription(state.subscriptions, viewerId, creatorId),
    [state.subscriptions, viewerId]
  );

  const subscribe = async (tierId: string) => {
    const tier = getTier(tierId);
    if (!tier) return;
    await new Promise((r) => setTimeout(r, 1400));
    setState((s) => {
      const existing = getActiveSubscription(s.subscriptions, viewerId, tier.creatorId);
      const others = existing ? s.subscriptions.map((x) => (x.id === existing.id ? { ...x, status: 'EXPIRED' as const, expiresAt: new Date().toISOString(), autoRenew: false } : x)) : s.subscriptions;
      const sub: Subscription = {
        id: `sub-${Date.now()}`, subscriberId: viewerId, creatorId: tier.creatorId, tierId, status: 'ACTIVE',
        startsAt: iso(0), expiresAt: iso(tier.billingDays), renewsAt: iso(tier.billingDays), canceledAt: null, autoRenew: true,
        paymentProvider: 'stripe', providerSubscriptionId: `sub_${Math.random().toString(36).slice(2, 12)}`,
        priceAtPurchase: tier.price, currency: tier.currency,
      };
      return { ...s, subscriptions: [sub, ...others], follows: s.follows.includes(tier.creatorId) ? s.follows : [...s.follows, tier.creatorId] };
    });
    toast.success(`Subscribed to ${getCreator(tier.creatorId).displayName} — ${tier.name}`);
  };

  const cancelSubscription = (id: string) => {
    setState((s) => ({ ...s, subscriptions: s.subscriptions.map((x) => (x.id === id ? { ...x, status: 'CANCELED', autoRenew: false, canceledAt: iso(0), renewsAt: null } : x)) }));
    toast('Subscription canceled', { description: 'You keep access until the end of the current billing period.' });
  };

  const resumeSubscription = (id: string) => {
    setState((s) => ({ ...s, subscriptions: s.subscriptions.map((x) => (x.id === id ? { ...x, status: 'ACTIVE', autoRenew: true, canceledAt: null, renewsAt: x.expiresAt } : x)) }));
    toast.success('Auto-renew turned back on');
  };

  const purchasePost = async (postId: string) => {
    const post = posts.find((p) => p.id === postId);
    if (!post || !post.price) return;
    await new Promise((r) => setTimeout(r, 1200));
    setState((s) => {
      if (s.purchases.some((p) => p.postId === postId && p.buyerId === viewerId)) return s; // @@unique([postId, buyerId])
      return { ...s, purchases: [{ id: `pur-${Date.now()}`, postId, buyerId: viewerId, amount: post.price!, currency: post.currency || 'USD', createdAt: iso(0), refundedAt: null }, ...s.purchases] };
    });
    toast.success(`Unlocked for ${formatMoney(post.price)}`);
  };

  const access = useCallback(
    (post: Post) => evaluateAccess(post, { viewerId, isFollowing, subscriptions: state.subscriptions, purchases: state.purchases }),
    [viewerId, isFollowing, state.subscriptions, state.purchases]
  );

  const logAccess = (post: Post, action: 'VIEW_POST' | 'REQUEST_MEDIA') => {
    const res = access(post);
    setState((s) => ({
      ...s,
      accessLogs: [{ id: Date.now(), postId: post.id, viewerId, subscriptionId: res.subscriptionId ?? null, action, decision: res.granted ? 'GRANTED' : 'DENIED', reasonCode: res.reasonCode, createdAt: iso(0) }, ...s.accessLogs].slice(0, 100),
    }));
    return res;
  };

  const toggleLike = (postId: string) => {
    if (!requireAuth()) return;
    setState((s) => ({ ...s, liked: s.liked.includes(postId) ? s.liked.filter((x) => x !== postId) : [...s.liked, postId] }));
  };
  const toggleSave = (postId: string) => {
    if (!requireAuth()) return;
    const saved = state.saved.includes(postId);
    setState((s) => ({ ...s, saved: saved ? s.saved.filter((x) => x !== postId) : [...s.saved, postId] }));
    toast(saved ? 'Removed from saved' : 'Saved to your library');
  };

  const createPost: PlatformCtx['createPost'] = (p) => {
    const post: Post = { ...p, id: `p-${Date.now()}`, creatorId: studioCreatorId, likes: 0, comments: 0, views: 0 };
    setState((s) => ({ ...s, createdPosts: [post, ...s.createdPosts] }));
    toast.success(p.status === 'DRAFT' ? 'Draft saved' : 'Post published');
  };

  const updatePost = (id: string, patch: Partial<Post>) =>
    setState((s) => ({ ...s, postOverrides: { ...s.postOverrides, [id]: { ...(s.postOverrides[id] || {}), ...patch } } }));

  const resetDemo = () => {
    setState(initialState());
    toast('Demo data reset');
  };

  const value: PlatformCtx = {
    ...state, viewerId, viewer, isAuthed, studioCreatorId, view, navigate, posts, isFollowing, toggleFollow, activeSubFor,
    subscribe, cancelSubscription, resumeSubscription, purchasePost, access, logAccess, toggleLike, toggleSave, createPost, updatePost,
    requireAuth, authOpen, openAuth: () => setAuthOpen(true), closeAuth: () => setAuthOpen(false),
    checkoutCreatorId, checkoutTierId,
    openCheckout: (c, t) => { if (requireAuth()) { setCheckoutCreatorId(c); setCheckoutTierId(t || null); } },
    closeCheckout: () => { setCheckoutCreatorId(null); setCheckoutTierId(null); },
    ppvPostId, openPPV: (id) => { if (requireAuth()) setPpvPostId(id); }, closePPV: () => setPpvPostId(null),
    detailPostId, openPost: setDetailPostId, closePost: () => setDetailPostId(null),
    resetDemo,
  };


  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export const usePlatform = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('usePlatform must be used inside PlatformProvider');
  return c;
};
