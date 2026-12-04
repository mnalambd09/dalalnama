import assert from "node:assert/strict";
import test from "node:test";
import { classifyAdminSignIn, isAdminUser } from "../lib/admin-auth.mjs";

test("admin authorization accepts the protected app_metadata role formats", () => {
  assert.equal(isAdminUser({ app_metadata: { role: "admin" } }), true);
  assert.equal(isAdminUser({ app_metadata: { roles: ["reviewer", "admin"] } }), true);
  assert.equal(isAdminUser({ app_metadata: { role: "user" } }), false);
  assert.equal(isAdminUser({ user_metadata: { role: "admin" } }), false);
  assert.equal(isAdminUser(null), false);
});

test("login diagnostics distinguish Auth error, missing user/session, role failure, and success", () => {
  assert.equal(classifyAdminSignIn({ error: new Error("hidden"), user: null, session: null }), "auth_error");
  assert.equal(classifyAdminSignIn({ error: null, user: null, session: null }), "missing_user");
  assert.equal(classifyAdminSignIn({ error: null, user: { app_metadata: { role: "admin" } }, session: null }), "missing_session");
  assert.equal(classifyAdminSignIn({ error: null, user: { app_metadata: {} }, session: {} }), "not_admin");
  assert.equal(classifyAdminSignIn({ error: null, user: { app_metadata: { role: "admin" } }, session: {} }), "ok");
});
