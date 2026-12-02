'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
export function AdminLogin() {
  const [error, setError] = useState(''), [busy, setBusy] = useState(false), [signedIn, setSignedIn] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage is only available after hydration.
  useEffect(() => { setSignedIn(Boolean(sessionStorage.getItem('dalalnama-admin-token'))); }, []);
  async function submit(e: React.FormEvent<HTMLFormElement>) { e.preventDefault(); setBusy(true); setError(''); const form = new FormData(e.currentTarget); const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false, autoRefreshToken: false } }); const { data, error } = await client.auth.signInWithPassword({ email: String(form.get('email')), password: String(form.get('password')) }); const roles = data.user?.app_metadata?.roles; const isAdmin = data.user?.app_metadata?.role === 'admin' || (Array.isArray(roles) && roles.includes('admin')); if (error || !isAdmin || !data.session) { await client.auth.signOut(); setError('সাইন ইন করা যায়নি। অনুমোদিত অ্যাডমিন অ্যাকাউন্ট যাচাই করুন।'); } else { sessionStorage.setItem('dalalnama-admin-token', data.session.access_token); location.reload(); } setBusy(false); }
  if (signedIn) return null;
  return <form onSubmit={submit} className="card" style={{ maxWidth: 460, padding: 27, margin: '30px auto' }}><h2 style={{ marginTop: 0 }}>অ্যাডমিন সাইন ইন</h2><label className="label" htmlFor="email">ইমেইল</label><input required id="email" name="email" type="email" className="field" /><label className="label" htmlFor="password" style={{ marginTop: 15 }}>পাসওয়ার্ড</label><input required id="password" name="password" type="password" className="field" />{error && <p role="alert" style={{ color: '#a63f32' }}>{error}</p>}<button className="btn btn-primary" disabled={busy} style={{ marginTop: 17 }}>{busy ? 'যাচাই হচ্ছে…' : 'সাইন ইন করুন'}</button></form>;
}
