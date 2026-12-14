import { CRM_SUBSCRIBE_URL } from '@/data/platform';

export interface CrmPayload {
  email: string;
  name?: string;
  phone?: string;
  smsOptIn?: boolean;
  source: string;
  tags: string[];
}

export const isValidEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

export async function subscribeToCRM({ email, name, phone, smsOptIn, source, tags }: CrmPayload) {
  const res = await fetch(CRM_SUBSCRIBE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: email.trim(),
      name: name?.trim() || undefined,
      phone: phone?.trim() || undefined,
      sms_opt_in: smsOptIn === true,
      source,
      tags,
    }),
  });
  if (!res.ok) throw new Error('Subscription failed');
  return res;
}
