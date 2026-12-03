import { createHmac } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/supabase-admin';
import { allowRequest, rateLimitFailure } from '@/lib/rate-limit';
import { reportSchema } from '@/lib/validation';
import { readJsonRequest } from '@/lib/read-json';
import { requesterIp } from '@/lib/requester-ip';

export async function POST(req: NextRequest) {
  const parsedBody = await readJsonRequest(req, 8_192);
  if (!parsedBody.ok) return NextResponse.json({ error: parsedBody.tooLarge ? 'রিপোর্টের অনুরোধটি অনেক বড়' : 'রিপোর্ট সঠিক নয়' }, { status: parsedBody.tooLarge ? 413 : 400 });
  const parsed = reportSchema.safeParse(parsedBody.value);
  if (!parsed.success) return NextResponse.json({ error: 'রিপোর্ট যাচাই করা যায়নি' }, { status: 400 });
  const db = adminDb();
  if (!db) return NextResponse.json({ error: 'রিপোর্ট সেবা সেটআপ হয়নি' }, { status: 503 });
  const ip = requesterIp(req);
  const rateFailure = rateLimitFailure(await allowRequest(`report:${ip}`, 5), 'অনেকবার রিপোর্ট করা হয়েছে। পরে আবার চেষ্টা করুন।', 3600);
  if (rateFailure) return rateFailure;
  const table = parsed.data.contentType === 'complaint' ? 'complaints' : 'comments';
  const { data: target } = await db.from(table).select('id,status').eq('id', parsed.data.contentId).eq('status', 'published').is('deleted_at', null).maybeSingle();
  if (!target) return NextResponse.json({ error: 'এই কনটেন্ট পাওয়া যায়নি অথবা এটি আগে থেকেই সীমিত' }, { status: 404 });
  const salt = process.env.IP_HASH_SALT;
  if (!salt) return NextResponse.json({ error: 'রিপোর্ট সেবা সেটআপ হয়নি' }, { status: 503 });
  const reporterHash = createHmac('sha256', salt).update(ip).digest('hex');
  const { error } = await db.from('content_reports').insert({ content_id: parsed.data.contentId, content_type: parsed.data.contentType, reason: parsed.data.reason, details: parsed.data.details || null, reporter_ip_hash: reporterHash });
  if (error?.code === '23505') return NextResponse.json({ success: true, alreadyReported: true, hiddenTemporarily: false });
  if (error) return NextResponse.json({ error: 'রিপোর্ট জমা হয়নি' }, { status: 400 });

  const { data: reporters } = await db.from('content_reports').select('reporter_ip_hash').eq('content_id', parsed.data.contentId).eq('content_type', parsed.data.contentType).is('resolved_at', null);
  const hiddenTemporarily = new Set((reporters || []).map(row => row.reporter_ip_hash).filter(Boolean)).size >= 3;
  if (hiddenTemporarily) await db.from(table).update({ status: 'hidden' }).eq('id', parsed.data.contentId).eq('status', 'published');
  return NextResponse.json({ success: true, hiddenTemporarily }, { status: 201 });
}
