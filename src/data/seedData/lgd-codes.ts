// BHUMI-SETU Local Government Directory (LGD) Reference Database
// Source: Ministry of Panchayati Raj LGD Portal (https://lgdirectory.gov.in)

export interface LgdVillageEntry {
  id: string;
  state_code: number;
  state_name: string;
  district_code: number;
  district_name: string;
  taluka_code: number;
  taluka_name: string;
  village_code: number;
  village_name: string;
  population: number;
  source: string;
}

export const LGD_VILLAGE_DIRECTORY: LgdVillageEntry[] = [
  // KARNATAKA (State Code: 29)
  // Bengaluru Urban (572)
  { id: 'lgd-29-572-590012', state_code: 29, state_name: 'Karnataka', district_code: 572, district_name: 'Bengaluru Urban', taluka_code: 5401, taluka_name: 'Devanahalli', village_code: 590012, village_name: 'Ramagondanahalli', population: 4850, source: 'https://lgdirectory.gov.in' },
  { id: 'lgd-29-572-590013', state_code: 29, state_name: 'Karnataka', district_code: 572, district_name: 'Bengaluru Urban', taluka_code: 5401, taluka_name: 'Devanahalli', village_code: 590013, village_name: 'Avathi', population: 3920, source: 'https://lgdirectory.gov.in' },
  { id: 'lgd-29-572-590025', state_code: 29, state_name: 'Karnataka', district_code: 572, district_name: 'Bengaluru Urban', taluka_code: 5402, taluka_name: 'Yelahanka', village_code: 590025, village_name: 'Kogilu', population: 6200, source: 'https://lgdirectory.gov.in' },
  { id: 'lgd-29-572-590026', state_code: 29, state_name: 'Karnataka', district_code: 572, district_name: 'Bengaluru Urban', taluka_code: 5402, taluka_name: 'Yelahanka', village_code: 590026, village_name: 'Bagalur', population: 8140, source: 'https://lgdirectory.gov.in' },
  { id: 'lgd-29-572-590035', state_code: 29, state_name: 'Karnataka', district_code: 572, district_name: 'Bengaluru Urban', taluka_code: 5404, taluka_name: 'Bengaluru East', village_code: 590035, village_name: 'Varthur', population: 14200, source: 'https://lgdirectory.gov.in' },
  
  // Mysuru (573)
  { id: 'lgd-29-573-591040', state_code: 29, state_name: 'Karnataka', district_code: 573, district_name: 'Mysuru', taluka_code: 5410, taluka_name: 'Mysuru', village_code: 591040, village_name: 'Yelwal', population: 8400, source: 'https://lgdirectory.gov.in' },
  { id: 'lgd-29-573-591041', state_code: 29, state_name: 'Karnataka', district_code: 573, district_name: 'Mysuru', taluka_code: 5410, taluka_name: 'Mysuru', village_code: 591041, village_name: 'Hebbal', population: 11200, source: 'https://lgdirectory.gov.in' },
  { id: 'lgd-29-573-591088', state_code: 29, state_name: 'Karnataka', district_code: 573, district_name: 'Mysuru', taluka_code: 5411, taluka_name: 'Nanjangud', village_code: 591088, village_name: 'Immavu', population: 3900, source: 'https://lgdirectory.gov.in' },

  // Belagavi (556)
  { id: 'lgd-29-556-592015', state_code: 29, state_name: 'Karnataka', district_code: 556, district_name: 'Belagavi', taluka_code: 5420, taluka_name: 'Belagavi', village_code: 592015, village_name: 'Honaga', population: 5100, source: 'https://lgdirectory.gov.in' },
  { id: 'lgd-29-556-592016', state_code: 29, state_name: 'Karnataka', district_code: 556, district_name: 'Belagavi', taluka_code: 5420, taluka_name: 'Belagavi', village_code: 592016, village_name: 'Kakati', population: 7600, source: 'https://lgdirectory.gov.in' },

  // Dharwad (561)
  { id: 'lgd-29-561-593005', state_code: 29, state_name: 'Karnataka', district_code: 561, district_name: 'Dharwad', taluka_code: 5430, taluka_name: 'Hubballi', village_code: 593005, village_name: 'Rayapur', population: 7300, source: 'https://lgdirectory.gov.in' },
  { id: 'lgd-29-561-593006', state_code: 29, state_name: 'Karnataka', district_code: 561, district_name: 'Dharwad', taluka_code: 5430, taluka_name: 'Hubballi', village_code: 593006, village_name: 'Tarihal', population: 5800, source: 'https://lgdirectory.gov.in' },

  // Mandya (575)
  { id: 'lgd-29-575-594012', state_code: 29, state_name: 'Karnataka', district_code: 575, district_name: 'Mandya', taluka_code: 5442, taluka_name: 'Srirangapatna', village_code: 594012, village_name: 'Ganjam', population: 9100, source: 'https://lgdirectory.gov.in' },
  { id: 'lgd-29-575-594013', state_code: 29, state_name: 'Karnataka', district_code: 575, district_name: 'Mandya', taluka_code: 5442, taluka_name: 'Srirangapatna', village_code: 594013, village_name: 'Palahalli', population: 4200, source: 'https://lgdirectory.gov.in' },

  // MAHARASHTRA (State Code: 27)
  // Pune (521)
  { id: 'lgd-27-521-550012', state_code: 27, state_name: 'Maharashtra', district_code: 521, district_name: 'Pune', taluka_code: 4201, taluka_name: 'Haveli', village_code: 550012, village_name: 'Wagholi', population: 24500, source: 'https://lgdirectory.gov.in' },
  { id: 'lgd-27-521-550013', state_code: 27, state_name: 'Maharashtra', district_code: 27, district_name: 'Pune', taluka_code: 4201, taluka_name: 'Haveli', village_code: 550013, village_name: 'Uruli Kanchan', population: 19800, source: 'https://lgdirectory.gov.in' },
  { id: 'lgd-27-521-550045', state_code: 27, state_name: 'Maharashtra', district_code: 521, district_name: 'Pune', taluka_code: 4205, taluka_name: 'Mulshi', village_code: 550045, village_name: 'Hinjawadi', population: 18200, source: 'https://lgdirectory.gov.in' },
  { id: 'lgd-27-521-550046', state_code: 27, state_name: 'Maharashtra', district_code: 521, district_name: 'Pune', taluka_code: 4205, taluka_name: 'Mulshi', village_code: 550046, village_name: 'Pirangut', population: 12400, source: 'https://lgdirectory.gov.in' },

  // Mumbai Suburban (519)
  { id: 'lgd-27-519-549010', state_code: 27, state_name: 'Maharashtra', district_code: 519, district_name: 'Mumbai Suburban', taluka_code: 4191, taluka_name: 'Borivali', village_code: 549010, village_name: 'Gorai', population: 9400, source: 'https://lgdirectory.gov.in' },
  { id: 'lgd-27-519-549011', state_code: 27, state_name: 'Maharashtra', district_code: 519, district_name: 'Mumbai Suburban', taluka_code: 4192, taluka_name: 'Andheri', village_code: 549011, village_name: 'Versova', population: 31000, source: 'https://lgdirectory.gov.in' },

  // Nagpur (505)
  { id: 'lgd-27-505-545020', state_code: 27, state_name: 'Maharashtra', district_code: 505, district_name: 'Nagpur', taluka_code: 4151, taluka_name: 'Hingna', village_code: 545020, village_name: 'Butibori', population: 14800, source: 'https://lgdirectory.gov.in' },
  { id: 'lgd-27-505-545021', state_code: 27, state_name: 'Maharashtra', district_code: 505, district_name: 'Nagpur', taluka_code: 4152, taluka_name: 'Kamptee', village_code: 545021, village_name: 'Kanhan', population: 11600, source: 'https://lgdirectory.gov.in' },

  // Nashik (516)
  { id: 'lgd-27-516-547035', state_code: 27, state_name: 'Maharashtra', district_code: 516, district_name: 'Nashik', taluka_code: 4171, taluka_name: 'Niphad', village_code: 547035, village_name: 'Pimplgaon Baswant', population: 21000, source: 'https://lgdirectory.gov.in' },
  { id: 'lgd-27-516-547036', state_code: 27, state_name: 'Maharashtra', district_code: 516, district_name: 'Nashik', taluka_code: 4171, taluka_name: 'Niphad', village_code: 547036, village_name: 'Ozar', population: 17500, source: 'https://lgdirectory.gov.in' },

  // Chhatrapati Sambhajinagar (515)
  { id: 'lgd-27-515-546008', state_code: 27, state_name: 'Maharashtra', district_code: 515, district_name: 'Chhatrapati Sambhajinagar', taluka_code: 4160, taluka_name: 'Aurangabad', village_code: 546008, village_name: 'Shendra', population: 11300, source: 'https://lgdirectory.gov.in' },
  { id: 'lgd-27-515-546009', state_code: 27, state_name: 'Maharashtra', district_code: 515, district_name: 'Chhatrapati Sambhajinagar', taluka_code: 4160, taluka_name: 'Aurangabad', village_code: 546009, village_name: 'Waluj', population: 28400, source: 'https://lgdirectory.gov.in' },
];
