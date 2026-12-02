import type { Metadata } from 'next';
import { AdminLogin } from '@/components/admin-login';
import { AdminDashboard } from '@/components/admin-dashboard';
export const metadata: Metadata = { title: 'অ্যাডমিন' };
export default function AdminPage() { const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY && process.env.SUPABASE_SERVICE_ROLE_KEY); return <main className="container" style={{ paddingTop: 50, maxWidth: 950 }}><div className="eyebrow">সুরক্ষিত এলাকা</div><h1 className="section-title">মডারেশন ড্যাশবোর্ড</h1><p className="muted">অ্যাডমিন অ্যাকাউন্টে সাইন ইন করলে রিপোর্ট পর্যালোচনা ও কনটেন্ট মডারেট করা যাবে।</p>{configured ? <><AdminLogin /><AdminDashboard /></> : <div className="card" style={{ padding: 24 }}>Supabase সেটআপের পর অ্যাডমিন ড্যাশবোর্ড চালু হবে।</div>}</main>; }
