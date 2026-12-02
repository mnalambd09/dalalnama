'use client';
import { useState } from 'react';
import Link from 'next/link';
import { LocationFields } from './location-fields';
export function ComplaintForm() {
  const [busy, setBusy] = useState(false), [message, setMessage] = useState(''), [ok, setOk] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMessage('');
    const form = new FormData(e.currentTarget); const payload: Record<string, unknown> = Object.fromEntries(form.entries()); payload.consent = form.get('consent') === 'on'; payload.businessContactConsent = form.get('businessContactConsent') === 'on';
    try { const response = await fetch('/api/complaints', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }); const result = await response.json(); if (!response.ok) throw new Error(result.error || 'তথ্য জমা হয়নি'); setOk(true); setMessage('আপনার তথ্য তাৎক্ষণিকভাবে প্রকাশিত হয়েছে এবং যাচাইবিহীন অভিযোগ হিসেবে চিহ্নিত।'); (e.target as HTMLFormElement).reset(); }
    catch (err) { setMessage(err instanceof Error ? err.message : 'আবার চেষ্টা করুন'); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="card" style={{ padding: 'clamp(20px,4vw,34px)' }}>
    {ok && <div role="status" style={{ background: '#e9f7ef', color: '#176448', borderRadius: 12, padding: 14, marginBottom: 18 }}>{message}</div>}
    {!ok && message && <div role="alert" style={{ background: '#fff1ed', color: '#983e31', borderRadius: 12, padding: 14, marginBottom: 18 }}>{message}</div>}
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }} className="form-grid">
      <div><label className="label" htmlFor="name">সংশ্লিষ্ট ব্যক্তির নাম <span style={{ color: '#d65b47' }}>*</span></label><input required id="name" name="name" className="field" maxLength={100} placeholder="নাম লিখুন" /></div>
      <div><label className="label" htmlFor="phone">ফোন নম্বর <span style={{ color: '#d65b47' }}>*</span></label><input required id="phone" name="phone" type="tel" className="field" maxLength={20} placeholder="01XXXXXXXXX" /><small className="muted">ডিফল্টভাবে নম্বর আংশিক গোপন থাকবে।</small><label style={{ display: 'flex', gap: 9, alignItems: 'flex-start', fontSize: 13, lineHeight: 1.5, marginTop: 8 }}><input type="checkbox" name="businessContactConsent" style={{ marginTop: 4, accentColor: '#087e78' }} /><span>এটি সংশ্লিষ্ট ব্যবসার প্রকাশ্যে ব্যবহৃত নম্বর এবং এটি প্রকাশ করার আইনগত ভিত্তি আমার আছে—আমি তা নিশ্চিত করছি।</span></label></div>
      <div style={{ gridColumn: '1/-1' }}><LocationFields /></div>
      <div style={{ gridColumn: '1/-1' }}><label className="label" htmlFor="description">আপনার অভিজ্ঞতার বিবরণ <span style={{ color: '#d65b47' }}>*</span></label><textarea required id="description" name="description" className="field" rows={7} minLength={50} maxLength={5000} placeholder="কী ঘটেছিল, কখন ঘটেছিল এবং আপনি কীভাবে জানেন—শুধু নিজের অভিজ্ঞতা বা প্রত্যক্ষ তথ্য লিখুন।" /><small className="muted">কমপক্ষে ৫০ অক্ষর। ঠিকানা, পরিচয়পত্র নম্বর, হুমকি বা অপমানজনক ভাষা লিখবেন না।</small></div>
      <div style={{ position: 'absolute', left: '-10000px' }} aria-hidden="true"><label htmlFor="website">ওয়েবসাইট</label><input id="website" name="website" tabIndex={-1} autoComplete="off" /></div>
      <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', gridColumn: '1/-1', lineHeight: 1.6 }}><input required type="checkbox" name="consent" style={{ marginTop: 5, accentColor: '#087e78' }} /><span>আমি নিশ্চিত করছি যে তথ্যটি আমার জানা অনুযায়ী সঠিক, এতে সংবেদনশীল ব্যক্তিগত তথ্য নেই, এবং বুঝেছি যে এটি <b>যাচাইবিহীন অভিযোগ</b> হিসেবে প্রকাশিত হতে পারে। <Link href="/guidelines" style={{ color: '#087e78', textDecoration: 'underline' }}>নির্দেশিকা পড়ুন</Link></span></label>
      <div style={{ gridColumn: '1/-1', display: 'flex', gap: 15, alignItems: 'center', flexWrap: 'wrap' }}><button className="btn btn-primary" disabled={busy} type="submit">{busy ? 'জমা হচ্ছে…' : 'তথ্য জমা দিন'}</button><span className="muted" style={{ fontSize: 13 }}>সার্ভার যাচাই ও স্প্যাম নিয়ন্ত্রণ সক্রিয়।</span></div>
    </div><style>{`@media(max-width:650px){.form-grid{grid-template-columns:1fr!important}.form-grid>div,.form-grid>label{grid-column:1!important}}`}</style>
  </form>;
}
