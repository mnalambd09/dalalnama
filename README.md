# DalalNama

Bengali-first public awareness platform for sharing overseas employment and recruitment experiences. Complaints and comments publish immediately and remain clearly labeled as **unverified allegations**. Private phone numbers are masked; a phone number is public only after the submitter confirms it is a publicly used business contact and confirms a lawful basis to share it.

## Stack

- Next.js 16 App Router and strict TypeScript
- Tailwind CSS and Lucide icons
- Supabase Auth and PostgreSQL with RLS
- Server-only Supabase service role for validated routes
- Vercel compatible

## Run locally

1. Install Node.js 20.9 or newer and run `npm install`.
2. Create a Supabase project and copy `.env.example` to `.env.local`.
3. Set the project URL, anon key, service-role key, and a long random `IP_HASH_SALT`. Never expose the service-role key in a `NEXT_PUBLIC_` variable.
4. Apply `supabase/migrations/202612020001_initial_schema.sql` for a new database. For an existing database created from the earlier schema, apply `202612020002_audit_corrections.sql` after the initial migration.
5. In Supabase Auth, create administrator accounts manually. Set `app_metadata` to `{"role":"admin"}` for each authorized account. Public registration is not implemented.
6. Run `npm run dev`.

Without Supabase credentials, the public pages show empty states. Submission and admin services stay unavailable until configured.

## Deploy

Deploy to Vercel and set all environment variables in the project settings. Store `SUPABASE_SERVICE_ROLE_KEY` and `IP_HASH_SALT` as Vercel **Secret** variables; the `NEXT_PUBLIC_` URL and anon/publishable key are public Config values. Apply the SQL migration before enabling submissions. Keep public Auth sign-up disabled. Only server routes can use the service-role secret; admin routes verify the Supabase user and the non-user-editable `app_metadata.role` claim on every request. Vercel environment changes apply to new deployments, not deployments that already exist.

Rate limits use an atomic PostgreSQL RPC so they work across serverless instances. Configure a cryptographically random `IP_HASH_SALT` of at least 32 bytes; requests fail closed if it or the RPC is unavailable. Vercel deployments use its platform-forwarded client IP headers. Outside Vercel, configure `TRUSTED_CLIENT_IP_HEADER` only for a header supplied by a trusted proxy; otherwise requests share a conservative `unknown` bucket. Rate-limit configuration/RPC failures return 503, while actual quota exhaustion returns 429. Public read limits allow 600 requests per IP per 10 minutes; write limits remain low. Comments publish immediately. Three distinct reporter hashes temporarily hide a complaint or comment; admins can restore or remove any content, and can permanently delete items from the trash.

## Location data

`lib/locations.ts` loads the bundled bilingual hierarchy in `data/locations` for repeatable, network-independent dropdowns. The upstream [open-admin-data](https://github.com/open-admin-data/bangladesh-administrative-divisions) snapshot is CC BY 4.0 and contains 8 divisions, 64 districts, and 495 upazilas. The [Bangladesh National Portal upazila directory](https://bangladesh.gov.bd/views/upazila-list/) lists 502; the seven portal-listed additions are documented with their district mappings in `data/locations/README.md`. The loader checks for exactly 8/64/502 records and fails instead of serving partial data.

Run `npm test`, `npm run lint`, `npm run typecheck`, and `npm run build` for the available checks.

## Before public launch

- Publish a monitored takedown/contact address and make it available on the privacy page.
- Have Bangladesh counsel review the terms, publication practices, retention period, and complaint removal workflow.
- Confirm Supabase backups, Auth settings, database region, and Vercel environment separation.
- Add shared observability and an operational moderation schedule.

The platform is an awareness tool, not a government complaint channel or legal advice service.
