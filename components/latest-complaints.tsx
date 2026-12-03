'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import { arrayOf, fetchApiObject } from '@/lib/client-api.mjs';
type Item = { id: string; name: string; district: string; upazila: string; description: string; created_at: string; phone_public: string; phone_visibility: 'private' | 'business' };
function isItem(value: unknown): value is Item {
  if (typeof value !== 'object' || value === null) return false;
  const row = value as Record<string, unknown>;
  return ['id', 'name', 'district', 'upazila', 'description', 'created_at', 'phone_public'].every(key => typeof row[key] === 'string')
    && (row.phone_visibility === 'private' || row.phone_visibility === 'business');
}
export function LatestComplaints() {
  const [items, setItems] = useState<Item[]>([]), [configured, setConfigured] = useState(true), [error, setError] = useState('');
  useEffect(() => { void fetchApiObject('/api/complaints?page=1').then(d => { setItems(arrayOf(d.items, isItem).slice(0, 3)); setConfigured(d.configured !== false); }).catch(() => { setItems([]); setError('সাম্প্রতিক অভিজ্ঞতা এখন পাওয়া যাচ্ছে না।'); }); }, []);
  return <section className="container" style={{ paddingTop: 48 }}><div style={{ display: 'flex', alignItems: 'end', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}><div><div className="eyebrow">সাম্প্রতিক জমা</div><h2 className="section-title">সর্বশেষ অভিজ্ঞতা</h2></div><Link href="/complaints" style={{ color: '#087e78', fontWeight: 700 }}>সব দেখুন <ArrowRight size={16} style={{ verticalAlign: 'middle' }} /></Link></div>{error ? <div role="status" className="card muted" style={{ padding: 24, marginTop: 16 }}>{error}</div> : items.length ? <div style={{ display: 'grid', gap: 12, marginTop: 16 }}>{items.map(item => <article className="card" key={item.id} style={{ padding: 20 }}><div className="badge">যাচাইবিহীন অভিযোগ</div><div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginTop: 10 }}><h3 style={{ fontSize: 20, margin: 0 }}><Link href={`/complaints/${item.id}`}>{item.name}</Link></h3><time className="muted">{new Date(item.created_at).toLocaleDateString('bn-BD')}</time></div><div className="muted" style={{ marginTop: 4 }}><MapPin size={14} style={{ verticalAlign: 'middle' }} /> {item.upazila}, {item.district} · {item.phone_visibility === 'business' ? 'প্রকাশ্য ব্যবসায়িক নম্বর' : 'ফোন'} {item.phone_public}</div><p className="muted" style={{ lineHeight: 1.65 }}>{item.description.slice(0, 230)}{item.description.length > 230 ? '…' : ''}</p></article>)}</div> : <div className="card" style={{ padding: 24, marginTop: 16, color: '#667984' }}>{configured ? 'এখনো কোনো অভিজ্ঞতা জমা হয়নি। প্রথম অভিজ্ঞতাটি শেয়ার করুন।' : 'অভিজ্ঞতার ডিরেক্টরি এখনো সংযুক্ত হয়নি।'}</div>}</section>;
}
