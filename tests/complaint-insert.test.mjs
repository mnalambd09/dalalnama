import assert from "node:assert/strict";
import test from "node:test";
import { insertComplaint } from "../lib/complaint-insert.mjs";

const fixture = {
  name: "Submitter",
  phone: "01712345678",
  division: "ঢাকা",
  district: "ঢাকা",
  upazila: "ধামরাই",
  description: "A sufficiently detailed account of the alleged recruitment experience.",
};

function fakeDatabase() {
  const state = { table: null, record: null };
  return {
    state,
    from(table) {
      state.table = table;
      return { insert: async record => { state.record = record; return { error: null }; } };
    },
  };
}

test("healthy complaint insert publishes as unverified and keeps personal phone private", async () => {
  const db = fakeDatabase();
  const result = await insertComplaint(db, fixture, "203.0.113.10", "a".repeat(64));
  assert.deepEqual(result, { error: null });
  assert.equal(db.state.table, "complaints");
  assert.equal(db.state.record.status, "published");
  assert.equal(db.state.record.verified, false);
  assert.equal(db.state.record.phone_visibility, "private");
  assert.equal(db.state.record.business_contact_consent, false);
  assert.equal(db.state.record.submitter_ip_hash.length, 64);
});

test("only explicit business-contact consent sets public phone visibility", async () => {
  const db = fakeDatabase();
  await insertComplaint(db, { ...fixture, businessContactConsent: true }, "203.0.113.10", "a".repeat(64));
  assert.equal(db.state.record.phone_visibility, "business");
  assert.equal(db.state.record.business_contact_consent, true);
});
