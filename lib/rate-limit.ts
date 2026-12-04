import { adminDb } from './supabase-admin';
import { NextResponse } from 'next/server';
import { classifyRateLimitResult, hashRateLimitKey, usableRateLimitSalt } from './rate-limit-core.mjs';
import { rateLimitHttpStatus } from './rate-limit-core.mjs';
import type { RateLimitDecision } from './rate-limit-core.mjs';

function safeErrorCode(error: unknown) {
  if (!error || typeof error !== 'object' || !('code' in error)) return undefined;
  const code = (error as { code?: unknown }).code;
  return typeof code === 'string' && /^[A-Z0-9_]{1,32}$/.test(code) ? code : undefined;
}

function logRateLimitUnavailable(stage: string, error?: unknown) {
  const code = safeErrorCode(error);
  console.error('[rate-limit] unavailable', code ? { stage, code } : { stage });
}

export async function allowRequest(key: string, limit = 3, windowSeconds = 3600): Promise<RateLimitDecision> {
  const salt = process.env.IP_HASH_SALT;
  if (typeof salt !== 'string' || !usableRateLimitSalt(salt)) {
    logRateLimitUnavailable('salt_configuration');
    return { allowed: false, reason: 'unavailable' };
  }
  try {
    const db = adminDb();
    if (!db) {
      logRateLimitUnavailable('supabase_client_configuration');
      return { allowed: false, reason: 'unavailable' };
    }
    const { data, error } = await db.rpc('consume_rate_limit', {
      p_key: hashRateLimitKey(salt, key),
      p_limit: limit,
      p_window_seconds: windowSeconds,
    });
    if (error) {
      logRateLimitUnavailable('rpc_request', error);
      return { allowed: false, reason: 'unavailable' };
    }
    if (typeof data !== 'boolean') {
      logRateLimitUnavailable('rpc_response');
      return { allowed: false, reason: 'unavailable' };
    }
    return classifyRateLimitResult(data, error);
  } catch (error) {
    logRateLimitUnavailable('rpc_exception', error);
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
