import Link from 'next/link';
import { ArrowRight, ArrowUpRight, CheckCircle2, CircleAlert, FileText, MapPinned, ShieldCheck, UsersRound } from 'lucide-react';
import { SearchBox } from '@/components/search-box';
import { StatsStrip } from '@/components/stats-strip';
import { LatestComplaints } from '@/components/latest-complaints';

const steps = [
  { n: '০১', icon: FileText, title: 'অভিজ্ঞতা লিখুন', copy: 'যা নিজে দেখেছেন বা অভিজ্ঞতা করেছেন, তা নির্দিষ্টভাবে জানান।' },
  { n: '০২', icon: ShieldCheck, title: 'ব্যক্তিগত তথ্য বাদ দিন', copy: 'NID, পাসপোর্ট, ঠিকানা বা অন্যের সংবেদনশীল তথ্য প্রকাশ করবেন না।' },
  { n: '০৩', icon: UsersRound, title: 'সচেতন সিদ্ধান্ত নিন', copy: 'তথ্যকে সূত্র হিসেবে নিন; কোনো সিদ্ধান্তের আগে যাচাই করুন।' },
];
export default function Home() {
  return <main>
    <section style={{ background: 'radial-gradient(ellipse at 85% 15%, #d7eee6 0, transparent 38%), linear-gradient(130deg,#f0f6f1,#f7f9f6)', padding: '84px 0 72px', overflow: 'hidden' }}>
      <div className="container hero-grid" style={{ display: 'grid', gridTemplateColumns: '1.15fr .85fr', alignItems: 'center', gap: 46 }}>
        <div className="lift"><div className="eyebrow" style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span style={{ width: 24, height: 1, background: '#087e78' }} /> নিরাপদ অভিবাসনের পক্ষে জনসচেতনতা</div>
          <h1 style={{ fontSize: 'clamp(42px,6.3vw,70px)', lineHeight: 1.05, letterSpacing: '-.055em', margin: '20px 0 17px', maxWidth: 660 }}>বিদেশ যাওয়ার আগে <span style={{ color: '#087e78' }}>সতর্ক হোন</span></h1>
          <p style={{ fontSize: 20, lineHeight: 1.65, color: '#536873', maxWidth: 570, margin: '0 0 26px' }}>আপনার প্রতারণার অভিজ্ঞতা জানান, অন্যদের সতর্ক হতে সাহায্য করুন। নিরাপদে যাচাই করুন, সচেতনভাবে সিদ্ধান্ত নিন।</p>
          <SearchBox /><div style={{ display: 'flex', gap: 16, alignItems: 'center', marginTop: 18, color: '#61757e', fontSize: 13 }}><ShieldCheck size={17} color="#087e78" /> নম্বর আংশিক গোপন থাকে · তথ্য যাচাইবিহীন হিসেবে চিহ্নিত</div>
        </div>
        <div className="card" style={{ padding: 28, position: 'relative', overflow: 'hidden', borderRadius: 24 }}><div style={{ position: 'absolute', right: -33, top: -35, width: 150, height: 150, borderRadius: 999, background: '#e5f3ed' }} />
          <div style={{ position: 'relative' }}><div className="badge"><CircleAlert size={14} /> সচেতনতার বার্তা</div><h2 style={{ fontSize: 29, lineHeight: 1.25, margin: '17px 0 12px' }}>সিদ্ধান্ত নেওয়ার আগে তথ্য যাচাই করুন</h2><p className="muted" style={{ fontSize: 16, lineHeight: 1.7, margin: '0 0 22px' }}>দালালনামার জমাগুলো ব্যক্তিগত অভিজ্ঞতা। এগুলো নিজে থেকে কোনো অভিযোগের সত্যতা প্রমাণ করে না।</p><div style={{ height: 1, background: '#e7eeea', marginBottom: 20 }} /><div style={{ display: 'flex', gap: 13, alignItems: 'flex-start' }}><span style={{ width: 38, height: 38, borderRadius: 12, display: 'grid', placeItems: 'center', background: '#e8f5f0', color: '#087e78', flex: 'none' }}><CheckCircle2 size={20} /></span><div><strong>সরকারি সূত্রে যাচাই করুন</strong><div className="muted" style={{ marginTop: 3 }}>BMET, প্রবাসী কল্যাণ মন্ত্রণালয় বা নিকটস্থ জেলা কর্মসংস্থান অফিসে যোগাযোগ করুন।</div></div></div>
          </div>
        </div>
      </div>
      <style>{`@media(max-width:800px){.hero-grid{grid-template-columns:1fr!important;gap:32px!important}.hero-grid>div:first-child{padding-top:0!important}}`}</style>
    </section>
    <section className="container" style={{ paddingTop: 65 }}><div style={{ display: 'flex', alignItems: 'end', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap' }}><div><div className="eyebrow">সম্প্রদায়ের তথ্য</div><h2 className="section-title">সাম্প্রতিক অভিজ্ঞতা</h2><p className="muted" style={{ margin: 0 }}>বাস্তব অভিজ্ঞতা শেয়ার করে সচেতনতা বাড়ান।</p></div><Link href="/complaints" style={{ color: '#087e78', fontWeight: 700, display: 'flex', gap: 7, alignItems: 'center' }}>সব অভিজ্ঞতা দেখুন <ArrowRight size={17} /></Link></div>
      <div className="card" style={{ padding: 30, marginTop: 23, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 25, flexWrap: 'wrap' }}><div><div className="badge"><ShieldCheck size={14} /> দায়িত্বশীলভাবে শেয়ার করুন</div><h3 style={{ fontSize: 24, margin: '14px 0 4px' }}>আপনার অভিজ্ঞতাই হতে পারে কারও সতর্কতার কারণ</h3><p className="muted" style={{ margin: 0 }}>নিজের অভিজ্ঞতা শেয়ার করে অন্যদের সচেতন হতে সাহায্য করুন।</p></div><Link className="btn btn-primary" href="/submit">অভিজ্ঞতা জানান <ArrowUpRight size={17} /></Link></div>
    </section>
    <section className="container" style={{ paddingTop: 74 }}><div className="eyebrow">সহজ তিন ধাপ</div><h2 className="section-title">কীভাবে কাজ করে</h2><div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginTop: 23 }} className="steps-grid">{steps.map(({ n, icon: Icon, title, copy }) => <article key={n} className="card" style={{ padding: 24 }}><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><span style={{ width: 45, height: 45, borderRadius: 14, background: '#e8f5f0', color: '#087e78', display: 'grid', placeItems: 'center' }}><Icon size={21} /></span><span style={{ color: '#a8b8b9', fontWeight: 700 }}>{n}</span></div><h3 style={{ fontSize: 21, margin: '18px 0 6px' }}>{title}</h3><p className="muted" style={{ margin: 0, lineHeight: 1.7 }}>{copy}</p></article>)}</div><style>{`@media(max-width:700px){.steps-grid{grid-template-columns:1fr!important}}`}</style></section>
    <section className="container" style={{ paddingTop: 74 }}><div className="card" style={{ padding: '28px 30px', background: '#102b3f', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}><div style={{ display: 'flex', gap: 16, alignItems: 'center' }}><span style={{ width: 48, height: 48, borderRadius: 15, background: '#24485c', color: '#f1be73', display: 'grid', placeItems: 'center' }}><MapPinned size={23} /></span><div><h2 style={{ margin: '0 0 3px', fontSize: 22 }}>আপনার জেলার তথ্য দেখুন</h2><p style={{ margin: 0, color: '#bed0d6' }}>জেলা অনুযায়ী প্রকাশিত অভিজ্ঞতা ব্রাউজ করুন।</p></div></div><Link href="/districts" className="btn" style={{ background: 'white', color: '#102b3f' }}>জেলা ডিরেক্টরি <ArrowRight size={17} /></Link></div></section>
    <StatsStrip />
    <LatestComplaints />
  </main>;
}
