// Domain types mirror the Prisma schema (users, subscription_tiers, subscriptions, posts, post_media, post_purchases, post_access_logs)

export type Role = 'CREATOR' | 'SUBSCRIBER' | 'ADMIN';
export type SubscriptionStatus = 'PENDING' | 'ACTIVE' | 'PAST_DUE' | 'CANCELED' | 'EXPIRED' | 'REFUNDED';
export type PostType = 'TEXT' | 'IMAGE' | 'VIDEO';
export type PostVisibility = 'PUBLIC' | 'FOLLOWERS' | 'SUBSCRIBERS' | 'PAY_PER_VIEW';
export type PostStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED' | 'DELETED';
export type MediaType = 'IMAGE' | 'VIDEO';
export type AccessGrantType = 'PUBLIC' | 'FOLLOWER' | 'SUBSCRIPTION' | 'PURCHASE' | 'CREATOR' | 'ADMIN';
export type AccessAction = 'VIEW_POST' | 'REQUEST_MEDIA';
export type AccessDecision = 'GRANTED' | 'DENIED';

export interface Creator {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  avatar: string;
  cover: string;
  category: string;
  location: string;
  followers: number;
  subscribers: number;
  verified: boolean;
  roles: Role[];
}

export interface SubscriptionTier {
  id: string;
  creatorId: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  billingDays: number;
  isActive: boolean;
  benefits: string[];
  highlight?: boolean;
}

export interface PostMedia {
  id: string;
  type: MediaType;
  url: string;
  durationSeconds?: number;
  sortOrder: number;
}

export interface Post {
  id: string;
  creatorId: string;
  content: string;
  type: PostType;
  visibility: PostVisibility;
  status: PostStatus;
  isLocked: boolean;
  price?: number;
  currency?: string;
  publishedAt: string;
  media: PostMedia[];
  likes: number;
  comments: number;
  views: number;
}

export interface Subscription {
  id: string;
  subscriberId: string;
  creatorId: string;
  tierId: string;
  status: SubscriptionStatus;
  startsAt: string;
  expiresAt: string;
  renewsAt: string | null;
  canceledAt: string | null;
  autoRenew: boolean;
  paymentProvider: string;
  providerSubscriptionId: string;
  priceAtPurchase: number;
  currency: string;
}

export interface PostPurchase {
  id: string;
  postId: string;
  buyerId: string;
  amount: number;
  currency: string;
  createdAt: string;
  refundedAt: string | null;
}

export interface PostAccessLog {
  id: number;
  postId: string;
  viewerId: string;
  subscriptionId: string | null;
  action: AccessAction;
  decision: AccessDecision;
  reasonCode: string | null;
  createdAt: string;
}

const IMG = 'https://d64gsuwffb70l.cloudfront.net/6b1f76e0aee8c5546ca5c63a_';

export const IMAGES = {
  heroCover: `${IMG}1797224235330_1bf33622.webp`,
  luna: `${IMG}1797224246735_7630fc67.webp`,
  marcus: `${IMG}1797224257538_d4e826f3.webp`,
  aria: `${IMG}1797224268291_f3c1fa33.webp`,
  theo: `${IMG}1797224278919_d0028a68.webp`,
  sienna: `${IMG}1797224290318_ea149404.webp`,
  kai: `${IMG}1797224301592_43a71e2f.webp`,
  iceland: `${IMG}1797224324231_642501ef.webp`,
  tokyo: `${IMG}1797224336035_89486d02.webp`,
  kettlebell: `${IMG}1797224347061_d2ebfbd3.webp`,
  jellyfish: `${IMG}1797224358096_038c4825.webp`,
  pasta: `${IMG}1797224368621_feb74a3c.webp`,
  guitar: `${IMG}1797224379048_b4a8b113.webp`,
  filmset: `${IMG}1797224390085_090583b2.webp`,
  dolomites: `${IMG}1797224402672_9a34f36a.webp`,
  cyberpunk: `${IMG}1797224413706_cc689717.webp`,
};

// The signed-in demo viewer (fan account) and the demo creator account used by the Studio.
export const CURRENT_USER = {
  id: 'u-jordan',
  username: 'jordanavery',
  displayName: 'Jordan Avery',
  email: 'jordan@example.com',
  roles: ['SUBSCRIBER'] as Role[],
};

export const STUDIO_CREATOR_ID = 'c-luna';
export const FEATURED_CREATOR_ID = 'c-luna';

export const CATEGORIES = ['All', 'Travel', 'Fitness', 'Art', 'Food', 'Music', 'Film'];

export const CREATORS: Creator[] = [
  { id: 'c-luna', username: 'lunavale', displayName: 'Luna Vale', bio: 'Award-winning travel photographer chasing light across 60+ countries. Behind-the-scenes edits, RAW files, location guides and monthly live critiques.', avatar: IMAGES.luna, cover: IMAGES.heroCover, category: 'Travel', location: 'Reykjavik, Iceland', followers: 184200, subscribers: 12480, verified: true, roles: ['CREATOR'] },
  { id: 'c-marcus', username: 'marcusreed', displayName: 'Marcus Reed', bio: 'Strength coach. 12-week programs, form breakdowns, and nutrition plans that actually fit a real life.', avatar: IMAGES.marcus, cover: IMAGES.kettlebell, category: 'Fitness', location: 'Austin, TX', followers: 96400, subscribers: 7320, verified: true, roles: ['CREATOR'] },
  { id: 'c-aria', username: 'ariachen', displayName: 'Aria Chen', bio: 'Digital artist & concept designer. Process videos, brushes, PSD files and weekly art drops.', avatar: IMAGES.aria, cover: IMAGES.jellyfish, category: 'Art', location: 'Vancouver, BC', followers: 142900, subscribers: 9810, verified: true, roles: ['CREATOR'] },
  { id: 'c-theo', username: 'theobrooks', displayName: 'Theo Brooks', bio: 'Chef & recipe developer. Restaurant techniques for home kitchens, full recipes and Sunday cook-alongs.', avatar: IMAGES.theo, cover: IMAGES.pasta, category: 'Food', location: 'Brooklyn, NY', followers: 71300, subscribers: 4150, verified: false, roles: ['CREATOR'] },
  { id: 'c-sienna', username: 'siennaray', displayName: 'Sienna Ray', bio: 'Singer-songwriter. Unreleased demos, acoustic sessions, stems and songwriting breakdowns.', avatar: IMAGES.sienna, cover: IMAGES.guitar, category: 'Music', location: 'Nashville, TN', followers: 118700, subscribers: 8640, verified: true, roles: ['CREATOR'] },
  { id: 'c-kai', username: 'kaimorgan', displayName: 'Kai Morgan', bio: 'Indie filmmaker. Color grading LUTs, shot breakdowns, and full director commentary on every short.', avatar: IMAGES.kai, cover: IMAGES.filmset, category: 'Film', location: 'Los Angeles, CA', followers: 63800, subscribers: 3920, verified: false, roles: ['CREATOR'] },
];

const TIER_TEMPLATE = [
  { name: 'Supporter', mult: 1, description: 'Support the work and unlock the subscriber feed.', benefits: ['Full subscriber-only feed', 'Early access to new posts', 'Supporter badge on comments'] },
  { name: 'Insider', mult: 2, description: 'Everything in Supporter plus deeper, exclusive content.', benefits: ['Everything in Supporter', 'Monthly behind-the-scenes video', 'Downloadable source files', 'Members-only Q&A threads'], highlight: true },
  { name: 'Inner Circle', mult: 5, description: 'The closest access — direct feedback and live sessions.', benefits: ['Everything in Insider', 'Monthly 1:1 feedback', 'Private live sessions', '20% off pay-per-view drops', 'Name in credits'] },
];

const BASE_PRICE: Record<string, number> = { 'c-luna': 6, 'c-marcus': 8, 'c-aria': 5, 'c-theo': 4, 'c-sienna': 5, 'c-kai': 7 };

export const TIERS: SubscriptionTier[] = CREATORS.flatMap((c) =>
  TIER_TEMPLATE.map((t, i) => ({
    id: `t-${c.id}-${i}`,
    creatorId: c.id,
    name: t.name,
    description: t.description,
    price: +(BASE_PRICE[c.id] * t.mult - 0.01).toFixed(2),
    currency: 'USD',
    billingDays: 30,
    isActive: true,
    benefits: t.benefits,
    highlight: t.highlight,
  }))
);

const img = (id: string, url: string, sortOrder = 0): PostMedia => ({ id, type: 'IMAGE', url, sortOrder });
const vid = (id: string, url: string, durationSeconds: number): PostMedia => ({ id, type: 'VIDEO', url, durationSeconds, sortOrder: 0 });

export const SEED_POSTS: Post[] = [
  { id: 'p1', creatorId: 'c-luna', content: 'Reynisfjara at 5:12am. Waited three mornings for the clouds to break — worth every frozen minute. Full location guide inside for subscribers.', type: 'IMAGE', visibility: 'PUBLIC', status: 'PUBLISHED', isLocked: false, publishedAt: '2026-12-13T07:20:00Z', media: [img('m1', IMAGES.iceland)], likes: 8421, comments: 312, views: 64210 },
  { id: 'p2', creatorId: 'c-luna', content: 'Tokyo after midnight. My full night-street editing preset pack + the RAW file for this frame.', type: 'IMAGE', visibility: 'SUBSCRIBERS', status: 'PUBLISHED', isLocked: true, publishedAt: '2026-12-12T22:00:00Z', media: [img('m2', IMAGES.tokyo)], likes: 5210, comments: 188, views: 22140 },
  { id: 'p3', creatorId: 'c-luna', content: 'FULL FILM: 9 days hiking the Alta Via 1 through the Dolomites. 34 minutes, 4K, with every camera setting annotated.', type: 'VIDEO', visibility: 'PAY_PER_VIEW', status: 'PUBLISHED', isLocked: true, price: 9.99, currency: 'USD', publishedAt: '2026-12-11T16:00:00Z', media: [vid('m3', IMAGES.dolomites, 2040)], likes: 3120, comments: 96, views: 9800 },
  { id: 'p4', creatorId: 'c-luna', content: 'Followers poll: where should the February workshop be? Faroe Islands, Patagonia or Lofoten? Drop your pick and I will share the shortlist with gear lists for each.', type: 'TEXT', visibility: 'FOLLOWERS', status: 'PUBLISHED', isLocked: true, publishedAt: '2026-12-10T12:00:00Z', media: [], likes: 1904, comments: 642, views: 14200 },
  { id: 'p5', creatorId: 'c-marcus', content: 'Week 4 of the Iron Foundations program — kettlebell complex, full follow-along with form cues at every rep.', type: 'VIDEO', visibility: 'SUBSCRIBERS', status: 'PUBLISHED', isLocked: true, publishedAt: '2026-12-13T05:30:00Z', media: [vid('m5', IMAGES.kettlebell, 1260)], likes: 2410, comments: 133, views: 11020 },
  { id: 'p6', creatorId: 'c-marcus', content: 'Reminder: progress is not linear. Sleep 7+ hours, hit your protein, and show up. Consistency beats intensity every single time.', type: 'TEXT', visibility: 'PUBLIC', status: 'PUBLISHED', isLocked: false, publishedAt: '2026-12-12T09:00:00Z', media: [], likes: 4302, comments: 201, views: 30120 },
  { id: 'p7', creatorId: 'c-aria', content: '"Drift" — finished piece. 41 hours in total. Time-lapse dropping for Insiders on Friday.', type: 'IMAGE', visibility: 'PUBLIC', status: 'PUBLISHED', isLocked: false, publishedAt: '2026-12-13T18:00:00Z', media: [img('m7', IMAGES.jellyfish)], likes: 11280, comments: 504, views: 88210 },
  { id: 'p8', creatorId: 'c-aria', content: 'NEON RONIN — 8K print file + layered PSD + custom brush set used for the glow effects.', type: 'IMAGE', visibility: 'PAY_PER_VIEW', status: 'PUBLISHED', isLocked: true, price: 4.99, currency: 'USD', publishedAt: '2026-12-11T20:00:00Z', media: [img('m8', IMAGES.cyberpunk)], likes: 3980, comments: 141, views: 15400 },
  { id: 'p9', creatorId: 'c-theo', content: 'Brown butter sage agnolotti. The pinch technique is easier than it looks — followers get the dough ratio below.', type: 'IMAGE', visibility: 'FOLLOWERS', status: 'PUBLISHED', isLocked: true, publishedAt: '2026-12-12T17:00:00Z', media: [img('m9', IMAGES.pasta)], likes: 2760, comments: 98, views: 12900 },
  { id: 'p10', creatorId: 'c-theo', content: 'Sunday cook-along menu is up: roasted chicken with schmaltz potatoes, charred greens and a 10-minute pan sauce. Shopping list + timeline for subscribers.', type: 'TEXT', visibility: 'SUBSCRIBERS', status: 'PUBLISHED', isLocked: true, publishedAt: '2026-12-11T11:00:00Z', media: [], likes: 840, comments: 77, views: 4300 },
  { id: 'p11', creatorId: 'c-sienna', content: 'Unreleased demo: "Paper Lanterns" — raw take from last night, just me and the old Tele.', type: 'VIDEO', visibility: 'SUBSCRIBERS', status: 'PUBLISHED', isLocked: true, publishedAt: '2026-12-13T02:00:00Z', media: [vid('m11', IMAGES.guitar, 214)], likes: 6120, comments: 389, views: 24100 },
  { id: 'p12', creatorId: 'c-sienna', content: 'Tour dates for spring are official! Thank you for making this possible — subscribers get presale codes 48 hours early.', type: 'TEXT', visibility: 'PUBLIC', status: 'PUBLISHED', isLocked: false, publishedAt: '2026-12-10T15:00:00Z', media: [], likes: 9840, comments: 712, views: 70200 },
  { id: 'p13', creatorId: 'c-kai', content: 'Director cut + commentary: "Static Bloom" (short film, 18 min). Includes my full color grading LUT pack.', type: 'VIDEO', visibility: 'PAY_PER_VIEW', status: 'PUBLISHED', isLocked: true, price: 14.99, currency: 'USD', publishedAt: '2026-12-12T19:00:00Z', media: [vid('m13', IMAGES.filmset, 1080)], likes: 1720, comments: 64, views: 6900 },
  { id: 'p14', creatorId: 'c-kai', content: 'Location scout from last week. This alley is going to be the opening shot of the next project.', type: 'IMAGE', visibility: 'FOLLOWERS', status: 'PUBLISHED', isLocked: true, publishedAt: '2026-12-09T21:00:00Z', media: [img('m14', IMAGES.tokyo)], likes: 980, comments: 41, views: 5100 },
  { id: 'p15', creatorId: 'c-luna', content: 'Blue hour over Kirkjufell lake — 6-image set with my exact bracketing workflow.', type: 'IMAGE', visibility: 'SUBSCRIBERS', status: 'PUBLISHED', isLocked: true, publishedAt: '2026-12-08T18:00:00Z', media: [img('m15', IMAGES.heroCover)], likes: 4410, comments: 152, views: 18800 },
];

// Creator Studio analytics (demo creator: Luna Vale)
export const EARNINGS_SERIES = [
  { month: 'Jan', subscriptions: 38200, ppv: 6200, subscribers: 8120 },
  { month: 'Feb', subscriptions: 40100, ppv: 5400, subscribers: 8460 },
  { month: 'Mar', subscriptions: 43800, ppv: 7900, subscribers: 8910 },
  { month: 'Apr', subscriptions: 45200, ppv: 6800, subscribers: 9240 },
  { month: 'May', subscriptions: 48900, ppv: 9100, subscribers: 9780 },
  { month: 'Jun', subscriptions: 52300, ppv: 8400, subscribers: 10210 },
  { month: 'Jul', subscriptions: 55100, ppv: 11200, subscribers: 10650 },
  { month: 'Aug', subscriptions: 57800, ppv: 10100, subscribers: 11020 },
  { month: 'Sep', subscriptions: 59400, ppv: 12600, subscribers: 11380 },
  { month: 'Oct', subscriptions: 62700, ppv: 13900, subscribers: 11790 },
  { month: 'Nov', subscriptions: 65900, ppv: 12800, subscribers: 12140 },
  { month: 'Dec', subscriptions: 68400, ppv: 15200, subscribers: 12480 },
];

export const VISIBILITY_META: Record<PostVisibility, { label: string; short: string; className: string; description: string }> = {
  PUBLIC: { label: 'Public', short: 'Free', className: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30', description: 'Anyone can view' },
  FOLLOWERS: { label: 'Followers', short: 'Followers', className: 'bg-sky-500/15 text-sky-300 border-sky-400/30', description: 'Free for followers' },
  SUBSCRIBERS: { label: 'Subscribers', short: 'Subscriber', className: 'bg-violet-500/20 text-violet-200 border-violet-400/40', description: 'Paid subscribers only' },
  PAY_PER_VIEW: { label: 'Pay-per-view', short: 'PPV', className: 'bg-amber-500/15 text-amber-300 border-amber-400/30', description: 'One-time unlock' },
};

export const CRM_SUBSCRIBE_URL = 'https://famous.ai/api/crm/6b1f76e0aee8c5546ca5c63a/subscribe';

// Runtime registry: authenticated-user profiles are mirrored here so profile pages,
// cards and the feed can resolve creators that are not part of the static demo data.
const runtimeCreators: Record<string, Creator> = {};
const runtimeTiers: Record<string, SubscriptionTier[]> = {};

const buildTiersFor = (creatorId: string, base = 6): SubscriptionTier[] =>
  TIER_TEMPLATE.map((t, i) => ({
    id: `t-${creatorId}-${i}`,
    creatorId,
    name: t.name,
    description: t.description,
    price: +(base * t.mult - 0.01).toFixed(2),
    currency: 'USD',
    billingDays: 30,
    isActive: true,
    benefits: t.benefits,
    highlight: t.highlight,
  }));

export const registerCreator = (c: Creator) => {
  runtimeCreators[c.id] = c;
  if (!runtimeTiers[c.id]) runtimeTiers[c.id] = buildTiersFor(c.id);
};
export const unregisterCreator = (id: string) => { delete runtimeCreators[id]; };

export const getCreator = (id: string): Creator =>
  CREATORS.find((c) => c.id === id) || runtimeCreators[id] || {
    id, username: 'unknown', displayName: 'Unknown creator', bio: '', avatar: IMAGES.luna,
    cover: IMAGES.heroCover, category: 'Creator', location: '', followers: 0, subscribers: 0, verified: false, roles: ['CREATOR'],
  };
export const getTiersForCreator = (id: string) => {
  const stat = TIERS.filter((t) => t.creatorId === id && t.isActive);
  if (stat.length) return stat;
  return runtimeTiers[id] || buildTiersFor(id);
};
export const getTier = (id: string) => TIERS.find((t) => t.id === id) || Object.values(runtimeTiers).flat().find((t) => t.id === id);
