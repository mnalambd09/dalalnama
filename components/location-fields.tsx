'use client';
import { useEffect, useState } from 'react';
type Place = { name: string; en: string };
type Division = Place & { districts: (Place & { upazilas: Place[] })[] };
export function LocationFields() {
  const [data, setData] = useState<Division[]>([]), [division, setDivision] = useState(''), [district, setDistrict] = useState(''), [upazila, setUpazila] = useState(''), [error, setError] = useState('');
  useEffect(() => { fetch('/api/locations').then(async r => { if (!r.ok) throw new Error(); return r.json(); }).then(setData).catch(() => setError('অবস্থান তালিকা লোড হয়নি। পৃষ্ঠা রিফ্রেশ করে আবার চেষ্টা করুন।')); }, []);
  const districts = data.find(d => d.name === division)?.districts ?? [];
  const upazilas = districts.find(d => d.name === district)?.upazilas ?? [];
  const selectStyle = { width: '100%' };
  return <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 12 }} className="location-grid">
    <div><label className="label" htmlFor="division">বিভাগ <span style={{ color: '#d65b47' }}>*</span></label><select required id="division" name="division" className="field" style={selectStyle} value={division} onChange={e => { setDivision(e.target.value); setDistrict(''); setUpazila(''); }}><option value="">বিভাগ বাছুন</option>{data.map(d => <option key={d.name} value={d.name}>{d.name}</option>)}</select></div>
    <div><label className="label" htmlFor="district">জেলা <span style={{ color: '#d65b47' }}>*</span></label><select required id="district" name="district" className="field" style={selectStyle} disabled={!division} value={district} onChange={e => { setDistrict(e.target.value); setUpazila(''); }}><option value="">জেলা বাছুন</option>{districts.map(d => <option key={d.name} value={d.name}>{d.name}</option>)}</select></div>
    <div><label className="label" htmlFor="upazila">উপজেলা <span style={{ color: '#d65b47' }}>*</span></label><select required id="upazila" name="upazila" className="field" style={selectStyle} disabled={!district} value={upazila} onChange={e => setUpazila(e.target.value)}><option value="">উপজেলা বাছুন</option>{upazilas.map(u => <option key={u.name} value={u.name}>{u.name}</option>)}</select></div>
    {error && <div style={{ color: '#a63f32', gridColumn: '1/-1', fontSize: 13 }}>{error}</div>}
    <style>{`@media(max-width:700px){.location-grid{grid-template-columns:1fr!important}}`}</style>
  </div>;
}
