import { NextResponse } from 'next/server';
import { getBangladeshLocations } from '@/lib/locations';
export async function GET() {
  try { return NextResponse.json(await getBangladeshLocations(), { headers: { 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800' } }); }
  catch { return NextResponse.json({ error: 'অবস্থান তালিকা এখন পাওয়া যাচ্ছে না। পরে আবার চেষ্টা করুন।' }, { status: 503 }); }
}
