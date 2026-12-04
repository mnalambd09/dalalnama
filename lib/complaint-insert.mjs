import { createHmac } from "node:crypto";

export async function insertComplaint(db, complaint, ip, salt) {
  const ipHash = typeof salt === "string" && salt.length > 0
    ? createHmac("sha256", salt).update(ip).digest("hex")
    : null;
  const businessContactConsent = complaint.businessContactConsent === true;
  const record = {
    name: complaint.name,
    phone_number: complaint.phone,
    phone_visibility: businessContactConsent ? "business" : "private",
    business_contact_consent: businessContactConsent,
    division: complaint.division,
    district: complaint.district,
    upazila: complaint.upazila,
    description: complaint.description,
    status: "published",
    verified: false,
    submitter_ip_hash: ipHash,
  };
  const { error } = await db.from("complaints").insert(record);
  return { error };
}
