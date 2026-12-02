import type { NextRequest } from 'next/server';

// This app is deployed behind Vercel, which sets this platform-controlled header.
// Never trust the first x-forwarded-for entry supplied by a client.
export function requesterIp(request: NextRequest) {
  return request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
}
