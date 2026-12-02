import Link from 'next/link';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';

export function Header() {
  return <header style={{ background: 'rgba(255,255,255,.94)', borderBottom: '1px solid #e8eeeb', position: 'sticky', top: 0, zIndex: 30, backdropFilter: 'blur(12px)' }}>
    <div className="container" style={{ height: 76, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24 }}>
      <Link href="/" aria-label="দালালনামা হোম" style={{ display: 'flex', alignItems: 'center', gap: 11, fontWeight: 800, fontSize: 23, letterSpacing: '-.04em' }}>
        <span style={{ background: '#087e78', width: 38, height: 38, borderRadius: 12, color: 'white', display: 'grid', placeItems: 'center', fontSize: 21 }}>দ</span>দালালনামা
      </Link>
      <nav aria-label="প্রধান নেভিগেশন" style={{ display: 'flex', alignItems: 'center', gap: 25, fontSize: 15, fontWeight: 600 }} className="desktop-nav">
        <Link href="/complaints">অভিজ্ঞতা</Link><Link href="/districts">জেলা</Link><Link href="/guidelines">নিরাপত্তা ও নীতিমালা</Link>
      </nav>
      <Link href="/submit" className="btn btn-primary" style={{ minHeight: 43, padding: '0 16px' }}>তথ্য শেয়ার করুন <ArrowUpRight size={16} /></Link>
    </div>
    <style>{`@media(max-width:760px){.desktop-nav{display:none!important}.container{width:calc(100% - 28px)}}`}</style>
  </header>;
}

export function Footer() {
  return <footer style={{ background: '#102b3f', color: 'white', marginTop: 90, padding: '55px 0 28px' }}>
    <div className="container"><div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 36 }} className="footer-grid">
      <div><div style={{ fontSize: 24, fontWeight: 800, marginBottom: 10 }}>দালালনামা</div><p style={{ color: '#bed0d6', maxWidth: 390, lineHeight: 1.8, margin: 0 }}>বিদেশে কর্মসংস্থান সংক্রান্ত অভিজ্ঞতা থেকে সচেতনতা। নিরাপদে তথ্য যাচাই করুন, প্রয়োজন হলে যথাযথ কর্তৃপক্ষের সাহায্য নিন।</p></div>
      <div><div style={{ fontWeight: 700, marginBottom: 13 }}>জানুন</div><Link href="/guidelines" style={{ color: '#bed0d6', display: 'block', margin: '8px 0' }}>কমিউনিটি নির্দেশিকা</Link><Link href="/privacy" style={{ color: '#bed0d6', display: 'block', margin: '8px 0' }}>গোপনীয়তা</Link></div>
      <div><div style={{ fontWeight: 700, marginBottom: 13 }}>অংশ নিন</div><Link href="/submit" style={{ color: '#bed0d6', display: 'block', margin: '8px 0' }}>অভিজ্ঞতা জানান</Link><Link href="/complaints" style={{ color: '#bed0d6', display: 'block', margin: '8px 0' }}>সাম্প্রতিক তথ্য</Link></div>
    </div><div style={{ borderTop: '1px solid #345064', marginTop: 40, paddingTop: 20, display: 'flex', alignItems: 'center', gap: 9, color: '#bed0d6', fontSize: 13 }}><ShieldCheck size={17} /> এই সাইটের তথ্য ব্যবহারকারীর জমা; কোনো অভিযোগই স্বাধীনভাবে প্রমাণিত সত্য নয়।</div></div>
    <style>{`@media(max-width:650px){.footer-grid{grid-template-columns:1fr!important;gap:22px!important}}`}</style>
  </footer>;
}
