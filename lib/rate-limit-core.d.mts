export type RateLimitDecision = { allowed: true } | { allowed: false; reason: "limited" | "unavailable" };
export function usableRateLimitSalt(salt: string | undefined): boolean;
export function hashRateLimitKey(salt: string, key: string): string;
export function classifyRateLimitResult(data: unknown, error: unknown): RateLimitDecision;
export function rateLimitHttpStatus(decision: RateLimitDecision): 200 | 429 | 503;
export function trustedClientIp(headers: Pick<Headers, "get">, isVercel: boolean, trustedHeader?: string): string;
