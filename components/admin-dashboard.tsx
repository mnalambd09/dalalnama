'use client';
import { useEffect, useState } from 'react';
import { Trash2, RotateCcw, ShieldAlert, Search } from 'lucide-react';
import { arrayOf, fetchApiObject, isRecord } from '@/lib/client-api.mjs';
import { getSupabaseBrowserClient } from '@/lib/supabase-browser';

type ContentRow = { id: string; name?: string; display_name?: string; body?: string; description?: string; status?: string; deleted_at?: string | null; phone_number?: string; district?: string; created_at?: string };
type ReportRow = { id: string; content_id: string; content_type: 'complaint' | 'comment'; reason: string; details: string | null; created_at: string; content: ContentRow | null };
type Data = { stats: { complaints: number; comments: number; reports: number }; reported: ReportRow[]; trash: ContentRow[]; complaints: ContentRow[]; comments: ContentRow[] };
function isContentRow(value: unknown): value is ContentRow {
  return isRecord(value) && typeof value.id === 'string';
}
function isReportRow(value: unknown): value is ReportRow {
  if (!isRecord(value)) return false;
  return typeof value.id === 'string' && typeof value.content_id === 'string'
    && (value.content_type === 'complaint' || value.content_type === 'comment')
    && typeof value.reason === 'string' && typeof value.created_at === 'string'
    && (value.details === null || typeof value.details === 'string')
    && (value.content === null || isContentRow(value.content));
}
function normalizeDashboard(value: Record<string, unknown>): Data {
  const stats = isRecord(value.stats) ? value.stats : {};
  const numberOrZero = (entry: unknown) => typeof entry === 'number' && Number.isFinite(entry) ? entry : 0;
  return {
    stats: { complaints: numberOrZero(stats.complaints), comments: numberOrZero(stats.comments), reports: numberOrZero(stats.reports) },
    reported: arrayOf(value.reported, isReportRow),
    trash: arrayOf(value.trash, isContentRow),
    complaints: arrayOf(value.complaints, isContentRow),
    comments: arrayOf(value.comments, isContentRow),
  };
}

export function AdminDashboard() {
  const [data, setData] = useState<Data | null>(null), [error, setError] = useState(''), [query, setQuery] = useState(''), [ready, setReady] = useState(false);
  async function load(search = '') {
    try {
      const client = getSupabaseBrowserClient();
      const { data: { session }, error: sessionError } = await client.auth.getSession();
      if (sessionError || !session) {
        setData(null);
        setError('');
        return;
      }
      const suffix = search ? `?q=${encodeURIComponent(search)}` : '';
      const payload = await fetchApiObject(`/api/admin${suffix}`, { headers: { Authorization: `Bearer ${session.access_token}` } });
      setData(normalizeDashboard(payload)); setError('');
    } catch (error) {
      setError(error instanceof Error ? error.message : 'ড্যাশবোর্ড লোড করা যায়নি।');
    } finally {
      setReady(true);
    }
  }
  // eslint-disable-next-line react-hooks/set-state-in-effect -- The dashboard needs a fresh authenticated GET after hydration.
  useEffect(() => { void load(); }, []);
  async function action(kind: 'delete' | 'restore', id: string, permanent = false) {
    const expected = kind === 'restore' ? 'RESTORE' : permanent ? 'PERMANENT' : 'DELETE';
    if (prompt(kind === 'restore' ? 'কনটেন্ট ফিরিয়ে আনতে RESTORE লিখুন' : permanent ? 'স্থায়ীভাবে মুছতে PERMANENT লিখুন' : 'কনটেন্ট মুছতে DELETE লিখুন') !== expected) return;
    const token = sessionStorage.getItem('dalalnama-admin-token');
    try {
      await fetchApiObject('/api/admin', { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token || ''}` }, body: JSON.stringify({ action: kind, id, permanent }) });
      await load(query);
    } catch (error) { setError(error instanceof Error ? error.message : 'পরিবর্তন করা যায়নি'); }
  }
  async function signOut() {
    await getSupabaseBrowserClient().auth.signOut();
    sessionStorage.removeItem('dalalnama-admin-token');
    location.reload();
  }
  if (error && !data) return <div role="alert" className="card" style={{ padding: 25, color: '#a63f32' }}>{error}<p><button className="btn btn-secondary" onClick={signOut}>সাইন আউট</button></p></div>;
  if (!ready) return <div className="card" style={{ padding: 25 }}>ড্যাশবোর্ড লোড হচ্ছে…</div>;
  if (!data) return null;
  const searchable = [...data.complaints.map(row => ({ ...row, kind: 'অভিযোগ' })), ...data.comments.map(row => ({ ...row, name: row.display_name, kind: 'মন্তব্য' }))];
  const matches = searchable.filter(row => `${row.name || ''} ${row.phone_number || ''} ${row.district || ''} ${row.body || ''}`.toLowerCase().includes(query.toLowerCase()));
  return <div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }} className="stats-grid">{[['অভিযোগ', data.stats.complaints], ['মন্তব্য', data.stats.comments], ['অমীমাংসিত রিপোর্ট', data.stats.reports]].map(([label, value]) => <div className="card" key={String(label)} style={{ padding: 21 }}><div className="muted">{label}</div><b style={{ fontSize: 30 }}>{value}</b></div>)}</div>
    <h2 style={{ marginTop: 32 }}>অভিযোগ ও মন্তব্য খুঁজুন</h2><div style={{ position: 'relative', display: 'flex', gap: 8 }}><Search size={18} style={{ position: 'absolute', left: 13, top: 16 }} /><input className="field" value={query} onChange={e => setQuery(e.target.value)} style={{ paddingLeft: 40 }} placeholder="নাম, ফোন, জেলা বা মন্তব্য" /><button className="btn btn-primary" onClick={() => void load(query)}>খুঁজুন</button></div>{matches.slice(0, 50).map(row => <div className="card" key={`${row.kind}-${row.id}`} style={{ padding: 15, marginTop: 8, display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}><span><b>{row.kind}: {row.name}</b> · {row.phone_number || row.district || ''} {row.status === 'hidden' ? '· সাময়িক লুকানো' : ''}<br />{row.body?.slice(0, 180)}</span><button className="btn btn-secondary" onClick={() => void action('delete', row.id)}><Trash2 size={16} /> সরান</button></div>)}
    <h2 style={{ marginTop: 32 }}>রিপোর্ট হওয়া কনটেন্ট</h2><p className="muted">একটি কনটেন্ট তিনজন আলাদা রিপোর্টারের রিপোর্ট পেলে সাময়িকভাবে লুকানো হয়। অ্যাডমিন পরীক্ষা করে ফিরিয়ে আনতে বা সরাতে পারেন।</p>{data.reported.length ? data.reported.map(row => <div className="card" key={row.id} style={{ padding: 16, margin: '9px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}><span><ShieldAlert size={16} /> {row.content_type === 'complaint' ? 'অভিযোগ' : 'মন্তব্য'} · {row.reason} · {row.content?.status === 'hidden' ? 'সাময়িক লুকানো' : 'প্রকাশিত'}<br /><small>{row.content?.name || row.content?.display_name || 'কনটেন্ট অনুপস্থিত'}: {(row.content?.description || row.content?.body || '').slice(0, 180)}</small>{row.details && <><br /><small>রিপোর্টের বিবরণ: {row.details}</small></>}</span><div style={{ display: 'flex', gap: 8 }}>{row.content?.status === 'hidden' && !row.content.deleted_at && <button className="btn btn-secondary" onClick={() => void action('restore', row.content_id)}><RotateCcw size={16} /> ফিরিয়ে আনুন</button>}<button className="btn btn-secondary" onClick={() => void action('delete', row.content_id)}><Trash2 size={16} /> সরান</button></div></div>) : <p className="muted">কোনো অমীমাংসিত রিপোর্ট নেই।</p>}
    <h2 style={{ marginTop: 32 }}>ট্র্যাশ</h2>{data.trash.length ? data.trash.map(row => <div className="card" key={row.id} style={{ padding: 16, margin: '9px 0', display: 'flex', justifyContent: 'space-between', gap: 12 }}><span>{row.name || row.display_name || row.id} · {new Date(row.deleted_at || '').toLocaleDateString('bn-BD')}</span><div style={{ display: 'flex', gap: 8 }}><button className="btn btn-secondary" onClick={() => void action('restore', row.id)}><RotateCcw size={16} /> ফিরিয়ে আনুন</button><button className="btn btn-secondary" onClick={() => void action('delete', row.id, true)}><Trash2 size={16} /> স্থায়ীভাবে মুছুন</button></div></div>) : <p className="muted">ট্র্যাশ খালি।</p>}
    {error && <p role="alert" style={{ color: '#a63f32' }}>{error}</p>}<button className="btn btn-secondary" onClick={() => void signOut()}>সাইন আউট</button><style>{`@media(max-width:650px){.stats-grid{grid-template-columns:1fr!important}}`}</style>
  </div>;
}
