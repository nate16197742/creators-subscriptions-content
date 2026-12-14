import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { registerCreator, unregisterCreator, IMAGES, type Creator } from '@/data/platform';

export interface Profile {
  id: string;
  email: string;
  username: string;
  display_name: string;
  bio: string;
  avatar_url: string;
  is_creator: boolean;
}

interface AuthCtx {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  signUp: (p: { email: string; password: string; username: string; displayName: string }) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (patch: Partial<Profile>) => Promise<void>;
  toggleCreator: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);

const AVATARS = [IMAGES.luna, IMAGES.marcus, IMAGES.aria, IMAGES.theo, IMAGES.sienna, IMAGES.kai];

// Mirror a profile into the in-memory creator registry so profile pages / cards resolve.
export const profileToCreator = (p: Profile): Creator => ({
  id: p.id,
  username: p.username,
  displayName: p.display_name || p.username,
  bio: p.bio || 'Creator on Velvet.',
  avatar: p.avatar_url || AVATARS[0],
  cover: IMAGES.heroCover,
  category: 'Creator',
  location: 'On Velvet',
  followers: 0,
  subscribers: 0,
  verified: false,
  roles: p.is_creator ? ['CREATOR'] : ['SUBSCRIBER'],
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (userId: string, email: string) => {
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
    if (data) {
      const prof = data as Profile;
      setProfile(prof);
      registerCreator(profileToCreator(prof));
      return prof;
    }
    return null;
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session?.user) {
        loadProfile(data.session.user.id, data.session.user.email || '').finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      if (s?.user) loadProfile(s.user.id, s.user.email || '');
      else { setProfile(null); }
    });
    return () => sub.subscription.unsubscribe();
  }, [loadProfile]);

  const signUp: AuthCtx['signUp'] = async ({ email, password, username, displayName }) => {
    const clean = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (clean.length < 3) throw new Error('Username must be at least 3 characters (letters, numbers, underscore).');
    const { count } = await supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('username', clean);
    if (count && count > 0) throw new Error('That username is already taken.');
    const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
    if (error) throw new Error(error.message);
    const user = data.user;
    if (!user) throw new Error('Could not create account.');
    const prof = { id: user.id, email: email.trim(), username: clean, display_name: displayName.trim() || clean, bio: '', avatar_url: AVATARS[Math.floor(Math.random() * AVATARS.length)], is_creator: false };
    const { error: pErr } = await supabase.from('profiles').insert(prof);
    if (pErr) throw new Error(pErr.message);
    setProfile(prof as Profile);
    registerCreator(profileToCreator(prof as Profile));
  };

  const signIn: AuthCtx['signIn'] = async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw new Error(error.message);
  };

  const signOut = async () => {
    if (profile) unregisterCreator(profile.id);
    await supabase.auth.signOut();
    setProfile(null);
  };

  const updateProfile: AuthCtx['updateProfile'] = async (patch) => {
    if (!profile) return;
    const { error } = await supabase.from('profiles').update(patch).eq('id', profile.id);
    if (error) throw new Error(error.message);
    const next = { ...profile, ...patch };
    setProfile(next);
    registerCreator(profileToCreator(next));
  };

  const toggleCreator = async () => {
    if (!profile) return;
    await updateProfile({ is_creator: !profile.is_creator });
  };

  return (
    <Ctx.Provider value={{ session, profile, loading, signUp, signIn, signOut, updateProfile, toggleCreator }}>
      {children}
    </Ctx.Provider>
  );
};

export const useAuth = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAuth must be used inside AuthProvider');
  return c;
};
