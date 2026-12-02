export type PublicComplaint = { id: string; name: string; phone_public: string; division: string; district: string; upazila: string; description: string; created_at: string };
export function maskPhone(phone: string) { const digits = phone.replace(/\D/g, ''); return digits.length >= 8 ? `${digits.slice(0, 5)}••••${digits.slice(-2)}` : '••••••••••'; }
