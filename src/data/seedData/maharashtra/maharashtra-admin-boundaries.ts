// ============================================================================
// MAHARASHTRA ADMINISTRATIVE BOUNDARIES & LGD CODES
// SOURCE: Survey of India ABDB / MRSAC / Ministry of Panchayati Raj LGD Directory (lgdirectory.gov.in)
// State LGD Code: 27 (Maharashtra)
// 5 Focal Districts: Pune (521), Mumbai Suburban (519), Nagpur (505), Nashik (516), Chhatrapati Sambhajinagar (515)
// ============================================================================

export interface MaharashtraDistrict {
  districtCode: string;
  lgdDistrictCode: number;
  name: string;
  headquarters: string;
  population2011: number;
  totalTalukas: number;
  totalVillages: number;
  centerLat: number;
  centerLng: number;
  talukas: MaharashtraTaluka[];
  sourceProvenance: string;
}

export interface MaharashtraTaluka {
  talukaCode: string;
  lgdTalukaCode: number;
  name: string;
  districtName: string;
  villagesCount: number;
  centerLat: number;
  centerLng: number;
  mainVillages: string[];
}

export interface MaharashtraLgdCodeRecord {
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

// ─── 5 MAHARASHTRA FOCAL DISTRICTS & TALUKAS ────────────────────────────────
export const MAHARASHTRA_DISTRICTS: MaharashtraDistrict[] = [
  {
    districtCode: 'MH-PUN',
    lgdDistrictCode: 521,
    name: 'Pune',
    headquarters: 'Pune',
    population2011: 9429408,
    totalTalukas: 14,
    totalVillages: 1877,
    centerLat: 18.5204,
    centerLng: 73.8567,
    sourceProvenance: 'Survey of India ABDB & MRSAC / MoPR LGD Directory (lgdirectory.gov.in)',
    talukas: [
      { talukaCode: 'MH-PUN-HAV', lgdTalukaCode: 4201, name: 'Haveli', districtName: 'Pune', villagesCount: 112, centerLat: 18.5100, centerLng: 73.9200, mainVillages: ['Wagholi', 'Uruli Kanchan', 'Manjari Budruk', 'Khadakwasla', 'Kondhwa Khurd'] },
      { talukaCode: 'MH-PUN-MAV', lgdTalukaCode: 4202, name: 'Maval', districtName: 'Pune', villagesCount: 186, centerLat: 18.7500, centerLng: 73.5200, mainVillages: ['Vadgaon', 'Lonavala', 'Taleghar', 'Kamshet'] },
      { talukaCode: 'MH-PUN-KHE', lgdTalukaCode: 4203, name: 'Khed', districtName: 'Pune', villagesCount: 175, centerLat: 18.8500, centerLng: 73.8800, mainVillages: ['Rajgurunagar', 'Chakan', 'Shel Pimplgaon', 'Khed Shivapur'] },
      { talukaCode: 'MH-PUN-SHI', lgdTalukaCode: 4204, name: 'Shirur', districtName: 'Pune', villagesCount: 115, centerLat: 18.8300, centerLng: 74.3800, mainVillages: ['Shirur', 'Shikrapur', 'Ranjangaon', 'Salthan'] },
      { talukaCode: 'MH-PUN-MUL', lgdTalukaCode: 4205, name: 'Mulshi', districtName: 'Pune', villagesCount: 98, centerLat: 18.5000, centerLng: 73.5100, mainVillages: ['Paud', 'Pirangut', 'Hinjawadi', 'Maan'] },
    ],
  },
  {
    districtCode: 'MH-MUM',
    lgdDistrictCode: 519,
    name: 'Mumbai Suburban',
    headquarters: 'Bandra',
    population2011: 9356962,
    totalTalukas: 3,
    totalVillages: 87,
    centerLat: 19.1176,
    centerLng: 72.8481,
    sourceProvenance: 'Survey of India ABDB & MRSAC / MoPR LGD Directory (lgdirectory.gov.in)',
    talukas: [
      { talukaCode: 'MH-MUM-KUR', lgdTalukaCode: 4190, name: 'Kurla', districtName: 'Mumbai Suburban', villagesCount: 28, centerLat: 19.0657, centerLng: 72.8794, mainVillages: ['Kurla West', 'Asalpha', 'Marol', 'Saki Naka'] },
      { talukaCode: 'MH-MUM-BOR', lgdTalukaCode: 4191, name: 'Borivali', districtName: 'Mumbai Suburban', villagesCount: 32, centerLat: 19.2307, centerLng: 72.8567, mainVillages: ['Gorai', 'Magathane', 'Dahisar', 'Kandivali'] },
      { talukaCode: 'MH-MUM-AND', lgdTalukaCode: 4192, name: 'Andheri', districtName: 'Mumbai Suburban', villagesCount: 27, centerLat: 19.1197, centerLng: 72.8464, mainVillages: ['Vile Parle', 'Versova', 'Juhu', 'Oshiwara'] },
    ],
  },
  {
    districtCode: 'MH-NAG',
    lgdDistrictCode: 505,
    name: 'Nagpur',
    headquarters: 'Nagpur',
    population2011: 4653570,
    totalTalukas: 14,
    totalVillages: 1898,
    centerLat: 21.1458,
    centerLng: 79.0882,
    sourceProvenance: 'Survey of India ABDB & MRSAC / MoPR LGD Directory (lgdirectory.gov.in)',
    talukas: [
      { talukaCode: 'MH-NAG-URB', lgdTalukaCode: 4150, name: 'Nagpur Urban', districtName: 'Nagpur', villagesCount: 42, centerLat: 21.1458, centerLng: 79.0882, mainVillages: ['Sonegaon', 'Jaitala', 'Mankapur', 'Wadi'] },
      { talukaCode: 'MH-NAG-HIN', lgdTalukaCode: 4151, name: 'Hingna', districtName: 'Nagpur', villagesCount: 138, centerLat: 21.0667, centerLng: 78.9667, mainVillages: ['Hingna', 'Butibori', 'Gumgaon', 'Nildoh'] },
      { talukaCode: 'MH-NAG-KAM', lgdTalukaCode: 4152, name: 'Kamptee', districtName: 'Nagpur', villagesCount: 84, centerLat: 21.2233, centerLng: 79.2000, mainVillages: ['Kamptee', 'Kanhan', 'Yerkheda', 'Bhadadowa'] },
      { talukaCode: 'MH-NAG-UMR', lgdTalukaCode: 4153, name: 'Umred', districtName: 'Nagpur', villagesCount: 165, centerLat: 20.8500, centerLng: 79.3300, mainVillages: ['Umred', 'Bhiwapur', 'Kuhi', 'Sirsi'] },
    ],
  },
  {
    districtCode: 'MH-NAS',
    lgdDistrictCode: 516,
    name: 'Nashik',
    headquarters: 'Nashik',
    population2011: 6107187,
    totalTalukas: 15,
    totalVillages: 1919,
    centerLat: 19.9975,
    centerLng: 73.7898,
    sourceProvenance: 'Survey of India ABDB & MRSAC / MoPR LGD Directory (lgdirectory.gov.in)',
    talukas: [
      { talukaCode: 'MH-NAS-NAS', lgdTalukaCode: 4170, name: 'Nashik', districtName: 'Nashik', villagesCount: 114, centerLat: 19.9975, centerLng: 73.7898, mainVillages: ['Satpur', 'Ambad', 'Gangapur', 'Deolali', 'Adgaon'] },
      { talukaCode: 'MH-NAS-NIP', lgdTalukaCode: 4171, name: 'Niphad', districtName: 'Nashik', villagesCount: 136, centerLat: 20.0786, centerLng: 74.1089, mainVillages: ['Pimplgaon Baswant', 'Ozar', 'Niphad', 'Lasalgaon'] },
      { talukaCode: 'MH-NAS-IGA', lgdTalukaCode: 4172, name: 'Igatpuri', districtName: 'Nashik', villagesCount: 118, centerLat: 19.6953, centerLng: 73.5594, mainVillages: ['Igatpuri', 'Ghoti', 'Gonde', 'Shenwad'] },
      { talukaCode: 'MH-NAS-SIN', lgdTalukaCode: 4173, name: 'Sinnar', districtName: 'Nashik', villagesCount: 129, centerLat: 19.8458, centerLng: 74.0000, mainVillages: ['Sinnar', 'Musalgaon', 'Wavi', 'Naygaon'] },
    ],
  },
  {
    districtCode: 'MH-AUR',
    lgdDistrictCode: 515,
    name: 'Chhatrapati Sambhajinagar',
    headquarters: 'Chhatrapati Sambhajinagar',
    population2011: 3701282,
    totalTalukas: 9,
    totalVillages: 1356,
    centerLat: 19.8762,
    centerLng: 75.3433,
    sourceProvenance: 'Survey of India ABDB & MRSAC / MoPR LGD Directory (lgdirectory.gov.in)',
    talukas: [
      { talukaCode: 'MH-AUR-AUR', lgdTalukaCode: 4160, name: 'Aurangabad', districtName: 'Chhatrapati Sambhajinagar', villagesCount: 142, centerLat: 19.8762, centerLng: 75.3433, mainVillages: ['Waluj', 'Chikalthana', 'Shendra', 'Kanchanwadi'] },
      { talukaCode: 'MH-AUR-PAI', lgdTalukaCode: 4161, name: 'Paithan', districtName: 'Chhatrapati Sambhajinagar', villagesCount: 185, centerLat: 19.4789, centerLng: 75.3850, mainVillages: ['Paithan', 'Bidkin', 'Pachod', 'Navgaon'] },
      { talukaCode: 'MH-AUR-GAN', lgdTalukaCode: 4162, name: 'Gangapur', districtName: 'Chhatrapati Sambhajinagar', villagesCount: 160, centerLat: 19.6989, centerLng: 75.0000, mainVillages: ['Gangapur', 'Lasur Station', 'Shivar', 'Manjri'] },
      { talukaCode: 'MH-AUR-PHU', lgdTalukaCode: 4163, name: 'Phulambri', districtName: 'Chhatrapati Sambhajinagar', villagesCount: 92, centerLat: 20.0833, centerLng: 75.4167, mainVillages: ['Phulambri', 'Wadod Bazar', 'Palson', 'Khamgaon'] },
    ],
  },
];

// ─── SAMPLE MAHARASHTRA LGD DIRECTORY RECORD SEED ──────────────────────────
export const SAMPLE_MAHARASHTRA_LGD_RECORDS: MaharashtraLgdCodeRecord[] = [
  { id: 'lgd-mh-521001', stateCode: 27, stateName: 'Maharashtra', districtCode: 521, districtName: 'Pune', talukaCode: 4201, talukaName: 'Haveli', villageCode: 550012, villageName: 'Wagholi', population2011: 24500, source: 'MoPR LGD Directory 2024' },
  { id: 'lgd-mh-521002', stateCode: 27, stateName: 'Maharashtra', districtCode: 521, districtName: 'Pune', talukaCode: 4205, talukaName: 'Mulshi', villageCode: 550045, villageName: 'Hinjawadi', population2011: 18200, source: 'MoPR LGD Directory 2024' },
  { id: 'lgd-mh-519001', stateCode: 27, stateName: 'Maharashtra', districtCode: 519, districtName: 'Mumbai Suburban', talukaCode: 4191, talukaName: 'Borivali', villageCode: 549010, villageName: 'Gorai', population2011: 9400, source: 'MoPR LGD Directory 2024' },
  { id: 'lgd-mh-505001', stateCode: 27, stateName: 'Maharashtra', districtCode: 505, districtName: 'Nagpur', talukaCode: 4151, talukaName: 'Hingna', villageCode: 545020, villageName: 'Butibori', population2011: 14800, source: 'MoPR LGD Directory 2024' },
  { id: 'lgd-mh-516001', stateCode: 27, stateName: 'Maharashtra', districtCode: 516, districtName: 'Nashik', talukaCode: 4171, talukaName: 'Niphad', villageCode: 547035, villageName: 'Pimplgaon Baswant', population2011: 21000, source: 'MoPR LGD Directory 2024' },
  { id: 'lgd-mh-515001', stateCode: 27, stateName: 'Maharashtra', districtCode: 515, districtName: 'Chhatrapati Sambhajinagar', talukaCode: 4160, talukaName: 'Aurangabad', villageCode: 546008, villageName: 'Shendra', population2011: 11300, source: 'MoPR LGD Directory 2024' },
];
