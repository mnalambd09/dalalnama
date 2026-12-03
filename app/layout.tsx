import type { Metadata } from 'next';
import './globals.css';
import { Header, Footer } from '@/components/chrome';

export const metadata: Metadata = {
  title: { default: 'দালালনামা — বিদেশ যাওয়ার আগে সতর্ক হোন', template: '%s | দালালনামা' },
  description: 'বিদেশে কর্মসংস্থান সংক্রান্ত অভিজ্ঞতা responsibly শেয়ার করুন, অন্যদের সচেতন হতে সাহায্য করুন। সব জমা তথ্য যাচাইবিহীন।',
  icons: { icon: '/favicon.ico' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="bn"><body><Header />{children}<Footer /></body></html>;
}
