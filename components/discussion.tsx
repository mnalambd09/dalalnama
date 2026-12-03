'use client';
import { useCallback, useEffect, useState } from 'react';
import { ReportButton } from './report-button';
import { arrayOf, fetchApiObject } from '@/lib/client-api.mjs';
type Comment = { id: string; display_name: string; body: string; created_at: string };
function isComment(value: unknown): value is Comment {
  if (typeof value !== 'object' || value === null) return false;
  const comment = value as Record<string, unknown>;
  return ['id', 'display_name', 'body', 'created_at'].every(key => typeof comment[key] === 'string');
}
export function Discussion({ contentId }: { contentId: string }) {
  const [comments, setComments] = useState<Comment[]>([]), [message, setMessage] = useState('');
  const load = useCallback(async () => { try { const data = await fetchApiObject(`/api/comments?complaintId=${encodeURIComponent(contentId)}`); setComments(arrayOf(data.items, isComment)); } catch (error) { setComments([]); setMessage(error instanceof Error ? error.message : 'মন্তব্য লোড করা যায়নি।'); } }, [contentId]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- Fetching discussion data after mount is intentional.
  useEffect(() => { void load(); }, [load]);
  async function submit(e: React.FormEvent<HTMLFormElement>) { e.preventDefault(); const formElement = e.currentTarget; const form = new FormData(formElement); try { const data = await fetchApiObject('/api/comments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ complaintId: contentId, displayName: form.get('displayName'), body: form.get('body'), website: form.get('website') }) }); setMessage(typeof data.message === 'string' ? data.message : 'মন্তব্যটি প্রকাশিত হয়েছে।'); formElement.reset(); await load(); } catch (error) { setMessage(error instanceof Error ? error.message : 'মন্তব্য জমা হয়নি।'); } }
  return <section style={{ marginTop: 35 }}><h2 className="section-title" style={{ fontSize: 28 }}>মন্তব্য ও আলোচনা</h2><p className="muted">মন্তব্য তাৎক্ষণিকভাবে প্রকাশিত হয়। ব্যক্তিগত তথ্য, হুমকি, ঘৃণা বা হয়রানিমূলক ভাষা দেবেন না; রিপোর্ট করা মন্তব্য সাময়িকভাবে লুকানো হতে পারে।</p><form onSubmit={submit} className="card" style={{ padding: 20, marginTop: 16 }}><label className="label" htmlFor="displayName">নাম বা ছদ্মনাম</label><input required className="field" id="displayName" name="displayName" maxLength={60} /><label className="label" htmlFor="body" style={{ marginTop: 13 }}>মন্তব্য</label><textarea required className="field" id="body" name="body" rows={3} minLength={5} maxLength={1200} /><input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-10000px' }} /><button className="btn btn-primary" style={{ marginTop: 12 }}>মন্তব্য দিন</button>{message && <span role="status" style={{ marginLeft: 12, color: '#526a75' }}>{message}</span>}</form><div style={{ display: 'grid', gap: 10, marginTop: 17 }}>{comments.map(c => <article className="card" key={c.id} style={{ padding: 18 }}><div style={{ display: 'flex', justifyContent: 'space-between' }}><strong>{c.display_name}</strong><time className="muted">{new Date(c.created_at).toLocaleDateString('bn-BD')}</time></div><p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>{c.body}</p><ReportButton contentId={c.id} contentType="comment" /></article>)}</div></section>;
}
