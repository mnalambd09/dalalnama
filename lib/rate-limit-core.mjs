import { createHmac } from "node:crypto";

export function usableRateLimitSalt(salt) {
  return typeof salt === "string"
    && Buffer.byteLength(salt, "utf8") >= 32
    && !/^(GENERATE_|YOUR_|<.*>)$/i.test(salt.trim());
}

export function hashRateLimitKey(salt, key) {
  return createHmac("sha256", salt).update(key).digest("hex");
}

export function classifyRateLimitResult(data, error) {
  if (error || typeof data !== "boolean") return { allowed: false, reason: "unavailable" };
  return data ? { allowed: true } : { allowed: false, reason: "limited" };
}

export function rateLimitHttpStatus(decision) {
  if (decision.allowed) return 200;
  return decision.reason === "limited" ? 429 : 503;
}

export function trustedClientIp(headers, isVercel, trustedHeader = "") {
  const configuredHeader = /^[a-z0-9-]{1,64}$/i.test(trustedHeader) ? trustedHeader.toLowerCase() : "";
  const raw = isVercel
    ? headers.get("x-vercel-forwarded-for") || headers.get("x-forwarded-for")
    : configuredHeader ? headers.get(configuredHeader) : null;
  const ip = raw?.split(",")[0]?.trim();
  return ip && ip.length <= 128 ? ip : "unknown";
}
