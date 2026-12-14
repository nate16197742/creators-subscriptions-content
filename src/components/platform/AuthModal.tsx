import { useState } from 'react';
import { AtSign, Loader2, Lock, Mail, Sparkles, User } from 'lucide-react';
import { toast } from 'sonner';
import { usePlatform } from '@/context/PlatformContext';
import { useAuth } from '@/context/AuthContext';
import { isValidEmail } from '@/lib/crm';
import Modal from './Modal';

const input =
  'h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] pl-10 pr-3.5 text-sm text-white placeholder:text-white/30 focus:border-violet-500/60 focus:outline-none focus:ring-2 focus:ring-violet-500/20';

export default function AuthModal() {
  const { authOpen, closeAuth } = usePlatform();
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const reset = () => { setError(''); setPassword(''); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!isValidEmail(email)) return setError('Please enter a valid email.');
    if (password.length < 6) return setError('Password must be at least 6 characters.');
    if (mode === 'up' && username.trim().length < 3) return setError('Choose a username (3+ characters).');
    setLoading(true);
    try {
      if (mode === 'in') {
        await signIn(email, password);
        toast.success('Welcome back!');
      } else {
        await signUp({ email, password, username, displayName });
        toast.success('Account created — welcome to Velvet!');
      }
      closeAuth();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={authOpen} onClose={closeAuth} maxWidth="max-w-md">
      <div className="p-7 sm:p-8">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600"><Sparkles className="h-5 w-5 text-white" /></span>
          <span className="text-xl font-extrabold text-white">Velvet</span>
        </div>
        <h2 className="mt-6 text-2xl font-bold text-white">{mode === 'in' ? 'Welcome back' : 'Create your account'}</h2>
        <p className="mt-1 text-sm text-white/50">{mode === 'in' ? 'Sign in to subscribe, unlock and manage your memberships.' : 'Join Velvet to follow creators and unlock exclusive content.'}</p>

        <form onSubmit={submit} className="mt-6 space-y-3">
          {mode === 'up' && (
            <>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
                <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} className={input} placeholder="Display name" />
              </div>
              <div className="relative">
                <AtSign className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
                <input value={username} onChange={(e) => setUsername(e.target.value)} className={input} placeholder="Username" autoCapitalize="none" />
              </div>
            </>
          )}
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} placeholder="Email address" autoComplete="email" />
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={input} placeholder="Password" autoComplete={mode === 'in' ? 'current-password' : 'new-password'} />
          </div>
          {error && <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-300">{error}</p>}
          <button type="submit" disabled={loading} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-violet-600 font-semibold text-white transition hover:bg-violet-500 disabled:opacity-70">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : mode === 'in' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-white/50">
          {mode === 'in' ? "Don't have an account?" : 'Already have an account?'}{' '}
          <button onClick={() => { setMode(mode === 'in' ? 'up' : 'in'); reset(); }} className="font-semibold text-violet-400 hover:underline">
            {mode === 'in' ? 'Sign up' : 'Sign in'}
          </button>
        </p>
      </div>
    </Modal>
  );
}
