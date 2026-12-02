'use client';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { useState } from 'react';
export function SearchBox() {
  const [q, setQ] = useState(''); const router = useRouter();
  return <form onSubmit={e => { e.preventDefault(); router.push(`/complaints?q=${encodeURIComponent(q.trim())}`); }} style={{ display: 'flex', gap: 8, background: 'white', padding: 7, borderRadius: 15, boxShadow: '0 10px 36px rgba(16,43,63,.12)', maxWidth: 560 }}>
    <label htmlFor="search" className="sr-only">নাম বা ফোন দিয়ে খুঁজুন</label><Search size={20} style={{ alignSelf: 'center', marginLeft: 10, color: '#6b8089' }} /><input id="search" value={q} onChange={e => setQ(e.target.value)} placeholder="নাম বা ফোন নম্বর দিয়ে খুঁজুন" style={{ border: 0, outline: 0, flex: 1, minWidth: 0, padding: '10px 4px', fontSize: 16 }} /><button className="btn btn-primary" type="submit" style={{ minHeight: 44 }}>খুঁজুন</button>
  </form>;
}
