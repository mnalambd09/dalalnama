import { NextResponse } from 'next/server';
import { NextRequest } from 'next/server';
import { adminDb } from '@/lib/supabase-admin';
import { allowRequest } from '@/lib/rate-limit';
import { requesterIp } from '@/lib/requester-ip';
export async function GET(req: NextRequest) {
  if (!await allowRequest(`stats:${requesterIp(req)}`, 120, 600)) return NextResponse.json({ error: 'অনেকবার অনুরোধ করা হয়েছে' }, { status: 429 });
  const db = adminDb(); if (!db) return NextResponse.json({ total: 0, districts: [] });
  const { data } = await db.from('complaints').select('district').eq('status', 'published').is('deleted_at', null).limit(10000);
  const counts = new Map<string, number>(); for (const row of data || []) counts.set(row.district, (counts.get(row.district) || 0) + 1);
  return NextResponse.json({ total: data?.length || 0, districts: [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 8) }, { headers: { 'Cache-Control': 'no-store' } });
}
