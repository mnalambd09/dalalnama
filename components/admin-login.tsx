'use client';
import { useEffect, useState } from 'react';
import { classifyAdminSignIn, isAdminUser } from '@/lib/admin-auth.mjs';
import { getSupabaseBrowserClient } from '@/lib/supabase-browser';
export function AdminLogin() {
  const [error, setError] = useState(''), [busy, setBusy] = useState(false), [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    let active = true;
    sessionStorage.removeItem('dalalnama-admin-token');
    void Promise.resolve().then(() => {
      const client = getSupabaseBrowserClient();
      return client.auth.getUser().then(async ({ data, error: authError }) => {
        const authorized = !authError && isAdminUser(data.user);
        if (!authorized) await client.auth.signOut().catch(() => undefined);
        if (active) setSignedIn(authorized);
      });
    }).catch(() => { if (active) setSignedIn(false); });
    return () => { active = false; };
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const form = new FormData(e.currentTarget);
    try {
      const client = getSupabaseBrowserClient();
      const { data, error: authError } = await client.auth.signInWithPassword({
        email: String(form.get('email')),
        password: String(form.get('password')),
      });
      const failure = classifyAdminSignIn({ error: authError, user: data.user, session: data.session });
      if (failure !== 'ok') {
        console.warn('[admin-login] sign-in rejected', { reason: failure });
        await client.auth.signOut().catch(() => undefined);
        setError('সাইন ইন করা যায়নি। অনুমোদিত অ্যাডমিন অ্যাকাউন্ট যাচাই করুন।');
        return;
      }
      location.reload();
    } catch {
      console.warn('[admin-login] sign-in failed', { reason: 'unexpected' });
      setError('সাইন ইন করা যায়নি। অনুমোদিত অ্যাডমিন অ্যাকাউন্ট যাচাই করুন।');
    } finally {
      setBusy(false);
    }
  }
  if (signedIn) return null;
  return <form onSubmit={submit} className="card" style={{ maxWidth: 460, padding: 27, margin: '30px auto' }}><h2 style={{ marginTop: 0 }}>অ্যাডমিন সাইন ইন</h2><label className="label" htmlFor="email">ইমেইল</label><input required id="email" name="email" type="email" className="field" /><label className="label" htmlFor="password" style={{ marginTop: 15 }}>পাসওয়ার্ড</label><input required id="password" name="password" type="password" className="field" />{error && <p role="alert" style={{ color: '#a63f32' }}>{error}</p>}<button className="btn btn-primary" disabled={busy} style={{ marginTop: 17 }}>{busy ? 'যাচাই হচ্ছে…' : 'সাইন ইন করুন'}</button></form>;
}
