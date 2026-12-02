# Bangladesh administrative hierarchy

`all-division.json`, `all-district.json`, and `all-upazila.json` are the bilingual CC BY 4.0 files from [open-admin-data/bangladesh-administrative-divisions](https://github.com/open-admin-data/bangladesh-administrative-divisions). The upstream snapshot contains 8 divisions, 64 districts, and 495 upazilas (dataset release checked 2 December 2026).

The [Bangladesh National Portal upazila directory](https://bangladesh.gov.bd/views/upazila-list/) currently reports 502 upazilas and includes these seven additional records absent from that snapshot: Mokamtala (Bogura), Chandraganj (Lakshmipur), Bhully and Ruhia (Thakurgaon), Fatikchhari North (Chattogram), South Gafargaon (Mymensingh), and Bangara (Cumilla). `lib/locations.ts` merges these portal-listed names into their existing districts and checks that the resulting hierarchy is exactly 8/64/502. It throws instead of serving a partial or unverified list.

Refresh the upstream JSON from its repository and recheck the count and supplemental records against the National Portal when updating this data.
