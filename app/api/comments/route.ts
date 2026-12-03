import { createHmac } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/supabase-admin';
import { allowRequest, rateLimitFailure } from '@/lib/rate-limit';
import { commentSchema } from '@/lib/validation';
import { readJsonRequest } from '@/lib/read-json';
import { requesterIp } from '@/lib/requester-ip';

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('complaintId');
  if (!id) return NextResponse.json({ items: [] });
  const db = adminDb();
  if (!db) return NextResponse.json({ items: [] });
  const rateFailure = rateLimitFailure(await allowRequest(`comment-read:${requesterIp(req)}`, 300, 600), 'অনেকবার অনুরোধ করা হয়েছে', 600);
  if (rateFailure) return rateFailure;
  const { data: complaint } = await db.from('complaints').select('id').eq('id', id).eq('status', 'published').is('deleted_at', null).maybeSingle();
  if (!complaint) return NextResponse.json({ items: [] });
  const { data } = await db.from('comments').select('id,display_name,body,created_at').eq('complaint_id', id).is('deleted_at', null).eq('status', 'published').order('created_at', { ascending: false }).limit(100);
  return NextResponse.json({ items: data || [] }, { headers: { 'Cache-Control': 'private, no-store' } });
}

export async function POST(req: NextRequest) {
  const parsedBody = await readJsonRequest(req, 16_384);
  if (!parsedBody.ok) return NextResponse.json({ error: parsedBody.tooLarge ? 'মন্তব্যের অনুরোধটি অনেক বড়' : 'তথ্য সঠিক নয়' }, { status: parsedBody.tooLarge ? 413 : 400 });
  const parsed = commentSchema.safeParse(parsedBody.value);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || 'মন্তব্য যাচাই করা যায়নি' }, { status: 400 });
  const ip = requesterIp(req);
  const rateFailure = rateLimitFailure(await allowRequest(`comment:${ip}`, 5), 'অনেকবার মন্তব্য করা হয়েছে। পরে আবার চেষ্টা করুন।', 3600);
  if (rateFailure) return rateFailure;
  const db = adminDb();
  if (!db) return NextResponse.json({ error: 'মন্তব্য সেবা সেটআপ হয়নি' }, { status: 503 });
  const { data: complaint } = await db.from('complaints').select('id').eq('id', parsed.data.complaintId).eq('status', 'published').is('deleted_at', null).maybeSingle();
  if (!complaint) return NextResponse.json({ error: 'এই অভিজ্ঞতায় মন্তব্য নেওয়া যাচ্ছে না' }, { status: 404 });
  const salt = process.env.IP_HASH_SALT;
  if (!salt) return NextResponse.json({ error: 'মন্তব্য সেবা সেটআপ হয়নি' }, { status: 503 });
  const ipHash = createHmac('sha256', salt).update(ip).digest('hex');
  const { error } = await db.from('comments').insert({ complaint_id: parsed.data.complaintId, display_name: parsed.data.displayName, body: parsed.data.body, status: 'published', submitter_ip_hash: ipHash });
  if (error) return NextResponse.json({ error: 'মন্তব্য জমা হয়নি' }, { status: 400 });
  return NextResponse.json({ success: true, message: 'মন্তব্যটি প্রকাশিত হয়েছে।' }, { status: 201 });
}
