import type { Metadata } from 'next';
import { MapPin } from 'lucide-react';
import Link from 'next/link';
import { Division, getBangladeshLocations } from '@/lib/locations';
import { adminDb } from '@/lib/supabase-admin';
export const metadata: Metadata = { title: 'জেলা ডিরেক্টরি' };
export default async function DistrictsPage() {
  let locations: Division[];
  try { locations = getBangladeshLocations(); } catch { locations = []; }
  const db = adminDb();
  const { data } = db ? await db.from('complaints').select('district').eq('status', 'published').is('deleted_at', null).limit(10000) : { data: [] as { district: string }[] };
  const counts = new Map<string, number>(); for (const r of data || []) counts.set(r.district, (counts.get(r.district) || 0) + 1);
  return <main className="container" style={{ paddingTop: 46 }}><div className="eyebrow">বাংলাদেশের ৮ বিভাগ</div><h1 className="section-title">জেলা ডিরেক্টরি</h1><p className="muted" style={{ fontSize: 17 }}>বিভাগ ও জেলা ধরে প্রকাশিত অভিজ্ঞতা দেখুন। অবস্থান তালিকা বাংলাদেশ জাতীয় তথ্য বাতায়নের প্রশাসনিক বিভাগের সঙ্গে মিলিয়ে রক্ষণাবেক্ষণ করা হয়।</p>{locations.length ? <div style={{ display: 'grid', gap: 16, marginTop: 24 }}>{locations.map(div => <section className="card" key={div.name} style={{ padding: 21 }}><h2 style={{ fontSize: 23, margin: '0 0 15px' }}>{div.name} <span className="muted" style={{ fontSize: 16 }}>· {div.en}</span></h2><div style={{ display: 'flex', gap: 9, flexWrap: 'wrap' }}>{div.districts.map(d => <Link key={d.name} href={`/complaints?district=${encodeURIComponent(d.name)}`} className="btn btn-secondary" style={{ minHeight: 43, padding: '0 13px', fontSize: 14 }}><MapPin size={15} />{d.name}<span className="muted">{counts.get(d.name) || 0}</span></Link>)}</div></section>)}</div> : <div className="card" style={{ padding: 25, marginTop: 20 }}>জেলা তালিকা এখন লোড করা যাচ্ছে না। পরে আবার চেষ্টা করুন।</div>}</main>;
}
