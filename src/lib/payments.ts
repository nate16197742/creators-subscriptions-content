// Stripe Checkout client. The payment API runs as a Cloudflare Worker and holds
// the Stripe secret key. The site never sees or stores card details.

const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {};

export const PAYMENTS_API_URL = (env.VITE_PAYMENTS_API_URL || 'https://terrohub-payments-88dtbm.freebuff.site').replace(/\/+$/, '');

export interface StartCheckoutInput {
  kind: 'subscription' | 'ppv';
  tierId?: string;
  postId?: string;
  email: string;
}

export interface VerifyResult {
  paid: boolean;
  paymentStatus: string;
  sessionStatus: string;
  mode: string;
  kind: 'subscription' | 'ppv' | '';
  tierId: string;
  postId: string;
  creatorId: string;
  creatorName: string;
  tierName: string;
  subscriptionId: string;
  customerEmail: string;
  amountTotal: number | null;
  currency: string;
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${PAYMENTS_API_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('Cannot reach the payment server. Please try again.');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error((data && typeof data.error === 'string' && data.error) || 'Payment request failed. Please try again.');
  return data as T;
}

/** Creates a Stripe Checkout Session and sends the browser to Stripe's secure page. */
export async function startCheckout(input: StartCheckoutInput): Promise<void> {
  const data = await postJson<{ url?: string }>('/api/checkout', input);
  if (!data || !data.url) throw new Error('Could not start payment. Please try again.');
  window.location.assign(data.url);
}

/** Asks the payment server to confirm with Stripe that a Checkout Session is paid. */
export async function verifyCheckout(sessionId: string): Promise<VerifyResult> {
  let res: Response;
  try {
    res = await fetch(`${PAYMENTS_API_URL}/api/verify?session_id=${encodeURIComponent(sessionId)}`);
  } catch {
    throw new Error('Cannot reach the payment server to confirm your payment.');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error((data && typeof data.error === 'string' && data.error) || 'Could not confirm your payment.');
  return data as VerifyResult;
}

/** Cancels a real Stripe subscription (at period end, or immediately). */
export async function cancelStripeSubscription(subscriptionId: string, immediate = false): Promise<void> {
  await postJson('/api/cancel-subscription', { subscriptionId, immediate });
}

/** Turns auto-renew back on for a real Stripe subscription. */
export async function resumeStripeSubscription(subscriptionId: string): Promise<void> {
  await postJson('/api/resume-subscription', { subscriptionId });
}
