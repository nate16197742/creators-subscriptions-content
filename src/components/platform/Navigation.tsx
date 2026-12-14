import { useState } from 'react';
import { Home, Compass, Library, LayoutDashboard, Sparkles, LogIn, PenSquare, Settings } from 'lucide-react';
import { usePlatform, type View } from '@/context/PlatformContext';
import { CREATORS } from '@/data/platform';
import AccountModal from './AccountModal';

const NAV: { view: View; label: string; icon: React.ElementType }[] = [
  { view: { name: 'home' }, label: 'Home', icon: Home },
  { view: { name: 'explore' }, label: 'Explore', icon: Compass },
  { view: { name: 'library' }, label: 'My Library', icon: Library },
  { view: { name: 'studio' }, label: 'Creator Studio', icon: LayoutDashboard },
];

export function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <button onClick={onClick} className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 shadow-lg shadow-violet-900/50">
        <Sparkles className="h-5 w-5 text-white" />
      </span>
      <span className="text-xl font-extrabold tracking-tight text-white">Velvet</span>
    </button>
  );
}

const initials = (name: string) => name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

export function Sidebar() {
  const p = usePlatform();
  const [account, setAccount] = useState(false);
  const subs = CREATORS.filter((c) => p.activeSubFor(c.id) || p.isFollowing(c.id));

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/[0.06] bg-[#0E0E10] px-4 py-6 lg:flex">
      <div className="px-2"><Logo onClick={() => p.navigate({ name: 'home' })} /></div>
      <nav className="mt-8 space-y-1">
        {NAV.map((n) => {
          const active = p.view.name === n.view.name;
          return (
            <button
              key={n.label}
              onClick={() => p.navigate(n.view)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                active ? 'bg-violet-600/15 text-white' : 'text-white/55 hover:bg-white/[0.04] hover:text-white'
              }`}
            >
              <n.icon className={`h-5 w-5 ${active ? 'text-violet-400' : ''}`} />
              {n.label}
              {n.view.name === 'studio' && <span className="ml-auto rounded-md bg-violet-600/25 px-1.5 py-0.5 text-[10px] font-bold text-violet-300">PRO</span>}
            </button>
          );
        })}
      </nav>
      <button
        onClick={() => p.requireAuth(() => p.navigate({ name: 'studio' }))}
        className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-violet-600 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500"
      >
        <PenSquare className="h-4 w-4" /> New post
      </button>

      <div className="mt-8 px-3 text-[11px] font-semibold uppercase tracking-wider text-white/35">Following</div>
      <div className="mt-2 flex-1 space-y-0.5 overflow-y-auto">
        {subs.length === 0 && <p className="px-3 py-2 text-xs text-white/35">Follow creators to see them here.</p>}
        {subs.map((c) => (
          <button
            key={c.id}
            onClick={() => p.navigate({ name: 'creator', id: c.id })}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm transition hover:bg-white/[0.04] ${p.view.name === 'creator' && p.view.id === c.id ? 'bg-white/[0.05] text-white' : 'text-white/65'}`}
          >
            <img src={c.avatar} alt="" className="h-7 w-7 rounded-full object-cover" />
            <span className="truncate">{c.displayName}</span>
            {p.activeSubFor(c.id) && <span className="ml-auto h-2 w-2 rounded-full bg-violet-500" title="Subscribed" />}
          </button>
        ))}
      </div>

      {p.isAuthed ? (
        <button onClick={() => setAccount(true)} className="mt-4 flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3 text-left transition hover:bg-white/[0.05]">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 text-sm font-bold text-white">{initials(p.viewer.displayName)}</div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold text-white">{p.viewer.displayName}</div>
            <div className="truncate text-xs text-white/40">@{p.viewer.username}</div>
          </div>
          <Settings className="h-4 w-4 text-white/40" />
        </button>
      ) : (
        <button onClick={p.openAuth} className="mt-4 flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] py-3 text-sm font-semibold text-white transition hover:bg-white/[0.08]">
          <LogIn className="h-4 w-4" /> Sign in / Sign up
        </button>
      )}
      <AccountModal open={account} onClose={() => setAccount(false)} />
    </aside>
  );
}

export function MobileTopBar() {
  const p = usePlatform();
  const [account, setAccount] = useState(false);
  return (
    <header className="sticky top-0 z-40 flex items-center justify-between border-b border-white/[0.06] bg-[#121212]/85 px-4 py-3 backdrop-blur-xl lg:hidden">
      <Logo onClick={() => p.navigate({ name: 'home' })} />
      {p.isAuthed ? (
        <button onClick={() => setAccount(true)} className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 text-sm font-bold text-white">
          {initials(p.viewer.displayName)}
        </button>
      ) : (
        <button onClick={p.openAuth} className="flex items-center gap-1.5 rounded-full bg-violet-600 px-3.5 py-1.5 text-sm font-semibold text-white">
          <LogIn className="h-4 w-4" /> Sign in
        </button>
      )}
      <AccountModal open={account} onClose={() => setAccount(false)} />
    </header>
  );
}

export function MobileBottomNav() {
  const p = usePlatform();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-white/[0.08] bg-[#0E0E10]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
      {NAV.map((n) => {
        const active = p.view.name === n.view.name;
        return (
          <button key={n.label} onClick={() => p.navigate(n.view)} className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium ${active ? 'text-violet-400' : 'text-white/50'}`}>
            <n.icon className="h-5 w-5" />
            {n.label.replace('Creator ', '').replace('My ', '')}
          </button>
        );
      })}
    </nav>
  );
}
