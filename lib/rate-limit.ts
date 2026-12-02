import { createHmac } from 'crypto';
import { adminDb } from './supabase-admin';
export async function allowRequest(key: string, limit = 3, windowSeconds = 3600) {
  const db = adminDb(), salt = process.env.IP_HASH_SALT;
  if (!db || !salt) return false;
  const opaqueKey = createHmac('sha256', salt).update(key).digest('hex');
  const { data, error } = await db.rpc('consume_rate_limit', { p_key: opaqueKey, p_limit: limit, p_window_seconds: windowSeconds });
  return !error && data === true;
}
