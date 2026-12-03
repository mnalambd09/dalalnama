import assert from "node:assert/strict";
import test from "node:test";
import {
  classifyRateLimitResult,
  hashRateLimitKey,
  rateLimitHttpStatus,
  trustedClientIp,
  usableRateLimitSalt,
} from "../lib/rate-limit-core.mjs";

test("configured high-entropy salt produces a keyed, fixed-length bucket hash", () => {
  const salt = "a".repeat(64);
  const first = hashRateLimitKey(salt, "search:203.0.113.10");
  assert.match(first, /^[a-f0-9]{64}$/);
  assert.notEqual(first, hashRateLimitKey(salt, "search:203.0.113.11"));
  assert.notEqual(first, hashRateLimitKey("b".repeat(64), "search:203.0.113.10"));
  assert.equal(usableRateLimitSalt(salt), true);
  assert.equal(usableRateLimitSalt("short"), false);
});

test("RPC quota rejection is 429, infrastructure failure is 503", () => {
  const allowed = classifyRateLimitResult(true, null);
  const limited = classifyRateLimitResult(false, null);
  const unavailable = classifyRateLimitResult(null, new Error("RPC unavailable"));
  assert.deepEqual(allowed, { allowed: true });
  assert.deepEqual(limited, { allowed: false, reason: "limited" });
  assert.deepEqual(unavailable, { allowed: false, reason: "unavailable" });
  assert.equal(rateLimitHttpStatus(allowed), 200);
  assert.equal(rateLimitHttpStatus(limited), 429);
  assert.equal(rateLimitHttpStatus(unavailable), 503);
});

test("client IP comes only from Vercel or explicitly trusted proxy headers", () => {
  const headers = new Headers({
    "x-vercel-forwarded-for": "203.0.113.9, 10.0.0.1",
    "x-forwarded-for": "198.51.100.1",
  });
  assert.equal(trustedClientIp(headers, true), "203.0.113.9");
  assert.equal(trustedClientIp(headers, false), "unknown");
  assert.equal(trustedClientIp(new Headers({ "x-forwarded-for": "198.51.100.1" }), true), "198.51.100.1");
  assert.equal(trustedClientIp(new Headers({ "x-real-ip": "192.0.2.1" }), false, "x-real-ip"), "192.0.2.1");
});
