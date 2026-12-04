import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/supabase-admin';
import { readJsonRequest } from '@/lib/read-json';
import { z } from 'zod';
import { isAdminUser } from '@/lib/admin-auth.mjs';
function safeAuthErrorCode(error: unknown) {
  if (!error || typeof error !== 'object' || !('code' in error)) return undefined;
  const code = (error as { code?: unknown }).code;
  return typeof code === 'string' && /^[A-Z0-9_]{1,32}$/.test(code) ? code : undefined;
}
async function authorize(req: NextRequest) {
  const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim();
  if (!token) return null;
  try {
    const db = adminDb();
    if (!db) {
      console.error('[admin-auth] rejected', { reason: 'server_configuration' });
      return null;
    }
    const { data: { user }, error } = await db.auth.getUser(token);
    if (error || !user) {
      const code = safeAuthErrorCode(error);
      console.warn('[admin-auth] rejected', code ? { reason: 'token_validation', code } : { reason: 'token_validation' });
      return null;
    }
    if (!isAdminUser(user)) {
      console.warn('[admin-auth] rejected', { reason: 'app_admin_role_missing' });
      return null;
    }
    return { db, user };
  } catch (error) {
    const code = safeAuthErrorCode(error);
    console.error('[admin-auth] rejected', code ? { reason: 'validation_exception', code } : { reason: 'validation_exception' });
    return null;
  }
}
export async function GET(req: NextRequest) {
  const auth = await authorize(req); if (!auth) return NextResponse.json({ error: 'অনুমোদিত অ্যাডমিন অ্যাক্সেস প্রয়োজন' }, { status: 401 });
  const rawQuery = req.nextUrl.searchParams.get('q')?.trim().slice(0, 80) || '';
  let complaintSearch = auth.db.from('complaints').select('id,name,phone_number,district,created_at').is('deleted_at', null).order('created_at', { ascending: false }).limit(100);
  if (rawQuery) {
    if (/^[+\d\s()-]+$/.test(rawQuery) && rawQuery.replace(/\D/g, '').length >= 10) { const digits = rawQuery.replace(/\D/g, ''); complaintSearch = complaintSearch.eq('phone_number', digits.startsWith('880') ? `0${digits.slice(3)}` : digits); }
    else { const safe = rawQuery.replace(/[%_,]/g, ''); complaintSearch = complaintSearch.ilike('name', `%${safe}%`); }
  }
  const commentSearch = auth.db.from('comments').select('id,display_name,body,created_at,status,complaint_id').is('deleted_at', null).order('created_at', { ascending: false }).limit(100);
  if (rawQuery) {
    const safe = rawQuery.replace(/[%,_(),]/g, '');
    commentSearch.ilike('body', `%${safe}%`);
  }
  const [complaints, comments, reports, recentReports, trashComplaints, trashComments, recentComplaints, recentComments] = await Promise.all([
    auth.db.from('complaints').select('id', { count: 'exact', head: true }).is('deleted_at', null),
    auth.db.from('comments').select('id', { count: 'exact', head: true }).is('deleted_at', null),
    auth.db.from('content_reports').select('id', { count: 'exact', head: true }).is('resolved_at', null),
    auth.db.from('content_reports').select('id,content_id,content_type,reason,details,created_at').is('resolved_at', null).order('created_at', { ascending: false }).limit(50),
    auth.db.from('complaints').select('id,name,deleted_at').not('deleted_at', 'is', null).order('deleted_at', { ascending: false }).limit(100),
    auth.db.from('comments').select('id,display_name,deleted_at').not('deleted_at', 'is', null).order('deleted_at', { ascending: false }).limit(100),
    complaintSearch,
    commentSearch,
  ]);
  const trash = [...(trashComplaints.data || []).map(row => ({ ...row, display_name: row.name, target_type: 'complaint' })), ...(trashComments.data || []).map(row => ({ ...row, target_type: 'comment' }))];
  const reportsWithContent = await Promise.all((recentReports.data || []).map(async report => {
    const table = report.content_type === 'complaint' ? 'complaints' : 'comments';
    const { data } = await auth.db.from(table).select(report.content_type === 'complaint' ? 'name,description,status,deleted_at' : 'display_name,body,status,deleted_at').eq('id', report.content_id).maybeSingle();
    return { ...report, content: data };
  }));
  return NextResponse.json({ stats: { complaints: complaints.count || 0, comments: comments.count || 0, reports: reports.count || 0 }, reported: reportsWithContent, trash, complaints: recentComplaints.data || [], comments: recentComments.data || [] }, { headers: { 'Cache-Control': 'no-store' } });
}
export async function PATCH(req: NextRequest) {
  const auth = await authorize(req); if (!auth) return NextResponse.json({ error: 'অ্যাক্সেস পাওয়া যায়নি' }, { status: 401 });
  const body = await readJsonRequest(req, 8_192);
  if (!body.ok) return NextResponse.json({ error: 'অনুরোধ সঠিক নয়' }, { status: body.tooLarge ? 413 : 400 });
  const parsed = z.object({ action: z.enum(['delete', 'restore']), id: z.string().uuid(), permanent: z.boolean().optional().default(false) }).safeParse(body.value);
  if (!parsed.success) return NextResponse.json({ error: 'অ্যাকশন সঠিক নয়' }, { status: 400 });
  const input = parsed.data;
  const tables = ['complaints', 'comments']; let target: string | null = null;
  for (const table of tables) { const { data } = await auth.db.from(table).select('id').eq('id', input.id).maybeSingle(); if (data) { target = table; break; } }
  if (!target) return NextResponse.json({ error: 'কনটেন্ট পাওয়া যায়নি' }, { status: 404 });
  const before = await auth.db.from(target).select('*').eq('id', input.id).single(); let result;
  if (input.action === 'restore') result = await auth.db.from(target).update({ deleted_at: null, deleted_by: null, status: 'published' }).eq('id', input.id);
  else if (input.permanent === true) result = await auth.db.from(target).delete().eq('id', input.id);
  else result = await auth.db.from(target).update({ deleted_at: new Date().toISOString(), deleted_by: auth.user.id }).eq('id', input.id);
  if (result.error) return NextResponse.json({ error: 'পরিবর্তন করা যায়নি' }, { status: 500 });
  await auth.db.from('admin_audit_logs').insert({ admin_id: auth.user.id, action: `${input.action}${input.permanent ? '_permanent' : ''}`, target_type: target === 'complaints' ? 'complaint' : 'comment', target_id: input.id, previous_data: before.data });
  await auth.db.from('content_reports').update({ resolved_at: new Date().toISOString(), resolved_by: auth.user.id }).eq('content_id', input.id).eq('content_type', target === 'complaints' ? 'complaint' : 'comment');
  return NextResponse.json({ success: true });
}
