import divisionData from '@/data/locations/all-division.json';
import districtData from '@/data/locations/all-district.json';
import upazilaData from '@/data/locations/all-upazila.json';

export type Place = { name: string; en: string };
export type Division = Place & { districts: (Place & { upazilas: Place[] })[] };
type Item = { id: string; name: { local: string; en: string }; parent?: { id: string } | null };

const additions: [string, string, string, string][] = [
  ['Bogura', 'বগুড়া', 'মোকামতলা', 'Mokamtala'],
  ['Lakshmipur', 'লক্ষ্মীপুর', 'চন্দ্রগঞ্জ', 'Chandraganj'],
  ['Thakurgaon', 'ঠাকুরগাঁও', 'ভূল্লী', 'Bhullee'],
  ['Thakurgaon', 'ঠাকুরগাঁও', 'রুহিয়া', 'Ruhia'],
  ['Chattogram', 'চট্টগ্রাম', 'ফটিকছড়ি উত্তর', 'Fatikchhari North'],
  ['Mymensingh', 'ময়মনসিংহ', 'দক্ষিণ গফরগাঁও', 'South Gafargaon'],
  ['Cumilla', 'কুমিল্লা', 'বাঙ্গরা', 'Bangara'],
];

const englishAliases: Record<string, string[]> = { Bogura: ['Bogra'], Cumilla: ['Comilla'], Chattogram: ['Chittagong'] };
const bengaliAliases: Record<string, string[]> = { বগুড়া: ['বগুড়া'], ময়মনসিংহ: ['ময়মনসিংহ'] };
const children = (list: Item[], parentId: string) => list.filter(item => item.parent?.id === parentId);

export function getBangladeshLocations(): Division[] {
  const divisions = divisionData as unknown as Item[];
  const districts = districtData as unknown as Item[];
  const upazilas = upazilaData as unknown as Item[];
  const result: Division[] = divisions.map(division => ({
    name: division.name.local,
    en: division.name.en,
    districts: children(districts, division.id).map(district => ({
      name: district.name.local,
      en: district.name.en,
      upazilas: children(upazilas, district.id).map(upazila => ({ name: upazila.name.local, en: upazila.name.en })),
    })),
  }));

  for (const [districtEn, districtBn, name, en] of additions) {
    const district = result.flatMap(division => division.districts).find(item =>
      item.en.toLowerCase() === districtEn.toLowerCase()
      || englishAliases[districtEn]?.some(alias => item.en.toLowerCase() === alias.toLowerCase())
      || [districtBn, ...(bengaliAliases[districtBn] || [])].includes(item.name));
    if (!district) throw new Error(`Official district not found for upazila: ${name}`);
    if (!district.upazilas.some(upazila => upazila.name === name)) district.upazilas.push({ name, en });
  }

  const districtCount = result.reduce((sum, division) => sum + division.districts.length, 0);
  const upazilaCount = result.reduce((sum, division) => sum + division.districts.reduce((sub, district) => sub + district.upazilas.length, 0), 0);
  if (result.length !== 8 || districtCount !== 64 || upazilaCount !== 502) {
    throw new Error(`Location hierarchy count mismatch: ${result.length} divisions, ${districtCount} districts, ${upazilaCount} upazilas`);
  }
  return result;
}
