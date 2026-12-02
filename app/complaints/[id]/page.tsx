import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MapPin, ShieldAlert } from 'lucide-react';
import { adminDb } from '@/lib/supabase-admin';
import { maskPhone } from '@/lib/public-data';
import { Discussion } from '@/components/discussion';
import { ReportButton } from '@/components/report-button';
export default async function ComplaintPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const db = adminDb(); if (!db) notFound();
  const { data } = await db.from('complaints').select('id,name,phone_number,phone_visibility,division,district,upazila,description,created_at').eq('id', id).eq('status', 'published').is('deleted_at', null).maybeSingle();
  if (!data) notFound();
  const publicPhone = data.phone_visibility === 'business' ? data.phone_number : maskPhone(data.phone_number);
  return <main className="container" style={{ paddingTop: 44, maxWidth: 900 }}><Link href="/complaints" style={{ color: '#087e78', fontWeight: 700 }}>← ডিরেক্টরিতে ফিরুন</Link><article className="card" style={{ padding: 'clamp(22px,5vw,42px)', marginTop: 19 }}><span className="badge"><ShieldAlert size={14} /> যাচাইবিহীন অভিযোগ</span><h1 style={{ fontSize: 38, margin: '16px 0 7px', lineHeight: 1.2 }}>{data.name}</h1><div className="muted" style={{ display: 'flex', gap: 15, flexWrap: 'wrap' }}><span><MapPin size={15} style={{ verticalAlign: 'middle' }} /> {data.division} · {data.district} · {data.upazila}</span><span>{data.phone_visibility === 'business' ? 'প্রকাশ্য ব্যবসায়িক যোগাযোগ নম্বর (জমাদাতার ঘোষণা)' : 'ফোন: '} {publicPhone}</span><time dateTime={data.created_at}>{new Date(data.created_at).toLocaleDateString('bn-BD')}</time></div><div style={{ borderTop: '1px solid #e7eeea', margin: '24px 0' }} /><h2 style={{ fontSize: 20 }}>জমাদাতার বিবরণ</h2><p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.9, fontSize: 17, color: '#354f5c' }}>{data.description}</p><p style={{ background: '#fff6ea', borderRadius: 12, padding: 14, color: '#82521f', lineHeight: 1.6 }}>এই তথ্য স্বাধীনভাবে যাচাই করা হয়নি। প্রকাশ্য ব্যবসায়িক নম্বর হলেও হয়রানিমূলক যোগাযোগ, হুমকি বা ভয় দেখানো যাবে না। সিদ্ধান্ত নেওয়ার আগে সরকারি সূত্রে যাচাই করুন।</p><ReportButton contentId={data.id} /></article><Discussion contentId={data.id} /></main>;
}
