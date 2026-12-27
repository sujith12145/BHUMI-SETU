// ============================================================================
// KARNATAKA ADMINISTRATIVE BOUNDARIES & LGD CODES (SECTION A & B SPECIFICATION)
// SOURCE: Survey of India ABDB / Ministry of Panchayati Raj LGD Directory (lgdirectory.gov.in)
// State LGD Code: 29 (Karnataka)
// 5 Focal Districts: Bengaluru Urban (572), Mysuru (573), Belagavi (556), Dharwad (561), Mandya (575)
// ============================================================================

export interface KarnatakaDistrict {
  districtCode: string;
  lgdDistrictCode: number;
  name: string;
  headquarters: string;
  population2011: number;
  totalTalukas: number;
  totalVillages: number;
  centerLat: number;
  centerLng: number;
  talukas: KarnatakaTaluka[];
  sourceProvenance: string;
}

export interface KarnatakaTaluka {
  talukaCode: string;
  lgdTalukaCode: number;
  name: string;
  districtName: string;
  villagesCount: number;
  centerLat: number;
  centerLng: number;
  mainVillages: string[];
}

export interface LgdCodeRecord {
  id: string;
  stateCode: number;
  stateName: string;
  districtCode: number;
  districtName: string;
  talukaCode: number;
  talukaName: string;
  villageCode: number;
  villageName: string;
  population2011: number;
  source: string;
}

// ─── 5 KARNATAKA FOCAL DISTRICTS & TALUKAS ──────────────────────────────────
export const KARNATAKA_DISTRICTS: KarnatakaDistrict[] = [
  {
    districtCode: 'KA-BLR',
    lgdDistrictCode: 572,
    name: 'Bengaluru Urban',
    headquarters: 'Bengaluru',
    population2011: 9621551,
    totalTalukas: 5,
    totalVillages: 588,
    centerLat: 12.9716,
    centerLng: 77.5946,
    sourceProvenance: 'Survey of India ABDB & MoPR LGD Directory (lgdirectory.gov.in)',
    talukas: [
      { talukaCode: 'KA-BLR-DEV', lgdTalukaCode: 5401, name: 'Devanahalli', districtName: 'Bengaluru Urban', villagesCount: 112, centerLat: 13.2458, centerLng: 77.7124, mainVillages: ['Devanahalli', 'Ramagondanahalli', 'Avathi', 'Bevinahalli'] },
      { talukaCode: 'KA-BLR-YEL', lgdTalukaCode: 5402, name: 'Yelahanka', districtName: 'Bengaluru Urban', villagesCount: 94, centerLat: 13.1007, centerLng: 77.5963, mainVillages: ['Yelahanka', 'Kogilu', 'Bagalur', 'Jakkur'] },
      { talukaCode: 'KA-BLR-[#S]', lgdTalukaCode: 5403, name: 'Bengaluru South', districtName: 'Bengaluru Urban', villagesCount: 130, centerLat: 12.8800, centerLng: 77.5400, mainVillages: ['Kengeri', 'Uttarahalli', 'Begur', 'Gottigere'] },
      { talukaCode: 'KA-BLR-EST', lgdTalukaCode: 5404, name: 'Bengaluru East', districtName: 'Bengaluru Urban', villagesCount: 108, centerLat: 12.9900, centerLng: 77.7000, mainVillages: ['Varthur', 'Whitefield', 'Bidarahalli', 'Mahadevapura'] },
      { talukaCode: 'KA-BLR-NTH', lgdTalukaCode: 5405, name: 'Bengaluru North', districtName: 'Bengaluru Urban', villagesCount: 144, centerLat: 13.0600, centerLng: 77.5200, mainVillages: ['Dasarahalli', 'Yeshwanthpur', 'Peenya', 'Hesaraghatta'] },
    ],
  },
  {
    districtCode: 'KA-MYS',
    lgdDistrictCode: 573,
    name: 'Mysuru',
    headquarters: 'Mysuru',
    population2011: 3001127,
    totalTalukas: 7,
    totalVillages: 1320,
    centerLat: 12.2958,
    centerLng: 76.6394,
    sourceProvenance: 'Survey of India ABDB & MoPR LGD Directory (lgdirectory.gov.in)',
    talukas: [
      { talukaCode: 'KA-MYS-MYS', lgdTalukaCode: 5410, name: 'Mysuru', districtName: 'Mysuru', villagesCount: 184, centerLat: 12.3086, centerLng: 76.6497, mainVillages: ['Yelwal', 'Hebbal', 'Kadakola', 'Varuna'] },
      { talukaCode: 'KA-MYS-NAN', lgdTalukaCode: 5411, name: 'Nanjangud', districtName: 'Mysuru', villagesCount: 198, centerLat: 12.1198, centerLng: 76.6800, mainVillages: ['Nanjangud', 'Immavu', 'Badanavalu', 'Hullahalli'] },
      { talukaCode: 'KA-MYS-HUN', lgdTalukaCode: 5412, name: 'Hunsur', districtName: 'Mysuru', villagesCount: 210, centerLat: 12.3089, centerLng: 76.2891, mainVillages: ['Hunsur', 'Bilikere', 'Dharmapura', 'Gawadagere'] },
      { talukaCode: 'KA-MYS-TNR', lgdTalukaCode: 5413, name: 'T.Narasipura', districtName: 'Mysuru', villagesCount: 142, centerLat: 12.2120, centerLng: 76.9040, mainVillages: ['T.Narasipura', 'Bannur', 'Sosaie', 'Mugur'] },
    ],
  },
  {
    districtCode: 'KA-BEL',
    lgdDistrictCode: 556,
    name: 'Belagavi',
    headquarters: 'Belagavi',
    population2011: 4779661,
    totalTalukas: 10,
    totalVillages: 1280,
    centerLat: 15.8497,
    centerLng: 74.4977,
    sourceProvenance: 'Survey of India ABDB & MoPR LGD Directory (lgdirectory.gov.in)',
    talukas: [
      { talukaCode: 'KA-BEL-BEL', lgdTalukaCode: 5420, name: 'Belagavi', districtName: 'Belagavi', villagesCount: 135, centerLat: 15.8597, centerLng: 74.5077, mainVillages: ['Honaga', 'Kakati', 'Peeranwadi', 'Sambra'] },
      { talukaCode: 'KA-BEL-GOK', lgdTalukaCode: 5421, name: 'Gokak', districtName: 'Belagavi', villagesCount: 142, centerLat: 16.1667, centerLng: 74.8333, mainVillages: ['Gokak', 'Konnur', 'Lolsur', 'Koujalgi'] },
      { talukaCode: 'KA-BEL-CHK', lgdTalukaCode: 5422, name: 'Chikkodi', districtName: 'Belagavi', villagesCount: 156, centerLat: 16.4333, centerLng: 74.6000, mainVillages: ['Chikkodi', 'Nippani', 'Sadalga', 'Kharoshi'] },
      { talukaCode: 'KA-BEL-BAI', lgdTalukaCode: 5423, name: 'Bailhongal', districtName: 'Belagavi', villagesCount: 128, centerLat: 15.8167, centerLng: 74.8500, mainVillages: ['Bailhongal', 'Nesaragi', 'Sampagaon', 'Devarahubballi'] },
    ],
  },
  {
    districtCode: 'KA-DWA',
    lgdDistrictCode: 561,
    name: 'Dharwad',
    headquarters: 'Dharwad',
    population2011: 1847023,
    totalTalukas: 5,
    totalVillages: 380,
    centerLat: 15.4589,
    centerLng: 75.0078,
    sourceProvenance: 'Survey of India ABDB & MoPR LGD Directory (lgdirectory.gov.in)',
    talukas: [
      { talukaCode: 'KA-DWA-HUB', lgdTalukaCode: 5430, name: 'Hubballi', districtName: 'Dharwad', villagesCount: 88, centerLat: 15.3647, centerLng: 75.1240, mainVillages: ['Rayapur', 'Tarihal', 'Navalur', 'Unkal', 'Gokul'] },
      { talukaCode: 'KA-DWA-DWA', lgdTalukaCode: 5431, name: 'Dharwad', districtName: 'Dharwad', villagesCount: 104, centerLat: 15.4589, centerLng: 75.0078, mainVillages: ['Dharwad', 'Sattur', 'Garag', 'Narendra'] },
      { talukaCode: 'KA-DWA-KAL', lgdTalukaCode: 5432, name: 'Kalghatgi', districtName: 'Dharwad', villagesCount: 92, centerLat: 15.1833, centerLng: 74.9667, mainVillages: ['Kalghatgi', 'Devikoppa', 'Mishrikoti', 'Bhendigeri'] },
      { talukaCode: 'KA-DWA-KUN', lgdTalukaCode: 5433, name: 'Kundgol', districtName: 'Dharwad', villagesCount: 58, centerLat: 15.2500, centerLng: 75.2500, mainVillages: ['Kundgol', 'Yaliwal', 'Ingalgi', 'Gudgeri'] },
    ],
  },
  {
    districtCode: 'KA-MAN',
    lgdDistrictCode: 575,
    name: 'Mandya',
    headquarters: 'Mandya',
    population2011: 1805769,
    totalTalukas: 7,
    totalVillages: 1368,
    centerLat: 12.5218,
    centerLng: 76.8951,
    sourceProvenance: 'Survey of India ABDB & MoPR LGD Directory (lgdirectory.gov.in)',
    talukas: [
      { talukaCode: 'KA-MAN-MAN', lgdTalukaCode: 5440, name: 'Mandya', districtName: 'Mandya', villagesCount: 195, centerLat: 12.5218, centerLng: 76.8951, mainVillages: ['Mandya', 'Induvalu', 'Gejjalagere', 'Kottathi'] },
      { talukaCode: 'KA-MAN-PAN', lgdTalukaCode: 5441, name: 'Pandavapura', districtName: 'Mandya', villagesCount: 168, centerLat: 12.5000, centerLng: 76.6667, mainVillages: ['Pandavapura', 'Kyathanahalli', 'Baby', 'Melukote'] },
      { talukaCode: 'KA-MAN-SRI', lgdTalukaCode: 5442, name: 'Srirangapatna', districtName: 'Mandya', villagesCount: 140, centerLat: 12.4181, centerLng: 76.6947, mainVillages: ['Srirangapatna', 'Ganjam', 'Palahalli', 'Chandagalu'] },
      { talukaCode: 'KA-MAN-NAG', lgdTalukaCode: 5443, name: 'Nagamangala', districtName: 'Mandya', villagesCount: 220, centerLat: 12.8167, centerLng: 76.7500, mainVillages: ['Nagamangala', 'Bindiganavile', 'Bellur', 'Honakere'] },
    ],
  },
];

// ─── SAMPLE LGD DIRECTORY CODE TABLE SEED (SECTION B3) ──────────────────────
export const SAMPLE_KARNATAKA_LGD_RECORDS: LgdCodeRecord[] = [
  { id: 'lgd-589001', stateCode: 29, stateName: 'Karnataka', districtCode: 572, districtName: 'Bengaluru Urban', talukaCode: 5401, talukaName: 'Devanahalli', villageCode: 590012, villageName: 'Ramagondanahalli', population2011: 4850, source: 'MoPR LGD Directory 2024' },
  { id: 'lgd-589002', stateCode: 29, stateName: 'Karnataka', districtCode: 572, districtName: 'Bengaluru Urban', talukaCode: 5402, talukaName: 'Yelahanka', villageCode: 590025, villageName: 'Kogilu', population2011: 6200, source: 'MoPR LGD Directory 2024' },
  { id: 'lgd-589003', stateCode: 29, stateName: 'Karnataka', districtCode: 573, districtName: 'Mysuru', talukaCode: 5410, talukaName: 'Mysuru', villageCode: 591040, villageName: 'Yelwal', population2011: 8400, source: 'MoPR LGD Directory 2024' },
  { id: 'lgd-589004', stateCode: 29, stateName: 'Karnataka', districtCode: 573, districtName: 'Mysuru', talukaCode: 5411, talukaName: 'Nanjangud', villageCode: 591088, villageName: 'Immavu', population2011: 3900, source: 'MoPR LGD Directory 2024' },
  { id: 'lgd-589005', stateCode: 29, stateName: 'Karnataka', districtCode: 556, districtName: 'Belagavi', talukaCode: 5420, talukaName: 'Belagavi', villageCode: 592015, villageName: 'Honaga', population2011: 5100, source: 'MoPR LGD Directory 2024' },
  { id: 'lgd-589006', stateCode: 29, stateName: 'Karnataka', districtCode: 561, districtName: 'Dharwad', talukaCode: 5430, talukaName: 'Hubballi', villageCode: 593005, villageName: 'Rayapur', population2011: 7300, source: 'MoPR LGD Directory 2024' },
  { id: 'lgd-589007', stateCode: 29, stateName: 'Karnataka', districtCode: 575, districtName: 'Mandya', talukaCode: 5442, talukaName: 'Srirangapatna', villageCode: 594012, villageName: 'Ganjam', population2011: 9100, source: 'MoPR LGD Directory 2024' },
];
