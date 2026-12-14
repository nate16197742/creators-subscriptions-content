import type { AccessGrantType, Post, PostPurchase, Subscription } from '@/data/platform';

export interface AccessContext {
  viewerId: string;
  isFollowing: (creatorId: string) => boolean;
  subscriptions: Subscription[];
  purchases: PostPurchase[];
}

export interface AccessResult {
  granted: boolean;
  grantType?: AccessGrantType;
  reasonCode: string;
  subscriptionId?: string | null;
}

export const getActiveSubscription = (subs: Subscription[], viewerId: string, creatorId: string) => {
  const now = Date.now();
  return subs.find(
    (s) =>
      s.subscriberId === viewerId &&
      s.creatorId === creatorId &&
      (s.status === 'ACTIVE' || s.status === 'CANCELED') &&
      new Date(s.expiresAt).getTime() > now
  );
};

// Mirrors the server-side authorization policy: public -> follower -> subscription -> purchase.
export function evaluateAccess(post: Post, ctx: AccessContext): AccessResult {
  if (post.creatorId === ctx.viewerId) return { granted: true, grantType: 'CREATOR', reasonCode: 'OWNER' };
  if (post.status !== 'PUBLISHED') return { granted: false, reasonCode: 'NOT_PUBLISHED' };

  const sub = getActiveSubscription(ctx.subscriptions, ctx.viewerId, post.creatorId);

  switch (post.visibility) {
    case 'PUBLIC':
      return { granted: true, grantType: 'PUBLIC', reasonCode: 'PUBLIC_POST' };
    case 'FOLLOWERS':
      if (sub) return { granted: true, grantType: 'SUBSCRIPTION', reasonCode: 'ACTIVE_SUBSCRIPTION', subscriptionId: sub.id };
      if (ctx.isFollowing(post.creatorId)) return { granted: true, grantType: 'FOLLOWER', reasonCode: 'FOLLOWING' };
      return { granted: false, reasonCode: 'NOT_FOLLOWING' };
    case 'SUBSCRIBERS':
      if (sub) return { granted: true, grantType: 'SUBSCRIPTION', reasonCode: 'ACTIVE_SUBSCRIPTION', subscriptionId: sub.id };
      return { granted: false, reasonCode: 'NO_ACTIVE_SUBSCRIPTION' };
    case 'PAY_PER_VIEW': {
      const p = ctx.purchases.find((x) => x.postId === post.id && x.buyerId === ctx.viewerId && !x.refundedAt);
      if (p) return { granted: true, grantType: 'PURCHASE', reasonCode: 'PURCHASED' };
      return { granted: false, reasonCode: 'NOT_PURCHASED' };
    }
  }
}
