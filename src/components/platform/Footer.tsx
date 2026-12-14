import { useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { usePlatform, type View } from '@/context/PlatformContext';
import { isValidEmail, subscribeToCRM } from '@/lib/crm';
import { Logo } from './Navigation';

export default function Footer() {
  const p = usePlatform();
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [smsOptIn, setSmsOptIn] = useState(true);
  const [status, setStatus] = useState<'idle' | 'loading' | 'done'>('idle');
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!isValidEmail(email)) return setError('Please enter a valid email.');
    setStatus('loading');
    try {
      await subscribeToCRM({ email, phone, smsOptIn, source: 'footer-signup', tags: ['newsletter', 'footer-signup', 'creator-digest'] });
      setStatus('done');
      setEmail(''); setPhone('');
      toast.success("You're on the list!");
    } catch {
      setStatus('idle');
      setError('Something went wrong. Please try again.');
    }
  };

  const go = (v: View) => () => p.navigate(v);
  const info = (title: string) => () => toast(title, { description: 'This page is coming soon.' });

  const cols: { title: string; links: [string, () => void][] }[] = [
    { title: 'Discover', links: [['Home feed', go({ name: 'home' })], ['Explore creators', go({ name: 'explore' })], ['Featured: Luna Vale', go({ name: 'creator', id: 'c-luna' })], ['Trending: Aria Chen', go({ name: 'creator', id: 'c-aria' })]] },
    { title: 'For fans', links: [['My subscriptions', go({ name: 'library' })], ['Purchases', go({ name: 'library' })], ['Saved posts', go({ name: 'library' })], ['Help center', info('Help center')]] },
    { title: 'For creators', links: [['Creator Studio', go({ name: 'studio' })], ['Pricing & payouts', go({ name: 'studio' })], ['Creator guidelines', info('Creator guidelines')], ['Brand assets', info('Brand assets')]] },
    { title: 'Company', links: [['About', info('About Velvet')], ['Careers', info('Careers')], ['Privacy', info('Privacy policy')], ['Terms', info('Terms of service')]] },
  ];

  return (
    <footer className="mt-20 border-t border-white/[0.06] bg-[#0E0E10]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-8 lg:grid-cols-[1.3fr_2fr]">
        <div>
          <Logo onClick={go({ name: 'home' })} />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/50">The membership platform for creators who want to own their audience. Get the weekly digest of rising creators and exclusive drops.</p>
          {status === 'done' ? (
            <div className="mt-5 flex items-center gap-2 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
              <CheckCircle2 className="h-4 w-4" /> Subscribed — check your inbox.
              <button onClick={() => setStatus('idle')} className="ml-auto text-xs underline">Add another</button>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-5 max-w-sm space-y-2">
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" aria-label="Email address" className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 text-sm text-white placeholder:text-white/30 focus:border-violet-500/60 focus:outline-none" />
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone number (optional)" aria-label="Phone number (optional)" className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 text-sm text-white placeholder:text-white/30 focus:border-violet-500/60 focus:outline-none" />
              <label className="flex cursor-pointer items-start gap-2 text-xs text-white/45">
                <input type="checkbox" checked={smsOptIn} onChange={(e) => setSmsOptIn(e.target.checked)} className="mt-0.5 h-4 w-4 accent-violet-600" />
                Text me updates. Msg &amp; data rates may apply. Reply STOP to unsubscribe.
              </label>
              {error && <p className="text-xs text-rose-300">{error}</p>}
              <button type="submit" disabled={status === 'loading'} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-violet-600 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-70">
                {status === 'loading' ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Subscribe to the digest'}
              </button>
            </form>
          )}
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {cols.map((c) => (
            <div key={c.title}>
              <h4 className="text-sm font-semibold text-white">{c.title}</h4>
              <ul className="mt-4 space-y-2.5">
                {c.links.map(([label, fn]) => (
                  <li key={label}><button onClick={fn} className="text-left text-sm text-white/50 transition hover:text-white">{label}</button></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-white/[0.05] px-4 py-6 pb-24 text-center text-xs text-white/35 sm:px-8 lg:pb-6">
        © {new Date().getFullYear()} Velvet Media Inc. All rights reserved. Payments processed securely by our provider — card data never touches our servers.
      </div>
    </footer>
  );
}
