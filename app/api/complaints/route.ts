import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/supabase-admin';
import { allowRequest, rateLimitFailure } from '@/lib/rate-limit';
import { complaintSchema } from '@/lib/validation';
import { maskPhone } from '@/lib/public-data';
import { createHmac } from 'crypto';
import { readJsonRequest } from '@/lib/read-json';
import { requesterIp } from '@/lib/requester-ip';

export async function GET(req: NextRequest) {
  const db = adminDb(); if (!db) return NextResponse.json({ items: [], total: 0, configured: false });
  const rateFailure = rateLimitFailure(await allowRequest(`search:${requesterIp(req)}`, 600, 600), 'খোঁজার অনুরোধের সীমা পূর্ণ হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।', 600);
  if (rateFailure) return rateFailure;
  const q = req.nextUrl.searchParams.get('q')?.trim().slice(0, 100) || '';
  const district = req.nextUrl.searchParams.get('district')?.trim().slice(0, 80) || '';
  const upazila = req.nextUrl.searchParams.get('upazila')?.trim().slice(0, 80) || '';
  const page = Math.max(1, Math.min(1000, Number(req.nextUrl.searchParams.get('page')) || 1));
  let query = db.from('complaints').select('id,name,phone_number,phone_visibility,division,district,upazila,description,created_at', { count: 'exact' }).eq('status', 'published').is('deleted_at', null).order('created_at', { ascending: false });
  if (district) query = query.eq('district', district);
  if (upazila) query = query.eq('upazila', upazila);
  if (q) {
    query = query.ilike('name', `%${q.replace(/[%_,]/g, '')}%`);
  }
  const { data, count, error } = await query.range((page - 1) * 12, page * 12 - 1);
  if (error) return NextResponse.json({ error: 'তথ্য লোড করা যায়নি' }, { status: 500 });
  return NextResponse.json({ items: (data || []).map(row => ({ ...row, phone_public: row.phone_visibility === 'business' ? row.phone_number : maskPhone(row.phone_number), phone_number: undefined })), total: count || 0, page, configured: true }, { headers: { 'Cache-Control': 'private, no-store' } });
}

export async function POST(req: NextRequest) {
  const db = adminDb(); if (!db) return NextResponse.json({ error: 'সাবমিশন সার্ভিস এখনো সেটআপ হয়নি।' }, { status: 503 });
  const ip = requesterIp(req);
  const rateFailure = rateLimitFailure(await allowRequest(`submit:${ip}`, 3), 'অনেকবার জমা দেওয়ার চেষ্টা হয়েছে। পরে আবার চেষ্টা করুন।', 3600);
  if (rateFailure) return rateFailure;
  const body = await readJsonRequest(req, 32_768);
  if (!body.ok) return NextResponse.json({ error: body.tooLarge ? 'ফর্মের তথ্য অনেক বড়' : 'ফর্মের তথ্য সঠিক নয়' }, { status: body.tooLarge ? 413 : 400 });
  const parsed = complaintSchema.safeParse(body.value);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || 'দেওয়া তথ্য যাচাই করুন' }, { status: 400 });
  if (parsed.data.website) return NextResponse.json({ error: 'তথ্য জমা হয়নি' }, { status: 400 });
  const locationData = await import('@/lib/locations').then(m => m.getBangladeshLocations()).catch(() => null);
  const selectedDivision = locationData?.find(d => d.name === parsed.data.division);
  const selectedDistrict = selectedDivision?.districts.find(d => d.name === parsed.data.district);
  if (!selectedDistrict || !selectedDistrict.upazilas.some(u => u.name === parsed.data.upazila)) return NextResponse.json({ error: 'বিভাগ, জেলা ও উপজেলা সঠিকভাবে মিলিয়ে নিন' }, { status: 400 });
  const ipHash = process.env.IP_HASH_SALT ? createHmac('sha256', process.env.IP_HASH_SALT).update(ip).digest('hex') : null;
  const phoneVisibility = parsed.data.businessContactConsent ? 'business' : 'private';
  const { error } = await db.from('complaints').insert({ name: parsed.data.name, phone_number: parsed.data.phone, phone_visibility: phoneVisibility, business_contact_consent: parsed.data.businessContactConsent, division: parsed.data.division, district: parsed.data.district, upazila: parsed.data.upazila, description: parsed.data.description, status: 'published', verified: false, submitter_ip_hash: ipHash });
  if (error) return NextResponse.json({ error: 'তথ্য জমা করা যায়নি। পরে আবার চেষ্টা করুন।' }, { status: 500 });
  return NextResponse.json({ success: true }, { status: 201 });
}
