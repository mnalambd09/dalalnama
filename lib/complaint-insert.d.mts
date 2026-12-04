type ComplaintData = {
  name: string;
  phone: string;
  businessContactConsent?: boolean;
  division: string;
  district: string;
  upazila: string;
  description: string;
};
type ComplaintDatabase = { from(table: "complaints"): { insert(record: Record<string, unknown>): PromiseLike<{ error: unknown }> } };
export function insertComplaint(db: ComplaintDatabase, complaint: ComplaintData, ip: string, salt: string | undefined): Promise<{ error: unknown }>;
