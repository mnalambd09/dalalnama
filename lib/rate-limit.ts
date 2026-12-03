import { adminDb } from './supabase-admin';
import { NextResponse } from 'next/server';
import { classifyRateLimitResult, hashRateLimitKey, usableRateLimitSalt } from './rate-limit-core.mjs';
import { rateLimitHttpStatus } from './rate-limit-core.mjs';
import type { RateLimitDecision } from './rate-limit-core.mjs';

export async function allowRequest(key: string, limit = 3, windowSeconds = 3600): Promise<RateLimitDecision> {
  const salt = process.env.IP_HASH_SALT;
  if (typeof salt !== 'string' || !usableRateLimitSalt(salt)) return { allowed: false, reason: 'unavailable' };
  const db = adminDb();
  if (!db) return { allowed: false, reason: 'unavailable' };
  try {
    const { data, error } = await db.rpc('consume_rate_limit', {
      p_key: hashRateLimitKey(salt, key),
      p_limit: limit,
      p_window_seconds: windowSeconds,
    });
    return classifyRateLimitResult(data, error);
  } catch {
    return { allowed: false, reason: 'unavailable' };
  }
}

export function rateLimitFailure(decision: RateLimitDecision, message: string, windowSeconds: number) {
  if (decision.allowed) return null;
  const status = rateLimitHttpStatus(decision);
  const error = status === 429 ? message : 'অনুরোধ সেবা সাময়িকভাবে পাওয়া যাচ্ছে না। পরে আবার চেষ্টা করুন।';
  const headers = status === 429 ? { 'Retry-After': String(windowSeconds) } : undefined;
  return NextResponse.json({ error, code: status === 429 ? 'RATE_LIMITED' : 'RATE_LIMIT_UNAVAILABLE' }, { status, headers });
}
