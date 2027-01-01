import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  CURRENT_USER, SEED_POSTS, STUDIO_CREATOR_ID, getCreator, getTier,
  type Post, type PostAccessLog, type PostPurchase, type Subscription,
} from '@/data/platform';
import { evaluateAccess, getActiveSubscription, type AccessResult } from '@/lib/access';
import { startCheckout, verifyCheckout, cancelStripeSubscription, resumeStripeSubscription } from '@/lib/payments';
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
  subscriptions: [],
  purchases: [],
  createdPosts: [],
  postOverrides: {},
  liked: ['p7'],
  saved: [],
  accessLogs: [],
});

const TIER_MULT = [1, 2, 5];
const BASE_PRICES: Record<string, number> = { 'c-luna': 6, 'c-marcus': 8, 'c-aria': 5, 'c-theo': 4, 'c-sienna': 5, 'c-kai': 7 };
function tierPrice(tierId: string): number {
  const known = getTier(tierId);
  if (known) return known.price;
  const m = /^t-(.+)-([0-2])$/.exec(tierId);
  if (!m) return 0;
  return (BASE_PRICES[m[1]] || 6) * TIER_MULT[Number(m[2])] - 0.01;
}
const isRealStripeSub = (id: string) => /^sub_[A-Za-z0-9]+$/.test(id);
const STORAGE_KEY = 'velvet-platform-v2';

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
  cancelSubscription: (id: string) => Promise<void>;
  resumeSubscription: (id: string) => Promise<void>;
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
  const { profile, loading: authLoading } = useAuth();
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
  const stateRef = useRef(state);
  stateRef.current = state;
  const processedSession = useRef<string | null>(null);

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

  const applyVerifiedPayment = useCallback((result: Awaited<ReturnType<typeof verifyCheckout>>) => {
    if (result.kind === 'subscription' && result.tierId && result.creatorId) {
      const creatorId = result.creatorId;
      const tierId = result.tierId;
      const amount = result.amountTotal != null ? result.amountTotal / 100 : tierPrice(tierId);
      setState((s) => {
        const existing = getActiveSubscription(s.subscriptions, viewerId, creatorId);
        const others = existing
          ? s.subscriptions.map((x) => (x.id === existing.id ? { ...x, status: 'EXPIRED' as const, expiresAt: new Date().toISOString(), autoRenew: false } : x))
          : s.subscriptions;
        const sub: Subscription = {
          id: `sub-${result.subscriptionId || Date.now()}`,
          subscriberId: viewerId, creatorId, tierId, status: 'ACTIVE',
          startsAt: iso(0), expiresAt: iso(30), renewsAt: iso(30), canceledAt: null, autoRenew: true,
          paymentProvider: 'stripe', providerSubscriptionId: result.subscriptionId || `stripe_${Date.now()}`,
          priceAtPurchase: amount || tierPrice(tierId), currency: (result.currency || 'usd').toUpperCase(),
        };
        return { ...s, subscriptions: [sub, ...others], follows: s.follows.includes(creatorId) ? s.follows : [...s.follows, creatorId] };
      });
      toast.success(`Subscribed to ${result.creatorName || getCreator(creatorId).displayName} — ${result.tierName || 'membership'}`);
      setView({ name: 'creator', id: creatorId });
    } else if (result.kind === 'ppv' && result.postId) {
      const postId = result.postId;
      const amount = result.amountTotal != null ? result.amountTotal / 100 : 0;
      setState((s) => s.purchases.some((p) => p.postId === postId && p.buyerId === viewerId) ? s : {
        ...s,
        purchases: [{ id: `pur-${postId}-${Date.now()}`, postId, buyerId: viewerId, amount, currency: (result.currency || 'usd').toUpperCase(), createdAt: iso(0), refundedAt: null }, ...s.purchases],
      });
      toast.success('Payment received — post unlocked');
      setView({ name: 'home' });
      setDetailPostId(postId);
    }
  }, [viewerId]);

  // Confirm a Stripe payment when the browser returns from Stripe Checkout.
  useEffect(() => {
    if (authLoading) return;
    const params = new URLSearchParams(window.location.search);
    const checkout = params.get('checkout');
    if (!checkout) return;
    if (checkout === 'cancel') {
      window.history.replaceState({}, '', window.location.pathname);
      toast('Payment canceled');
      return;
    }
    if (checkout !== 'success') return;
    const sessionId = params.get('session_id') || '';
    if (!sessionId || processedSession.current === sessionId) return;
    processedSession.current = sessionId;
    (async () => {
      try {
        let result = await verifyCheckout(sessionId);
        for (let i = 0; !result.paid && ['unpaid', 'processing'].includes(result.paymentStatus) && i < 5; i++) {
          await new Promise((r) => setTimeout(r, 2500));
          result = await verifyCheckout(sessionId);
        }
        window.history.replaceState({}, '', window.location.pathname);
        if (!result.paid) {
          toast('Payment not confirmed yet', { description: 'If you paid with crypto, it can take a few minutes to confirm. Sign in again later to get access.' });
          return;
        }
        if (!profile) {
          toast('Sign in to claim your purchase', { description: 'Your payment went through. Sign in with the email you paid with.' });
          return;
        }
        if (result.customerEmail && result.customerEmail.toLowerCase() !== profile.email.toLowerCase()) {
          toast.error('This payment used a different email', { description: 'Sign in with the email you used at checkout.' });
          return;
        }
        if (result.kind === 'subscription' && result.creatorId) {
          const old = stateRef.current.subscriptions.find(
            (s) => s.subscriberId === viewerId && s.creatorId === result.creatorId && isRealStripeSub(s.providerSubscriptionId) && (s.status === 'ACTIVE' || s.status === 'CANCELED')
          );
          if (old) {
            try { await cancelStripeSubscription(old.providerSubscriptionId, true); } catch { /* new plan is paid; old one can be canceled in Stripe */ }
          }
        }
        applyVerifiedPayment(result);
      } catch (e) {
        processedSession.current = null;
        toast.error(e instanceof Error ? e.message : 'Could not confirm your payment.');
      }
    })();
  }, [authLoading, profile, viewerId, applyVerifiedPayment]);

  const subscribe = async (tierId: string) => {
    const tier = getTier(tierId);
    if (!tier) throw new Error('Unknown plan. Please refresh and try again.');
    await startCheckout({ kind: 'subscription', tierId, email: viewer.email });
  };

  const cancelSubscription = async (id: string) => {
    const sub = stateRef.current.subscriptions.find((x) => x.id === id);
    if (!sub) return;
    if (isRealStripeSub(sub.providerSubscriptionId)) {
      try {
        await cancelStripeSubscription(sub.providerSubscriptionId);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : 'Could not cancel the subscription.');
        return;
      }
    }
    setState((s) => ({ ...s, subscriptions: s.subscriptions.map((x) => (x.id === id ? { ...x, status: 'CANCELED', autoRenew: false, canceledAt: iso(0), renewsAt: null } : x)) }));
    toast('Subscription canceled', { description: 'You keep access until the end of the current billing period.' });
  };

  const resumeSubscription = async (id: string) => {
    const sub = stateRef.current.subscriptions.find((x) => x.id === id);
    if (!sub) return;
    if (isRealStripeSub(sub.providerSubscriptionId)) {
      try {
        await resumeStripeSubscription(sub.providerSubscriptionId);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : 'Could not turn auto-renew back on.');
        return;
      }
    }
    setState((s) => ({ ...s, subscriptions: s.subscriptions.map((x) => (x.id === id ? { ...x, status: 'ACTIVE', autoRenew: true, canceledAt: null, renewsAt: x.expiresAt } : x)) }));
    toast.success('Auto-renew turned back on');
  };

  const purchasePost = async (postId: string) => {
    const post = posts.find((p) => p.id === postId);
    if (!post || !post.price) throw new Error('This post cannot be purchased.');
    await startCheckout({ kind: 'ppv', postId, email: viewer.email });
  };

  const access = useCallback(
    (post: Post) => evaluateAccess(post, { viewerId, isFollowing, subscriptions: state.subscriptions, purchases: state.purchases }),
    [viewerId, isFollowing, state.subscriptions, state.purchases]
  );

  const logAccess = (post: Post, action: 'VIEW_POST' | 'REQUEST_MEDIA') => {
    const res = access(post);
    setState((s) => ({
      ...s,
      accessLogs: [{ id: Date.now(), postId: post.id, viewerId, subscriptionId: res.subscriptionId ?? null, action, decision: (res.granted ? 'GRANTED' : 'DENIED') as PostAccessLog['decision'], reasonCode: res.reasonCode, createdAt: iso(0) }, ...s.accessLogs].slice(0, 100),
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
