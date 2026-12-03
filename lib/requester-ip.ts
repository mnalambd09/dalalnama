import type { NextRequest } from 'next/server';
import { trustedClientIp } from './rate-limit-core.mjs';

// Vercel overwrites these platform headers. Outside Vercel, only trust a
// forwarding header explicitly configured by the deployment operator.
export function requesterIp(request: NextRequest) {
  return trustedClientIp(
    request.headers,
    process.env.VERCEL === '1',
    process.env.TRUSTED_CLIENT_IP_HEADER || '',
  );
}
