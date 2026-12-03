'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import { arrayOf, fetchApiObject } from '@/lib/client-api.mjs';

type DistrictStat = { name: string; count: number };
type Stats = { total: number; districts: DistrictStat[] };
const emptyStats: Stats = { total: 0, districts: [] };
function isDistrictStat(value: unknown): value is DistrictStat {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return typeof item.name === 'string' && typeof item.count === 'number' && Number.isFinite(item.count);
}

export function StatsStrip() {
  const [data, setData] = useState<Stats>(emptyStats), [error, setError] = useState('');
  useEffect(() => {
    void fetchApiObject('/api/stats').then(payload => {
      setData({
        total: typeof payload.total === 'number' && Number.isFinite(payload.total) ? payload.total : 0,
        districts: arrayOf(payload.districts, isDistrictStat),
      });
      setError('');
    }).catch(() => { setData(emptyStats); setError('পরিসংখ্যান এখন পাওয়া যাচ্ছে না।'); });
  }, []);
  return <section className="container" style={{ paddingTop: 68 }}><div className="eyebrow">জেলা অনুযায়ী</div><h2 className="section-title">কমিউনিটির শেয়ার করা তথ্য</h2><div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', margin: '17px 0' }}><div className="card" style={{ padding: '13px 17px', fontWeight: 700 }}>মোট {data.total}টি প্রকাশিত অভিজ্ঞতা</div>{data.districts.map(d => <Link href={`/complaints?district=${encodeURIComponent(d.name)}`} key={d.name} className="card" style={{ padding: '12px 14px', color: '#087e78', fontWeight: 700 }}><MapPin size={14} style={{ verticalAlign: 'middle' }} /> {d.name} · {d.count}</Link>)}<Link href="/districts" style={{ color: '#087e78', fontWeight: 700 }}>সব জেলা <ArrowRight size={15} style={{ verticalAlign: 'middle' }} /></Link></div>{error && <p role="status" className="muted">{error}</p>}</section>;
}
