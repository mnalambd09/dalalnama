import { z } from 'zod';

const phonePattern = /^(?:\+?88)?01[3-9]\d{8}$/;
const normalized = (value: string) => {
  const digits = value.replace(/[^\d+]/g, '');
  if (digits.startsWith('+880')) return `0${digits.slice(4)}`;
  if (digits.startsWith('880')) return `0${digits.slice(3)}`;
  return digits;
};
// Reject common high-risk identifiers before storage or publication.
const sensitive = /\b(?:\d{10,17}|\d{2,3}-\d{7,8}|nid|national id|passport)\b|পাসপোর্ট|জাতীয় পরিচয়পত্র|জাতীয় পরিচয়পত্র|এনআইডি|ঠিকানা\s*[:：]/i;
const normalizeBanglaDigits = (value: string) => value.replace(/[০-৯]/g, digit => String('০১২৩৪৫৬৭৮৯'.indexOf(digit)));
const prohibitedComment = /\b(?:kill|murder|threat|nid|passport|national id)\b|পাসপোর্ট|এনআইডি|জাতীয় পরিচয়পত্র|জাতীয় পরিচয়পত্র|হত্যা|মেরে\s*ফেল/i;

export const complaintSchema = z.object({
  name: z.string().trim().min(2, 'নাম অন্তত ২ অক্ষরের হতে হবে').max(100),
  phone: z.string().trim().transform(normalized).pipe(z.string().regex(phonePattern, 'বাংলাদেশের সঠিক মোবাইল নম্বর দিন')),
  division: z.string().trim().min(1, 'বিভাগ নির্বাচন করুন').max(80),
  district: z.string().trim().min(1, 'জেলা নির্বাচন করুন').max(80),
  upazila: z.string().trim().min(1, 'উপজেলা নির্বাচন করুন').max(80),
  description: z.string().trim().min(50, 'ঘটনার বিবরণ অন্তত ৫০ অক্ষরে লিখুন').max(5000),
  consent: z.boolean().refine(Boolean, 'জমা দেওয়ার আগে সম্মতি দিন'),
  businessContactConsent: z.boolean().optional().default(false),
  website: z.string().max(0).optional(),
}).superRefine((value, ctx) => {
  if (sensitive.test(normalizeBanglaDigits(`${value.description} ${value.name}`))) ctx.addIssue({ code: 'custom', path: ['description'], message: 'বিবরণে পরিচয়পত্র নম্বর বা সংবেদনশীল তথ্য দেবেন না' });
  if (value.businessContactConsent !== true) return;
  // Explicit confirmation is required before any full phone number can be public.
  if (!value.phone) ctx.addIssue({ code: 'custom', path: ['businessContactConsent'], message: 'ব্যবসায়িক নম্বর নিশ্চিত করুন' });
});

export const reportSchema = z.object({ contentId: z.string().uuid(), contentType: z.enum(['complaint', 'comment']), reason: z.enum(['personal_info', 'harassment', 'inaccurate', 'other']), details: z.string().trim().max(1000).optional(), website: z.string().max(0).optional() });

export const commentSchema = z.object({
  complaintId: z.string().uuid(),
  displayName: z.string().trim().min(2).max(60),
  body: z.string().trim().min(5).max(1200),
  website: z.string().max(0).optional(),
}).superRefine((value, ctx) => {
  if (prohibitedComment.test(value.body) || sensitive.test(normalizeBanglaDigits(`${value.displayName} ${value.body}`))) {
    ctx.addIssue({ code: 'custom', path: ['body'], message: 'মন্তব্যে হুমকি বা ব্যক্তিগত সংবেদনশীল তথ্য দেওয়া যাবে না' });
  }
});
