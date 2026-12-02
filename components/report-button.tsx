'use client';
import { useState } from 'react';
import { Flag } from 'lucide-react';
export function ReportButton({ contentId, contentType = 'complaint' }: { contentId: string; contentType?: 'complaint' | 'comment' }) {
  const [message, setMessage] = useState('');
  async function send() { const reason = prompt('রিপোর্টের কারণ: ব্যক্তিগত তথ্য / হয়রানি / ভুল তথ্য / অন্যান্য'); if (!reason) return; const r = await fetch('/api/reports', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contentId, contentType, reason: /ব্যক্তিগত/.test(reason) ? 'personal_info' : /হয়রানি/.test(reason) ? 'harassment' : /ভুল/.test(reason) ? 'inaccurate' : 'other' }) }); setMessage(r.ok ? 'রিপোর্ট গ্রহণ করা হয়েছে।' : 'এখন রিপোর্ট করা যায়নি।'); }
  return <span><button onClick={send} className="btn btn-secondary" style={{ minHeight: 40, padding: '0 12px', fontSize: 14 }}><Flag size={15} /> রিপোর্ট করুন</button>{message && <span role="status" style={{ marginLeft: 8, color: '#526a75', fontSize: 13 }}>{message}</span>}</span>;
}
