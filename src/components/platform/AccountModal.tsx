import { useEffect, useState } from 'react';
import { Crown, Loader2, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { usePlatform } from '@/context/PlatformContext';
import Modal from './Modal';

const input =
  'h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 text-sm text-white placeholder:text-white/30 focus:border-violet-500/60 focus:outline-none focus:ring-2 focus:ring-violet-500/20';

export default function AccountModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { profile, updateProfile, toggleCreator, signOut } = useAuth();
  const { navigate } = usePlatform();
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [avatar, setAvatar] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) { setDisplayName(profile.display_name || ''); setBio(profile.bio || ''); setAvatar(profile.avatar_url || ''); }
  }, [profile, open]);

  if (!profile) return null;

  const save = async () => {
    setSaving(true);
    try {
      await updateProfile({ display_name: displayName.trim(), bio: bio.trim(), avatar_url: avatar.trim() });
      toast.success('Profile updated');
      onClose();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not save');
    } finally {
      setSaving(false);
    }
  };

  const onToggleCreator = async () => {
    try {
      await toggleCreator();
      toast.success(profile.is_creator ? 'Creator mode turned off' : 'Creator mode on — your Studio is unlocked!');
    } catch { toast.error('Could not update role'); }
  };

  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-md">
      <div className="p-7 sm:p-8">
        <h2 className="text-2xl font-bold text-white">Account settings</h2>
        <div className="mt-6 flex items-center gap-4">
          <img src={avatar || profile.avatar_url} alt="" className="h-16 w-16 rounded-2xl object-cover ring-2 ring-violet-500/40" />
          <div className="text-sm">
            <div className="font-semibold text-white">@{profile.username}</div>
            <div className="text-white/45">{profile.email}</div>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-white/55">Display name</label>
            <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} className={input} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-white/55">Avatar URL</label>
            <input value={avatar} onChange={(e) => setAvatar(e.target.value)} className={input} placeholder="https://…" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-white/55">Bio</label>
            <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} maxLength={1000} className={`${input} h-auto resize-none py-2.5`} placeholder="Tell fans about yourself…" />
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-violet-500/25 bg-violet-500/[0.07] p-4">
          <div className="flex items-start gap-3">
            <Crown className="mt-0.5 h-5 w-5 text-violet-300" />
            <div className="flex-1">
              <div className="font-semibold text-white">Creator mode</div>
              <p className="text-xs text-white/55">{profile.is_creator ? 'Your Creator Studio and public profile are active.' : 'Become a creator to unlock your own Studio, tiers and paywalls.'}</p>
            </div>
            <button
              onClick={onToggleCreator}
              className={`relative h-6 w-11 shrink-0 rounded-full transition ${profile.is_creator ? 'bg-violet-600' : 'bg-white/15'}`}
              aria-label="Toggle creator mode"
            >
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${profile.is_creator ? 'left-[22px]' : 'left-0.5'}`} />
            </button>
          </div>
          {profile.is_creator && (
            <button onClick={() => { onClose(); navigate({ name: 'studio' }); }} className="mt-3 w-full rounded-xl bg-violet-600 py-2 text-sm font-semibold text-white hover:bg-violet-500">
              Open Creator Studio
            </button>
          )}
        </div>

        <div className="mt-6 flex gap-2">
          <button onClick={() => { signOut(); onClose(); toast('Signed out'); }} className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-white/80 hover:bg-white/5">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
          <button onClick={save} disabled={saving} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white py-2.5 text-sm font-semibold text-[#121212] hover:bg-white/90 disabled:opacity-70">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save changes'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
