import assert from "node:assert/strict";
import test from "node:test";
import { ApiResponseError, arrayOf, readApiObject } from "../lib/client-api.mjs";

test("API consumer gets a typed error for 429 JSON responses", async () => {
  await assert.rejects(
    readApiObject(new Response(JSON.stringify({ error: "Rate limited" }), { status: 429 })),
    error => error instanceof ApiResponseError && error.status === 429 && error.message === "Rate limited",
  );
});

test("API consumer preserves the service-unavailable status without parsing secrets", async () => {
  await assert.rejects(
    readApiObject(new Response(JSON.stringify({ error: "Service unavailable", code: "RATE_LIMIT_UNAVAILABLE" }), { status: 503 })),
    error => error instanceof ApiResponseError && error.status === 503 && error.message === "Service unavailable",
  );
});

test("API consumer handles non-JSON and non-object responses without throwing JSON errors", async () => {
  await assert.rejects(
    readApiObject(new Response("<html>upstream error</html>", { status: 502 })),
    error => error instanceof ApiResponseError && error.status === 502,
  );
  await assert.rejects(
    readApiObject(new Response("not json", { status: 200 })),
    error => error instanceof ApiResponseError && error.status === 200 && error.message.includes("invalid JSON"),
  );
  await assert.rejects(
    readApiObject(new Response("[]", { status: 200 })),
    error => error instanceof ApiResponseError && error.status === 200,
  );
});

test("missing or malformed API arrays safely normalize to an empty list", () => {
  const isString = value => typeof value === "string";
  assert.deepEqual(arrayOf(undefined, isString), []);
  assert.deepEqual(arrayOf({ items: [] }, isString), []);
  assert.deepEqual(arrayOf(["safe", null, 4], isString), ["safe"]);
});
