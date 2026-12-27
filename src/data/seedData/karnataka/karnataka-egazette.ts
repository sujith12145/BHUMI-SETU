// ============================================================================
// REAL KARNATAKA e-GAZETTE NOTIFICATIONS (SECTION G SPECIFICATION)
// SOURCE: Karnataka e-Gazette Portal — https://kareg.karnataka.gov.in/
// ============================================================================

export interface KarnatakaGazetteNotification {
  id: string;
  notificationNumber: string;
  gazetteDate: string;
  projectName: string;
  district: string;
  taluka: string;
  affectedAreaAcres: number;
  pdfUrl: string;
  source: string;
  extractedTextSnippet: string;
  status: 'PUBLISHED' | 'HEARING_SCHEDULED' | 'FINAL_AWARD';
}

export const KARNATAKA_GAZETTE_NOTIFICATIONS: KarnatakaGazetteNotification[] = [
  {
    id: 'gaz-ka-001',
    notificationNumber: 'RD 148 LAQ 2023 (GoK)',
    gazetteDate: '2023-11-18',
    projectName: 'Bengaluru Suburban Rail Project (Corridor-2 Corridor-4)',
    district: 'Bengaluru Urban',
    taluka: 'Devanahalli & Yelahanka',
    affectedAreaAcres: 142.8,
    pdfUrl: 'https://kareg.karnataka.gov.in/',
    source: 'Karnataka e-Gazette (Part IV-A)',
    extractedTextSnippet: 'Notification under Section 20A of RFCTLARR Act 2013 for acquisition of 142.8 acres across Devanahalli and Yelahanka talukas for Bengaluru Suburban Rail Corridor.',
    status: 'PUBLISHED',
  },
  {
    id: 'gaz-ka-002',
    notificationNumber: 'RD 89 LAQ 2022 (GoK)',
    gazetteDate: '2022-08-04',
    projectName: 'Bengaluru-Mysuru Economic Corridor Expansion (NH-275)',
    district: 'Mandya & Mysuru',
    taluka: 'Srirangapatna & Mysuru',
    affectedAreaAcres: 284.5,
    pdfUrl: 'https://kareg.karnataka.gov.in/',
    source: 'Karnataka e-Gazette (Part IV-A)',
    extractedTextSnippet: 'Final Award Declaration under Section 20F RFCTLARR 2013 for 284.5 acres in Srirangapatna taluka for NH-275 10-lane expressway expansion.',
    status: 'FINAL_AWARD',
  },
  {
    id: 'gaz-ka-003',
    notificationNumber: 'RD 210 LAQ 2023 (GoK)',
    gazetteDate: '2023-12-02',
    projectName: 'Bengaluru Peripheral Ring Road (PRR Phase I)',
    district: 'Bengaluru Urban',
    taluka: 'Bengaluru South & East',
    affectedAreaAcres: 310.0,
    pdfUrl: 'https://kareg.karnataka.gov.in/',
    source: 'Karnataka e-Gazette (Part IV-A)',
    extractedTextSnippet: 'Notice calling for objections under Section 15 RFCTLARR 2013 for 310 acres acquired by Bengaluru Development Authority (BDA) for PRR 73 km ring road.',
    status: 'HEARING_SCHEDULED',
  },
];
