// ============================================================================
// LANDSCAN AI: STANDARDIZED SEED DATASET (SIH INTELLIGENT LAND RECORD DIGITIZATION)
// 60 Real-world records across AP, MH, and KA covering RoR, 7/12, RTC Pahani, Mutations
// Generated from data/datasets/landscan_digitization_dataset.json
// ============================================================================

import {
  LandRecordDocument,
  ExtractedLandRecord,
  VerificationTask,
  ValidationResult,
  BoundingBox
} from '../../types/landRecordTypes';

export const LANDSCAN_DOCUMENTS: LandRecordDocument[] = [
  {
    id: "DOC-AP-GNT-1001",
    title: "Guntur_Mangalagiri_Survey_101_2_MUTATION.jpg",
    fileType: "JPG",
    fileSizeBytes: 1482400,
    fileSizeFormatted: '1.41 MB',
    uploadTime: "2026-07-17T07:06:35.953Z",
    uploadedBy: "Tahsildar Portal Integration",
    status: "VALIDATION_REQUIRED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/gnt/DOC-AP-GNT-1001.jpg",
    documentLanguage: "Telugu + English",
    detectedLanguage: "Telugu + English (94%)",
    ocrLanguage: "te+en",
    processingLocale: "te-IN",
    extractedRecordId: 'EXTRACT-DOC-AP-GNT-1001',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-MH-PUN-1002",
    title: "Pune_Baramati_Survey_102_3_REGISTRATION.jpg",
    fileType: "JPG",
    fileSizeBytes: 1514800,
    fileSizeFormatted: '1.44 MB',
    uploadTime: "2026-07-18T07:06:35.959Z",
    uploadedBy: "LAO Field Office",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/pun/DOC-MH-PUN-1002.jpg",
    documentLanguage: "Marathi + English",
    detectedLanguage: "Marathi + English (94%)",
    ocrLanguage: "mr+en",
    processingLocale: "mr-IN",
    extractedRecordId: 'EXTRACT-DOC-MH-PUN-1002',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-KA-TUM-1003",
    title: "Tumakuru_Koratagere_Survey_103_4_CADASTRAL_MAP.jpg",
    fileType: "JPG",
    fileSizeBytes: 1547200,
    fileSizeFormatted: '1.48 MB',
    uploadTime: "2026-07-19T07:06:35.960Z",
    uploadedBy: "Tahsildar Portal Integration",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/tum/DOC-KA-TUM-1003.jpg",
    documentLanguage: "Kannada + English",
    detectedLanguage: "Kannada + English (94%)",
    ocrLanguage: "kn+en",
    processingLocale: "kn-IN",
    extractedRecordId: 'EXTRACT-DOC-KA-TUM-1003',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-AP-KRI-1004",
    title: "Krishna_Vijayawada Rural_Survey_104_1_RoR.pdf",
    fileType: "PDF",
    fileSizeBytes: 1579600,
    fileSizeFormatted: '1.51 MB',
    uploadTime: "2026-07-20T07:06:35.960Z",
    uploadedBy: "LAO Field Office",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/kri/DOC-AP-KRI-1004.pdf",
    documentLanguage: "Telugu + English",
    detectedLanguage: "Telugu + English (94%)",
    ocrLanguage: "te+en",
    processingLocale: "te-IN",
    extractedRecordId: 'EXTRACT-DOC-AP-KRI-1004',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-MH-NAG-1005",
    title: "Nagpur_Kamptee_Survey_105_2B_MUTATION.jpg",
    fileType: "JPG",
    fileSizeBytes: 1612000,
    fileSizeFormatted: '1.54 MB',
    uploadTime: "2026-07-21T07:06:35.960Z",
    uploadedBy: "Tahsildar Portal Integration",
    status: "VALIDATION_REQUIRED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/nag/DOC-MH-NAG-1005.jpg",
    documentLanguage: "Marathi + English",
    detectedLanguage: "Marathi + English (94%)",
    ocrLanguage: "mr+en",
    processingLocale: "mr-IN",
    extractedRecordId: 'EXTRACT-DOC-MH-NAG-1005',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-KA-BLR-1006",
    title: "Bengaluru Rural_Hosakote_Survey_106_3_REGISTRATION.jpg",
    fileType: "JPG",
    fileSizeBytes: 1644400,
    fileSizeFormatted: '1.57 MB',
    uploadTime: "2026-07-22T07:06:35.961Z",
    uploadedBy: "LAO Field Office",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/blr/DOC-KA-BLR-1006.jpg",
    documentLanguage: "Kannada + English",
    detectedLanguage: "Kannada + English (94%)",
    ocrLanguage: "kn+en",
    processingLocale: "kn-IN",
    extractedRecordId: 'EXTRACT-DOC-KA-BLR-1006',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-AP-GNT-1007",
    title: "Guntur_Amaravati_Survey_107_4A_CADASTRAL_MAP.jpg",
    fileType: "JPG",
    fileSizeBytes: 1676800,
    fileSizeFormatted: '1.60 MB',
    uploadTime: "2026-07-23T07:06:35.961Z",
    uploadedBy: "Tahsildar Portal Integration",
    status: "VALIDATION_REQUIRED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/gnt/DOC-AP-GNT-1007.jpg",
    documentLanguage: "Telugu + English",
    detectedLanguage: "Telugu + English (94%)",
    ocrLanguage: "te+en",
    processingLocale: "te-IN",
    extractedRecordId: 'EXTRACT-DOC-AP-GNT-1007',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-MH-PUN-1008",
    title: "Pune_Haveli_Survey_108_1_RoR.pdf",
    fileType: "PDF",
    fileSizeBytes: 1709200,
    fileSizeFormatted: '1.63 MB',
    uploadTime: "2026-07-24T07:06:35.961Z",
    uploadedBy: "LAO Field Office",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/pun/DOC-MH-PUN-1008.pdf",
    documentLanguage: "Marathi + English",
    detectedLanguage: "Marathi + English (94%)",
    ocrLanguage: "mr+en",
    processingLocale: "mr-IN",
    extractedRecordId: 'EXTRACT-DOC-MH-PUN-1008',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-KA-TUM-1009",
    title: "Tumakuru_Sira_Survey_109_2_MUTATION.jpg",
    fileType: "JPG",
    fileSizeBytes: 1741600,
    fileSizeFormatted: '1.66 MB',
    uploadTime: "2026-07-25T07:06:35.961Z",
    uploadedBy: "Tahsildar Portal Integration",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/tum/DOC-KA-TUM-1009.jpg",
    documentLanguage: "Kannada + English",
    detectedLanguage: "Kannada + English (94%)",
    ocrLanguage: "kn+en",
    processingLocale: "kn-IN",
    extractedRecordId: 'EXTRACT-DOC-KA-TUM-1009',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-AP-KRI-1010",
    title: "Krishna_Gudivada_Survey_110_3B_REGISTRATION.jpg",
    fileType: "JPG",
    fileSizeBytes: 1774000,
    fileSizeFormatted: '1.69 MB',
    uploadTime: "2026-07-26T07:06:35.961Z",
    uploadedBy: "LAO Field Office",
    status: "VALIDATION_REQUIRED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/kri/DOC-AP-KRI-1010.jpg",
    documentLanguage: "Telugu + English",
    detectedLanguage: "Telugu + English (94%)",
    ocrLanguage: "te+en",
    processingLocale: "te-IN",
    extractedRecordId: 'EXTRACT-DOC-AP-KRI-1010',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-MH-NAG-1011",
    title: "Nagpur_Ramtek_Survey_111_4_CADASTRAL_MAP.jpg",
    fileType: "JPG",
    fileSizeBytes: 1806400,
    fileSizeFormatted: '1.72 MB',
    uploadTime: "2026-07-27T07:06:35.962Z",
    uploadedBy: "Tahsildar Portal Integration",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/nag/DOC-MH-NAG-1011.jpg",
    documentLanguage: "Marathi + English",
    detectedLanguage: "Marathi + English (94%)",
    ocrLanguage: "mr+en",
    processingLocale: "mr-IN",
    extractedRecordId: 'EXTRACT-DOC-MH-NAG-1011',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-KA-BLR-1012",
    title: "Bengaluru Rural_Devanahalli_Survey_112_1_RoR.pdf",
    fileType: "PDF",
    fileSizeBytes: 1838800,
    fileSizeFormatted: '1.75 MB',
    uploadTime: "2026-07-28T07:06:35.963Z",
    uploadedBy: "LAO Field Office",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/blr/DOC-KA-BLR-1012.pdf",
    documentLanguage: "Kannada + English",
    detectedLanguage: "Kannada + English (94%)",
    ocrLanguage: "kn+en",
    processingLocale: "kn-IN",
    extractedRecordId: 'EXTRACT-DOC-KA-BLR-1012',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-AP-GNT-1013",
    title: "Guntur_Mangalagiri_Survey_113_2_MUTATION.jpg",
    fileType: "JPG",
    fileSizeBytes: 1871200,
    fileSizeFormatted: '1.78 MB',
    uploadTime: "2026-07-29T07:06:35.963Z",
    uploadedBy: "Tahsildar Portal Integration",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/gnt/DOC-AP-GNT-1013.jpg",
    documentLanguage: "Telugu + English",
    detectedLanguage: "Telugu + English (94%)",
    ocrLanguage: "te+en",
    processingLocale: "te-IN",
    extractedRecordId: 'EXTRACT-DOC-AP-GNT-1013',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-MH-PUN-1014",
    title: "Pune_Baramati_Survey_114_3A_REGISTRATION.jpg",
    fileType: "JPG",
    fileSizeBytes: 1903600,
    fileSizeFormatted: '1.82 MB',
    uploadTime: "2026-07-30T07:06:35.963Z",
    uploadedBy: "LAO Field Office",
    status: "VALIDATION_REQUIRED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/pun/DOC-MH-PUN-1014.jpg",
    documentLanguage: "Marathi + English",
    detectedLanguage: "Marathi + English (94%)",
    ocrLanguage: "mr+en",
    processingLocale: "mr-IN",
    extractedRecordId: 'EXTRACT-DOC-MH-PUN-1014',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-KA-TUM-1015",
    title: "Tumakuru_Koratagere_Survey_115_4B_CADASTRAL_MAP.jpg",
    fileType: "JPG",
    fileSizeBytes: 1936000,
    fileSizeFormatted: '1.85 MB',
    uploadTime: "2026-07-31T07:06:35.963Z",
    uploadedBy: "Tahsildar Portal Integration",
    status: "VALIDATION_REQUIRED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/tum/DOC-KA-TUM-1015.jpg",
    documentLanguage: "Kannada + English",
    detectedLanguage: "Kannada + English (94%)",
    ocrLanguage: "kn+en",
    processingLocale: "kn-IN",
    extractedRecordId: 'EXTRACT-DOC-KA-TUM-1015',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-AP-KRI-1016",
    title: "Krishna_Vijayawada Rural_Survey_116_1_RoR.pdf",
    fileType: "PDF",
    fileSizeBytes: 1968400,
    fileSizeFormatted: '1.88 MB',
    uploadTime: "2026-08-01T07:06:35.963Z",
    uploadedBy: "LAO Field Office",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/kri/DOC-AP-KRI-1016.pdf",
    documentLanguage: "Telugu + English",
    detectedLanguage: "Telugu + English (94%)",
    ocrLanguage: "te+en",
    processingLocale: "te-IN",
    extractedRecordId: 'EXTRACT-DOC-AP-KRI-1016',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-MH-NAG-1017",
    title: "Nagpur_Kamptee_Survey_117_2_MUTATION.jpg",
    fileType: "JPG",
    fileSizeBytes: 2000800,
    fileSizeFormatted: '1.91 MB',
    uploadTime: "2026-08-02T07:06:35.963Z",
    uploadedBy: "Tahsildar Portal Integration",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/nag/DOC-MH-NAG-1017.jpg",
    documentLanguage: "Marathi + English",
    detectedLanguage: "Marathi + English (94%)",
    ocrLanguage: "mr+en",
    processingLocale: "mr-IN",
    extractedRecordId: 'EXTRACT-DOC-MH-NAG-1017',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-KA-BLR-1018",
    title: "Bengaluru Rural_Hosakote_Survey_118_3_REGISTRATION.jpg",
    fileType: "JPG",
    fileSizeBytes: 2033200,
    fileSizeFormatted: '1.94 MB',
    uploadTime: "2026-08-03T07:06:35.963Z",
    uploadedBy: "LAO Field Office",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/blr/DOC-KA-BLR-1018.jpg",
    documentLanguage: "Kannada + English",
    detectedLanguage: "Kannada + English (94%)",
    ocrLanguage: "kn+en",
    processingLocale: "kn-IN",
    extractedRecordId: 'EXTRACT-DOC-KA-BLR-1018',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-AP-GNT-1019",
    title: "Guntur_Amaravati_Survey_119_4_CADASTRAL_MAP.jpg",
    fileType: "JPG",
    fileSizeBytes: 2065600,
    fileSizeFormatted: '1.97 MB',
    uploadTime: "2026-08-04T07:06:35.963Z",
    uploadedBy: "Tahsildar Portal Integration",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/gnt/DOC-AP-GNT-1019.jpg",
    documentLanguage: "Telugu + English",
    detectedLanguage: "Telugu + English (94%)",
    ocrLanguage: "te+en",
    processingLocale: "te-IN",
    extractedRecordId: 'EXTRACT-DOC-AP-GNT-1019',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-MH-PUN-1020",
    title: "Pune_Haveli_Survey_120_1B_RoR.pdf",
    fileType: "PDF",
    fileSizeBytes: 2098000,
    fileSizeFormatted: '2.00 MB',
    uploadTime: "2026-08-05T07:06:35.963Z",
    uploadedBy: "LAO Field Office",
    status: "VALIDATION_REQUIRED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/pun/DOC-MH-PUN-1020.pdf",
    documentLanguage: "Marathi + English",
    detectedLanguage: "Marathi + English (94%)",
    ocrLanguage: "mr+en",
    processingLocale: "mr-IN",
    extractedRecordId: 'EXTRACT-DOC-MH-PUN-1020',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-KA-TUM-1021",
    title: "Tumakuru_Sira_Survey_121_2A_MUTATION.jpg",
    fileType: "JPG",
    fileSizeBytes: 2130400,
    fileSizeFormatted: '2.03 MB',
    uploadTime: "2026-08-06T07:06:35.963Z",
    uploadedBy: "Tahsildar Portal Integration",
    status: "VALIDATION_REQUIRED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/tum/DOC-KA-TUM-1021.jpg",
    documentLanguage: "Kannada + English",
    detectedLanguage: "Kannada + English (94%)",
    ocrLanguage: "kn+en",
    processingLocale: "kn-IN",
    extractedRecordId: 'EXTRACT-DOC-KA-TUM-1021',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-AP-KRI-1022",
    title: "Krishna_Gudivada_Survey_122_3_REGISTRATION.jpg",
    fileType: "JPG",
    fileSizeBytes: 2162800,
    fileSizeFormatted: '2.06 MB',
    uploadTime: "2026-08-07T07:06:35.963Z",
    uploadedBy: "LAO Field Office",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/kri/DOC-AP-KRI-1022.jpg",
    documentLanguage: "Telugu + English",
    detectedLanguage: "Telugu + English (94%)",
    ocrLanguage: "te+en",
    processingLocale: "te-IN",
    extractedRecordId: 'EXTRACT-DOC-AP-KRI-1022',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-MH-NAG-1023",
    title: "Nagpur_Ramtek_Survey_123_4_CADASTRAL_MAP.jpg",
    fileType: "JPG",
    fileSizeBytes: 2195200,
    fileSizeFormatted: '2.09 MB',
    uploadTime: "2026-08-08T07:06:35.963Z",
    uploadedBy: "Tahsildar Portal Integration",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/nag/DOC-MH-NAG-1023.jpg",
    documentLanguage: "Marathi + English",
    detectedLanguage: "Marathi + English (94%)",
    ocrLanguage: "mr+en",
    processingLocale: "mr-IN",
    extractedRecordId: 'EXTRACT-DOC-MH-NAG-1023',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-KA-BLR-1024",
    title: "Bengaluru Rural_Devanahalli_Survey_124_1_RoR.pdf",
    fileType: "PDF",
    fileSizeBytes: 2227600,
    fileSizeFormatted: '2.12 MB',
    uploadTime: "2026-08-09T07:06:35.963Z",
    uploadedBy: "LAO Field Office",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/blr/DOC-KA-BLR-1024.pdf",
    documentLanguage: "Kannada + English",
    detectedLanguage: "Kannada + English (94%)",
    ocrLanguage: "kn+en",
    processingLocale: "kn-IN",
    extractedRecordId: 'EXTRACT-DOC-KA-BLR-1024',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-AP-GNT-1025",
    title: "Guntur_Mangalagiri_Survey_125_2B_MUTATION.jpg",
    fileType: "JPG",
    fileSizeBytes: 2260000,
    fileSizeFormatted: '2.16 MB',
    uploadTime: "2026-08-10T07:06:35.963Z",
    uploadedBy: "Tahsildar Portal Integration",
    status: "VALIDATION_REQUIRED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/gnt/DOC-AP-GNT-1025.jpg",
    documentLanguage: "Telugu + English",
    detectedLanguage: "Telugu + English (94%)",
    ocrLanguage: "te+en",
    processingLocale: "te-IN",
    extractedRecordId: 'EXTRACT-DOC-AP-GNT-1025',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-MH-PUN-1026",
    title: "Pune_Baramati_Survey_126_3_REGISTRATION.jpg",
    fileType: "JPG",
    fileSizeBytes: 2292400,
    fileSizeFormatted: '2.19 MB',
    uploadTime: "2026-08-11T07:06:35.964Z",
    uploadedBy: "LAO Field Office",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/pun/DOC-MH-PUN-1026.jpg",
    documentLanguage: "Marathi + English",
    detectedLanguage: "Marathi + English (94%)",
    ocrLanguage: "mr+en",
    processingLocale: "mr-IN",
    extractedRecordId: 'EXTRACT-DOC-MH-PUN-1026',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-KA-TUM-1027",
    title: "Tumakuru_Koratagere_Survey_127_4_CADASTRAL_MAP.jpg",
    fileType: "JPG",
    fileSizeBytes: 2324800,
    fileSizeFormatted: '2.22 MB',
    uploadTime: "2026-08-12T07:06:35.964Z",
    uploadedBy: "Tahsildar Portal Integration",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/tum/DOC-KA-TUM-1027.jpg",
    documentLanguage: "Kannada + English",
    detectedLanguage: "Kannada + English (94%)",
    ocrLanguage: "kn+en",
    processingLocale: "kn-IN",
    extractedRecordId: 'EXTRACT-DOC-KA-TUM-1027',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-AP-KRI-1028",
    title: "Krishna_Vijayawada Rural_Survey_128_1A_RoR.pdf",
    fileType: "PDF",
    fileSizeBytes: 2357200,
    fileSizeFormatted: '2.25 MB',
    uploadTime: "2026-08-13T07:06:35.964Z",
    uploadedBy: "LAO Field Office",
    status: "VALIDATION_REQUIRED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/kri/DOC-AP-KRI-1028.pdf",
    documentLanguage: "Telugu + English",
    detectedLanguage: "Telugu + English (94%)",
    ocrLanguage: "te+en",
    processingLocale: "te-IN",
    extractedRecordId: 'EXTRACT-DOC-AP-KRI-1028',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-MH-NAG-1029",
    title: "Nagpur_Kamptee_Survey_129_2_MUTATION.jpg",
    fileType: "JPG",
    fileSizeBytes: 2389600,
    fileSizeFormatted: '2.28 MB',
    uploadTime: "2026-08-14T07:06:35.964Z",
    uploadedBy: "Tahsildar Portal Integration",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/nag/DOC-MH-NAG-1029.jpg",
    documentLanguage: "Marathi + English",
    detectedLanguage: "Marathi + English (94%)",
    ocrLanguage: "mr+en",
    processingLocale: "mr-IN",
    extractedRecordId: 'EXTRACT-DOC-MH-NAG-1029',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-KA-BLR-1030",
    title: "Bengaluru Rural_Hosakote_Survey_130_3B_REGISTRATION.jpg",
    fileType: "JPG",
    fileSizeBytes: 2422000,
    fileSizeFormatted: '2.31 MB',
    uploadTime: "2026-08-15T07:06:35.964Z",
    uploadedBy: "LAO Field Office",
    status: "VALIDATION_REQUIRED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/blr/DOC-KA-BLR-1030.jpg",
    documentLanguage: "Kannada + English",
    detectedLanguage: "Kannada + English (94%)",
    ocrLanguage: "kn+en",
    processingLocale: "kn-IN",
    extractedRecordId: 'EXTRACT-DOC-KA-BLR-1030',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-AP-GNT-1031",
    title: "Guntur_Amaravati_Survey_131_4_CADASTRAL_MAP.jpg",
    fileType: "JPG",
    fileSizeBytes: 2454400,
    fileSizeFormatted: '2.34 MB',
    uploadTime: "2026-08-16T07:06:35.964Z",
    uploadedBy: "Tahsildar Portal Integration",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/gnt/DOC-AP-GNT-1031.jpg",
    documentLanguage: "Telugu + English",
    detectedLanguage: "Telugu + English (94%)",
    ocrLanguage: "te+en",
    processingLocale: "te-IN",
    extractedRecordId: 'EXTRACT-DOC-AP-GNT-1031',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-MH-PUN-1032",
    title: "Pune_Haveli_Survey_132_1_RoR.pdf",
    fileType: "PDF",
    fileSizeBytes: 2486800,
    fileSizeFormatted: '2.37 MB',
    uploadTime: "2026-08-17T07:06:35.964Z",
    uploadedBy: "LAO Field Office",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/pun/DOC-MH-PUN-1032.pdf",
    documentLanguage: "Marathi + English",
    detectedLanguage: "Marathi + English (94%)",
    ocrLanguage: "mr+en",
    processingLocale: "mr-IN",
    extractedRecordId: 'EXTRACT-DOC-MH-PUN-1032',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-KA-TUM-1033",
    title: "Tumakuru_Sira_Survey_133_2_MUTATION.jpg",
    fileType: "JPG",
    fileSizeBytes: 2519200,
    fileSizeFormatted: '2.40 MB',
    uploadTime: "2026-08-18T07:06:35.964Z",
    uploadedBy: "Tahsildar Portal Integration",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/tum/DOC-KA-TUM-1033.jpg",
    documentLanguage: "Kannada + English",
    detectedLanguage: "Kannada + English (94%)",
    ocrLanguage: "kn+en",
    processingLocale: "kn-IN",
    extractedRecordId: 'EXTRACT-DOC-KA-TUM-1033',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-AP-KRI-1034",
    title: "Krishna_Gudivada_Survey_134_3_REGISTRATION.jpg",
    fileType: "JPG",
    fileSizeBytes: 2551600,
    fileSizeFormatted: '2.43 MB',
    uploadTime: "2026-08-19T07:06:35.964Z",
    uploadedBy: "LAO Field Office",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/kri/DOC-AP-KRI-1034.jpg",
    documentLanguage: "Telugu + English",
    detectedLanguage: "Telugu + English (94%)",
    ocrLanguage: "te+en",
    processingLocale: "te-IN",
    extractedRecordId: 'EXTRACT-DOC-AP-KRI-1034',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-MH-NAG-1035",
    title: "Nagpur_Ramtek_Survey_135_4A_CADASTRAL_MAP.jpg",
    fileType: "JPG",
    fileSizeBytes: 2584000,
    fileSizeFormatted: '2.46 MB',
    uploadTime: "2026-08-20T07:06:35.964Z",
    uploadedBy: "Tahsildar Portal Integration",
    status: "VALIDATION_REQUIRED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/nag/DOC-MH-NAG-1035.jpg",
    documentLanguage: "Marathi + English",
    detectedLanguage: "Marathi + English (94%)",
    ocrLanguage: "mr+en",
    processingLocale: "mr-IN",
    extractedRecordId: 'EXTRACT-DOC-MH-NAG-1035',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-KA-BLR-1036",
    title: "Bengaluru Rural_Devanahalli_Survey_136_1_RoR.pdf",
    fileType: "PDF",
    fileSizeBytes: 2616400,
    fileSizeFormatted: '2.50 MB',
    uploadTime: "2026-08-21T07:06:35.964Z",
    uploadedBy: "LAO Field Office",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/blr/DOC-KA-BLR-1036.pdf",
    documentLanguage: "Kannada + English",
    detectedLanguage: "Kannada + English (94%)",
    ocrLanguage: "kn+en",
    processingLocale: "kn-IN",
    extractedRecordId: 'EXTRACT-DOC-KA-BLR-1036',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-AP-GNT-1037",
    title: "Guntur_Mangalagiri_Survey_137_2_MUTATION.jpg",
    fileType: "JPG",
    fileSizeBytes: 2648800,
    fileSizeFormatted: '2.53 MB',
    uploadTime: "2026-08-22T07:06:35.964Z",
    uploadedBy: "Tahsildar Portal Integration",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/gnt/DOC-AP-GNT-1037.jpg",
    documentLanguage: "Telugu + English",
    detectedLanguage: "Telugu + English (94%)",
    ocrLanguage: "te+en",
    processingLocale: "te-IN",
    extractedRecordId: 'EXTRACT-DOC-AP-GNT-1037',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-MH-PUN-1038",
    title: "Pune_Baramati_Survey_138_3_REGISTRATION.jpg",
    fileType: "JPG",
    fileSizeBytes: 2681200,
    fileSizeFormatted: '2.56 MB',
    uploadTime: "2026-08-23T07:06:35.964Z",
    uploadedBy: "LAO Field Office",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/pun/DOC-MH-PUN-1038.jpg",
    documentLanguage: "Marathi + English",
    detectedLanguage: "Marathi + English (94%)",
    ocrLanguage: "mr+en",
    processingLocale: "mr-IN",
    extractedRecordId: 'EXTRACT-DOC-MH-PUN-1038',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-KA-TUM-1039",
    title: "Tumakuru_Koratagere_Survey_139_4_CADASTRAL_MAP.jpg",
    fileType: "JPG",
    fileSizeBytes: 2713600,
    fileSizeFormatted: '2.59 MB',
    uploadTime: "2026-08-24T07:06:35.964Z",
    uploadedBy: "Tahsildar Portal Integration",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/tum/DOC-KA-TUM-1039.jpg",
    documentLanguage: "Kannada + English",
    detectedLanguage: "Kannada + English (94%)",
    ocrLanguage: "kn+en",
    processingLocale: "kn-IN",
    extractedRecordId: 'EXTRACT-DOC-KA-TUM-1039',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-AP-KRI-1040",
    title: "Krishna_Vijayawada Rural_Survey_140_1B_RoR.pdf",
    fileType: "PDF",
    fileSizeBytes: 2746000,
    fileSizeFormatted: '2.62 MB',
    uploadTime: "2026-08-25T07:06:35.964Z",
    uploadedBy: "LAO Field Office",
    status: "VALIDATION_REQUIRED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/kri/DOC-AP-KRI-1040.pdf",
    documentLanguage: "Telugu + English",
    detectedLanguage: "Telugu + English (94%)",
    ocrLanguage: "te+en",
    processingLocale: "te-IN",
    extractedRecordId: 'EXTRACT-DOC-AP-KRI-1040',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-MH-NAG-1041",
    title: "Nagpur_Kamptee_Survey_141_2_MUTATION.jpg",
    fileType: "JPG",
    fileSizeBytes: 2778400,
    fileSizeFormatted: '2.65 MB',
    uploadTime: "2026-08-26T07:06:35.964Z",
    uploadedBy: "Tahsildar Portal Integration",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/nag/DOC-MH-NAG-1041.jpg",
    documentLanguage: "Marathi + English",
    detectedLanguage: "Marathi + English (94%)",
    ocrLanguage: "mr+en",
    processingLocale: "mr-IN",
    extractedRecordId: 'EXTRACT-DOC-MH-NAG-1041',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-KA-BLR-1042",
    title: "Bengaluru Rural_Hosakote_Survey_142_3A_REGISTRATION.jpg",
    fileType: "JPG",
    fileSizeBytes: 2810800,
    fileSizeFormatted: '2.68 MB',
    uploadTime: "2026-08-27T07:06:35.964Z",
    uploadedBy: "LAO Field Office",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/blr/DOC-KA-BLR-1042.jpg",
    documentLanguage: "Kannada + English",
    detectedLanguage: "Kannada + English (94%)",
    ocrLanguage: "kn+en",
    processingLocale: "kn-IN",
    extractedRecordId: 'EXTRACT-DOC-KA-BLR-1042',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-AP-GNT-1043",
    title: "Guntur_Amaravati_Survey_143_4_CADASTRAL_MAP.jpg",
    fileType: "JPG",
    fileSizeBytes: 2843200,
    fileSizeFormatted: '2.71 MB',
    uploadTime: "2026-08-28T07:06:35.964Z",
    uploadedBy: "Tahsildar Portal Integration",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/gnt/DOC-AP-GNT-1043.jpg",
    documentLanguage: "Telugu + English",
    detectedLanguage: "Telugu + English (94%)",
    ocrLanguage: "te+en",
    processingLocale: "te-IN",
    extractedRecordId: 'EXTRACT-DOC-AP-GNT-1043',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-MH-PUN-1044",
    title: "Pune_Haveli_Survey_144_1_RoR.pdf",
    fileType: "PDF",
    fileSizeBytes: 2875600,
    fileSizeFormatted: '2.74 MB',
    uploadTime: "2026-08-29T07:06:35.964Z",
    uploadedBy: "LAO Field Office",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/pun/DOC-MH-PUN-1044.pdf",
    documentLanguage: "Marathi + English",
    detectedLanguage: "Marathi + English (94%)",
    ocrLanguage: "mr+en",
    processingLocale: "mr-IN",
    extractedRecordId: 'EXTRACT-DOC-MH-PUN-1044',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-KA-TUM-1045",
    title: "Tumakuru_Sira_Survey_145_2B_MUTATION.jpg",
    fileType: "JPG",
    fileSizeBytes: 2908000,
    fileSizeFormatted: '2.77 MB',
    uploadTime: "2026-08-30T07:06:35.964Z",
    uploadedBy: "Tahsildar Portal Integration",
    status: "VALIDATION_REQUIRED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/tum/DOC-KA-TUM-1045.jpg",
    documentLanguage: "Kannada + English",
    detectedLanguage: "Kannada + English (94%)",
    ocrLanguage: "kn+en",
    processingLocale: "kn-IN",
    extractedRecordId: 'EXTRACT-DOC-KA-TUM-1045',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-AP-KRI-1046",
    title: "Krishna_Gudivada_Survey_146_3_REGISTRATION.jpg",
    fileType: "JPG",
    fileSizeBytes: 2940400,
    fileSizeFormatted: '2.80 MB',
    uploadTime: "2026-08-31T07:06:35.964Z",
    uploadedBy: "LAO Field Office",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/kri/DOC-AP-KRI-1046.jpg",
    documentLanguage: "Telugu + English",
    detectedLanguage: "Telugu + English (94%)",
    ocrLanguage: "te+en",
    processingLocale: "te-IN",
    extractedRecordId: 'EXTRACT-DOC-AP-KRI-1046',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-MH-NAG-1047",
    title: "Nagpur_Ramtek_Survey_147_4_CADASTRAL_MAP.jpg",
    fileType: "JPG",
    fileSizeBytes: 2972800,
    fileSizeFormatted: '2.84 MB',
    uploadTime: "2026-09-01T07:06:35.964Z",
    uploadedBy: "Tahsildar Portal Integration",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/nag/DOC-MH-NAG-1047.jpg",
    documentLanguage: "Marathi + English",
    detectedLanguage: "Marathi + English (94%)",
    ocrLanguage: "mr+en",
    processingLocale: "mr-IN",
    extractedRecordId: 'EXTRACT-DOC-MH-NAG-1047',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-KA-BLR-1048",
    title: "Bengaluru Rural_Devanahalli_Survey_148_1_RoR.pdf",
    fileType: "PDF",
    fileSizeBytes: 3005200,
    fileSizeFormatted: '2.87 MB',
    uploadTime: "2026-09-02T07:06:35.964Z",
    uploadedBy: "LAO Field Office",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/blr/DOC-KA-BLR-1048.pdf",
    documentLanguage: "Kannada + English",
    detectedLanguage: "Kannada + English (94%)",
    ocrLanguage: "kn+en",
    processingLocale: "kn-IN",
    extractedRecordId: 'EXTRACT-DOC-KA-BLR-1048',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-AP-GNT-1049",
    title: "Guntur_Mangalagiri_Survey_149_2A_MUTATION.jpg",
    fileType: "JPG",
    fileSizeBytes: 3037600,
    fileSizeFormatted: '2.90 MB',
    uploadTime: "2026-09-03T07:06:35.964Z",
    uploadedBy: "Tahsildar Portal Integration",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/gnt/DOC-AP-GNT-1049.jpg",
    documentLanguage: "Telugu + English",
    detectedLanguage: "Telugu + English (94%)",
    ocrLanguage: "te+en",
    processingLocale: "te-IN",
    extractedRecordId: 'EXTRACT-DOC-AP-GNT-1049',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-MH-PUN-1050",
    title: "Pune_Baramati_Survey_150_3B_REGISTRATION.jpg",
    fileType: "JPG",
    fileSizeBytes: 3070000,
    fileSizeFormatted: '2.93 MB',
    uploadTime: "2026-09-04T07:06:35.964Z",
    uploadedBy: "LAO Field Office",
    status: "VALIDATION_REQUIRED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/pun/DOC-MH-PUN-1050.jpg",
    documentLanguage: "Marathi + English",
    detectedLanguage: "Marathi + English (94%)",
    ocrLanguage: "mr+en",
    processingLocale: "mr-IN",
    extractedRecordId: 'EXTRACT-DOC-MH-PUN-1050',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-KA-TUM-1051",
    title: "Tumakuru_Koratagere_Survey_151_4_CADASTRAL_MAP.jpg",
    fileType: "JPG",
    fileSizeBytes: 3102400,
    fileSizeFormatted: '2.96 MB',
    uploadTime: "2026-09-05T07:06:35.964Z",
    uploadedBy: "Tahsildar Portal Integration",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/tum/DOC-KA-TUM-1051.jpg",
    documentLanguage: "Kannada + English",
    detectedLanguage: "Kannada + English (94%)",
    ocrLanguage: "kn+en",
    processingLocale: "kn-IN",
    extractedRecordId: 'EXTRACT-DOC-KA-TUM-1051',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-AP-KRI-1052",
    title: "Krishna_Vijayawada Rural_Survey_152_1_RoR.pdf",
    fileType: "PDF",
    fileSizeBytes: 3134800,
    fileSizeFormatted: '2.99 MB',
    uploadTime: "2026-09-06T07:06:35.964Z",
    uploadedBy: "LAO Field Office",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/kri/DOC-AP-KRI-1052.pdf",
    documentLanguage: "Telugu + English",
    detectedLanguage: "Telugu + English (94%)",
    ocrLanguage: "te+en",
    processingLocale: "te-IN",
    extractedRecordId: 'EXTRACT-DOC-AP-KRI-1052',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-MH-NAG-1053",
    title: "Nagpur_Kamptee_Survey_153_2_MUTATION.jpg",
    fileType: "JPG",
    fileSizeBytes: 3167200,
    fileSizeFormatted: '3.02 MB',
    uploadTime: "2026-09-07T07:06:35.964Z",
    uploadedBy: "Tahsildar Portal Integration",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/nag/DOC-MH-NAG-1053.jpg",
    documentLanguage: "Marathi + English",
    detectedLanguage: "Marathi + English (94%)",
    ocrLanguage: "mr+en",
    processingLocale: "mr-IN",
    extractedRecordId: 'EXTRACT-DOC-MH-NAG-1053',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-KA-BLR-1054",
    title: "Bengaluru Rural_Hosakote_Survey_154_3_REGISTRATION.jpg",
    fileType: "JPG",
    fileSizeBytes: 3199600,
    fileSizeFormatted: '3.05 MB',
    uploadTime: "2026-09-08T07:06:35.964Z",
    uploadedBy: "LAO Field Office",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/blr/DOC-KA-BLR-1054.jpg",
    documentLanguage: "Kannada + English",
    detectedLanguage: "Kannada + English (94%)",
    ocrLanguage: "kn+en",
    processingLocale: "kn-IN",
    extractedRecordId: 'EXTRACT-DOC-KA-BLR-1054',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-AP-GNT-1055",
    title: "Guntur_Amaravati_Survey_155_4B_CADASTRAL_MAP.jpg",
    fileType: "JPG",
    fileSizeBytes: 3232000,
    fileSizeFormatted: '3.08 MB',
    uploadTime: "2026-09-09T07:06:35.964Z",
    uploadedBy: "Tahsildar Portal Integration",
    status: "VALIDATION_REQUIRED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/gnt/DOC-AP-GNT-1055.jpg",
    documentLanguage: "Telugu + English",
    detectedLanguage: "Telugu + English (94%)",
    ocrLanguage: "te+en",
    processingLocale: "te-IN",
    extractedRecordId: 'EXTRACT-DOC-AP-GNT-1055',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-MH-PUN-1056",
    title: "Pune_Haveli_Survey_156_1A_RoR.pdf",
    fileType: "PDF",
    fileSizeBytes: 3264400,
    fileSizeFormatted: '3.11 MB',
    uploadTime: "2026-09-10T07:06:35.964Z",
    uploadedBy: "LAO Field Office",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/pun/DOC-MH-PUN-1056.pdf",
    documentLanguage: "Marathi + English",
    detectedLanguage: "Marathi + English (94%)",
    ocrLanguage: "mr+en",
    processingLocale: "mr-IN",
    extractedRecordId: 'EXTRACT-DOC-MH-PUN-1056',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-KA-TUM-1057",
    title: "Tumakuru_Sira_Survey_157_2_MUTATION.jpg",
    fileType: "JPG",
    fileSizeBytes: 3296800,
    fileSizeFormatted: '3.14 MB',
    uploadTime: "2026-09-11T07:06:35.964Z",
    uploadedBy: "Tahsildar Portal Integration",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/tum/DOC-KA-TUM-1057.jpg",
    documentLanguage: "Kannada + English",
    detectedLanguage: "Kannada + English (94%)",
    ocrLanguage: "kn+en",
    processingLocale: "kn-IN",
    extractedRecordId: 'EXTRACT-DOC-KA-TUM-1057',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-AP-KRI-1058",
    title: "Krishna_Gudivada_Survey_158_3_REGISTRATION.jpg",
    fileType: "JPG",
    fileSizeBytes: 3329200,
    fileSizeFormatted: '3.17 MB',
    uploadTime: "2026-09-12T07:06:35.964Z",
    uploadedBy: "LAO Field Office",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/kri/DOC-AP-KRI-1058.jpg",
    documentLanguage: "Telugu + English",
    detectedLanguage: "Telugu + English (94%)",
    ocrLanguage: "te+en",
    processingLocale: "te-IN",
    extractedRecordId: 'EXTRACT-DOC-AP-KRI-1058',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-MH-NAG-1059",
    title: "Nagpur_Ramtek_Survey_159_4_CADASTRAL_MAP.jpg",
    fileType: "JPG",
    fileSizeBytes: 3361600,
    fileSizeFormatted: '3.21 MB',
    uploadTime: "2026-09-13T07:06:35.965Z",
    uploadedBy: "Tahsildar Portal Integration",
    status: "VERIFIED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/nag/DOC-MH-NAG-1059.jpg",
    documentLanguage: "Marathi + English",
    detectedLanguage: "Marathi + English (94%)",
    ocrLanguage: "mr+en",
    processingLocale: "mr-IN",
    extractedRecordId: 'EXTRACT-DOC-MH-NAG-1059',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
  {
    id: "DOC-KA-BLR-1060",
    title: "Bengaluru Rural_Devanahalli_Survey_160_1B_RoR.pdf",
    fileType: "PDF",
    fileSizeBytes: 3394000,
    fileSizeFormatted: '3.24 MB',
    uploadTime: "2026-09-14T07:06:35.965Z",
    uploadedBy: "LAO Field Office",
    status: "VALIDATION_REQUIRED",
    source: 'STATE_BHULEKH',
    storagePath: "s3://bhumi-setu-vault/documents/2026/blr/DOC-KA-BLR-1060.pdf",
    documentLanguage: "Kannada + English",
    detectedLanguage: "Kannada + English (94%)",
    ocrLanguage: "kn+en",
    processingLocale: "kn-IN",
    extractedRecordId: 'EXTRACT-DOC-KA-BLR-1060',
    previewUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/examples/learning/helloworld.pdf'
  },
];

export const LANDSCAN_EXTRACTIONS: ExtractedLandRecord[] = [
  {
    id: "EXTRACT-DOC-AP-GNT-1001",
    documentId: "DOC-AP-GNT-1001",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Venkateswara Rao S/o Ramaiah",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'UNVERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "101/2",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-101",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-203",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "2",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 1.42,
      confidence: 0.65,
      confidenceCategory: 'MEDIUM',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Mangalagiri Rural Sector-2",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Mangalagiri",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Guntur",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Andhra Pradesh",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Wet (Magani)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-GNT-2024-101",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-GNT-2021-401",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 1.42,
    overallConfidence: 0.92,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-07-17T08:06:35.958Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-MH-PUN-1002",
    documentId: "DOC-MH-PUN-1002",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Sunita Deshmukh W/o Rameshwar",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "102/3",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-102",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-206",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "3",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 1.59,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Baramati Rural Sector-3",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Baramati",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Pune",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Maharashtra",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Tophan (Orchard)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-PUN-2024-102",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-PUN-2022-402",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 1.59,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-07-18T08:06:35.959Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-KA-TUM-1003",
    documentId: "DOC-KA-TUM-1003",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Manjunatha Hegde S/o Ramachandra",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Ramesh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "103/4",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-103",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-209",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "4",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 1.76,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Koratagere Rural Sector-4",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Koratagere",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Tumakuru",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Karnataka",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Kharab",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-TUM-2024-103",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-TUM-2023-403",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 1.76,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-07-19T08:06:35.960Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-AP-KRI-1004",
    documentId: "DOC-AP-KRI-1004",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Subba Rao S/o Sambasiva Rao",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Parvati Bai"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "104/1",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-104",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-212",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "1",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 1.93,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Vijayawada Rural Rural Sector-5",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Vijayawada Rural",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Krishna",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Andhra Pradesh",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Dry (Metta)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-KRI-2024-104",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-KRI-2024-404",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 1.93,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-07-20T08:06:35.960Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-MH-NAG-1005",
    documentId: "DOC-MH-NAG-1005",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Pooja Jadhav W/o Anandrao",
      confidence: 0.62,
      confidenceCategory: 'MEDIUM',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'UNVERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "105/2B",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-105",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-215",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "2B",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 2.1,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Kamptee Rural Sector-1",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Kamptee",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Nagpur",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Maharashtra",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Bagayat (Irrigated)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-NAG-2024-105",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-NAG-2020-405",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 2.1,
    overallConfidence: 0.91,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-07-21T08:06:35.960Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-KA-BLR-1006",
    documentId: "DOC-KA-BLR-1006",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Chandrashekhar S/o Revanna",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'CORRECTED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Ramesh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "106/3",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-106",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-218",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "3",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 2.27,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'CORRECTED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Hosakote Rural Sector-2",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Hosakote",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Bengaluru Rural",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Karnataka",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Garden (Bagayat)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-BLR-2024-106",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-BLR-2021-406",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 2.27,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-07-22T08:06:35.961Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-AP-GNT-1007",
    documentId: "DOC-AP-GNT-1007",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Babu Rao S/o Govindaiah",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'UNVERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "107/4A",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-107",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-221",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "4A",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 2.44,
      confidence: 0.65,
      confidenceCategory: 'MEDIUM',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Amaravati Rural Sector-3",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Amaravati",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Guntur",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Andhra Pradesh",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Irrigated Double Crop",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-GNT-2024-107",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-GNT-2022-407",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 2.44,
    overallConfidence: 0.92,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-07-23T08:06:35.961Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-MH-PUN-1008",
    documentId: "DOC-MH-PUN-1008",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Meena Chavan W/o Eknath",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Parvati Bai"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "108/1",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-108",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-224",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "1",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 2.61,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Haveli Rural Sector-4",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Haveli",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Pune",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Maharashtra",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Jirayat (Rainfed)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-PUN-2024-108",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-PUN-2023-408",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 2.61,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-07-24T08:06:35.961Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-KA-TUM-1009",
    documentId: "DOC-KA-TUM-1009",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Nagendrappa S/o Kenchappa",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Ramesh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "109/2",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-109",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-227",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "2",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 2.78,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Sira Rural Sector-5",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Sira",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Tumakuru",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Karnataka",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Wet (Tari)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-TUM-2024-109",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-TUM-2024-409",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 2.78,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-07-25T08:06:35.961Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-AP-KRI-1010",
    documentId: "DOC-AP-KRI-1010",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Koteswara Rao S/o Satyanarayana",
      confidence: 0.62,
      confidenceCategory: 'MEDIUM',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'UNVERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "110/3B",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-110",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-230",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "3B",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 2.95,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Gudivada Rural Sector-1",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Gudivada",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Krishna",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Andhra Pradesh",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Commercial Garden",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-KRI-2024-110",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-KRI-2020-410",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 2.95,
    overallConfidence: 0.91,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-07-26T08:06:35.961Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-MH-NAG-1011",
    documentId: "DOC-MH-NAG-1011",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Balasaheb Patil S/o Yashwantrao",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "111/4",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-111",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-233",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "4",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 3.12,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Ramtek Rural Sector-2",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Ramtek",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Nagpur",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Maharashtra",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Pot Kharaba (Uncultivable)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-NAG-2024-111",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-NAG-2021-411",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 3.12,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-07-27T08:06:35.962Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-KA-BLR-1012",
    documentId: "DOC-KA-BLR-1012",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Renukamma W/o Veerabhadrappa",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'CORRECTED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Ramesh Kumar","Parvati Bai"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "112/1",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-112",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-236",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "1",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 3.29,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'CORRECTED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Devanahalli Rural Sector-3",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Devanahalli",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Bengaluru Rural",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Karnataka",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Dry (Kushka)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-BLR-2024-112",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-BLR-2022-412",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 3.29,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-07-28T08:06:35.963Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-AP-GNT-1013",
    documentId: "DOC-AP-GNT-1013",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Lakshmi Devi W/o Koteswara Rao",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "113/2",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-113",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-239",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "2",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 3.46,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Mangalagiri Rural Sector-4",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Mangalagiri",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Guntur",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Andhra Pradesh",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Wet (Magani)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-GNT-2024-113",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-GNT-2023-413",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 3.46,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-07-29T08:06:35.963Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-MH-PUN-1014",
    documentId: "DOC-MH-PUN-1014",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Sambhaji More S/o Baburao",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'UNVERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "114/3A",
      confidence: 0.69,
      confidenceCategory: 'MEDIUM',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-114",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-242",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "3A",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 3.63,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Baramati Rural Sector-5",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Baramati",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Pune",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Maharashtra",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Tophan (Orchard)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-PUN-2024-114",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-PUN-2024-414",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 3.63,
    overallConfidence: 0.92,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-07-30T08:06:35.963Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-KA-TUM-1015",
    documentId: "DOC-KA-TUM-1015",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Girijamma W/o Thimmegowda",
      confidence: 0.62,
      confidenceCategory: 'MEDIUM',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'UNVERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Ramesh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "115/4B",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-115",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-245",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "4B",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 3.8,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Koratagere Rural Sector-1",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Koratagere",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Tumakuru",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Karnataka",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Kharab",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-TUM-2024-115",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-TUM-2020-415",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 3.8,
    overallConfidence: 0.91,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-07-31T08:06:35.963Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-AP-KRI-1016",
    documentId: "DOC-AP-KRI-1016",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Anjamma W/o Venkataramaiah",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Parvati Bai"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "116/1",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-116",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-248",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "1",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 3.97,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Vijayawada Rural Rural Sector-2",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Vijayawada Rural",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Krishna",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Andhra Pradesh",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Dry (Metta)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-KRI-2024-116",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-KRI-2021-416",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 3.97,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-01T08:06:35.963Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-MH-NAG-1017",
    documentId: "DOC-MH-NAG-1017",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Shrikant Gaikwad S/o Ramchandra",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "117/2",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-117",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-251",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "2",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 4.14,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Kamptee Rural Sector-3",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Kamptee",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Nagpur",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Maharashtra",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Bagayat (Irrigated)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-NAG-2024-117",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-NAG-2022-417",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 4.14,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-02T08:06:35.963Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-KA-BLR-1018",
    documentId: "DOC-KA-BLR-1018",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Shantha Kumari W/o Shankarappa",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'CORRECTED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Ramesh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "118/3",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-118",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-254",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "3",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 4.31,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'CORRECTED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Hosakote Rural Sector-4",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Hosakote",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Bengaluru Rural",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Karnataka",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Garden (Bagayat)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-BLR-2024-118",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-BLR-2023-418",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 4.31,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-03T08:06:35.963Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-AP-GNT-1019",
    documentId: "DOC-AP-GNT-1019",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Satyavathi Devi W/o Narasa Reddy",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "119/4",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-119",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-257",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "4",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 4.48,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Amaravati Rural Sector-5",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Amaravati",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Guntur",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Andhra Pradesh",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Irrigated Double Crop",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-GNT-2024-119",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-GNT-2024-419",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 4.48,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-04T08:06:35.963Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-MH-PUN-1020",
    documentId: "DOC-MH-PUN-1020",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Dattatraya Shinde S/o Tukaram",
      confidence: 0.62,
      confidenceCategory: 'MEDIUM',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'UNVERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Parvati Bai"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "120/1B",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-120",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-260",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "1B",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 4.65,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Haveli Rural Sector-1",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Haveli",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Pune",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Maharashtra",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Jirayat (Rainfed)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-PUN-2024-120",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-PUN-2020-420",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 4.65,
    overallConfidence: 0.91,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-05T08:06:35.963Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-KA-TUM-1021",
    documentId: "DOC-KA-TUM-1021",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Basavaraju S/o Channabasappa",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'UNVERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Ramesh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "121/2A",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-121",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-263",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "2A",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 1.32,
      confidence: 0.65,
      confidenceCategory: 'MEDIUM',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Sira Rural Sector-2",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Sira",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Tumakuru",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Karnataka",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Wet (Tari)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-TUM-2024-121",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-TUM-2021-421",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 1.32,
    overallConfidence: 0.92,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-06T08:06:35.963Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-AP-KRI-1022",
    documentId: "DOC-AP-KRI-1022",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Srinivasa Reddy S/o Anji Reddy",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "122/3",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-122",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-266",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "3",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 1.49,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Gudivada Rural Sector-3",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Gudivada",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Krishna",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Andhra Pradesh",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Commercial Garden",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-KRI-2024-122",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-KRI-2022-422",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 1.49,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-07T08:06:35.963Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-MH-NAG-1023",
    documentId: "DOC-MH-NAG-1023",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Ganesh Kulkarni S/o Madhavrao",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "123/4",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-123",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-269",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "4",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 1.66,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Ramtek Rural Sector-4",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Ramtek",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Nagpur",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Maharashtra",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Pot Kharaba (Uncultivable)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-NAG-2024-123",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-NAG-2023-423",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 1.66,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-08T08:06:35.963Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-KA-BLR-1024",
    documentId: "DOC-KA-BLR-1024",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Kumara Swamy S/o Mallikarjuna",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'CORRECTED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Ramesh Kumar","Parvati Bai"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "124/1",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-124",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-272",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "1",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 1.83,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'CORRECTED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Devanahalli Rural Sector-5",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Devanahalli",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Bengaluru Rural",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Karnataka",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Dry (Kushka)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-BLR-2024-124",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-BLR-2024-424",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 1.83,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-09T08:06:35.963Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-AP-GNT-1025",
    documentId: "DOC-AP-GNT-1025",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Narasimha Murthy S/o Raghavaiah",
      confidence: 0.62,
      confidenceCategory: 'MEDIUM',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'UNVERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "125/2B",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-125",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-275",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "2B",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 2,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Mangalagiri Rural Sector-1",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Mangalagiri",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Guntur",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Andhra Pradesh",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Wet (Magani)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-GNT-2024-125",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-GNT-2020-425",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 2,
    overallConfidence: 0.91,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-10T08:06:35.963Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-MH-PUN-1026",
    documentId: "DOC-MH-PUN-1026",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Vitthal Pawar S/o Pandurang",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "126/3",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-126",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-278",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "3",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 2.17,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Baramati Rural Sector-2",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Baramati",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Pune",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Maharashtra",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Tophan (Orchard)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-PUN-2024-126",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-PUN-2021-426",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 2.17,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-11T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-KA-TUM-1027",
    documentId: "DOC-KA-TUM-1027",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Lakshminarayana S/o Venkataswamy",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Ramesh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "127/4",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-127",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-281",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "4",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 2.34,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Koratagere Rural Sector-3",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Koratagere",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Tumakuru",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Karnataka",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Kharab",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-TUM-2024-127",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-TUM-2022-427",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 2.34,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-12T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-AP-KRI-1028",
    documentId: "DOC-AP-KRI-1028",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Jagan Mohan Rao S/o Narayana",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'UNVERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Parvati Bai"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "128/1A",
      confidence: 0.69,
      confidenceCategory: 'MEDIUM',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-128",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-284",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "1A",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 2.51,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Vijayawada Rural Rural Sector-4",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Vijayawada Rural",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Krishna",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Andhra Pradesh",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Dry (Metta)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-KRI-2024-128",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-KRI-2023-428",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 2.51,
    overallConfidence: 0.92,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-13T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-MH-NAG-1029",
    documentId: "DOC-MH-NAG-1029",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Santosh Bhosle S/o Shivaji",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "129/2",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-129",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-287",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "2",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 2.68,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Kamptee Rural Sector-5",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Kamptee",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Nagpur",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Maharashtra",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Bagayat (Irrigated)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-NAG-2024-129",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-NAG-2024-429",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 2.68,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-14T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-KA-BLR-1030",
    documentId: "DOC-KA-BLR-1030",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Shivanna Gowda S/o Ningappa",
      confidence: 0.62,
      confidenceCategory: 'MEDIUM',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'UNVERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Ramesh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "130/3B",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-130",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-290",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "3B",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 2.85,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Hosakote Rural Sector-1",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Hosakote",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Bengaluru Rural",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Karnataka",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Garden (Bagayat)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-BLR-2024-130",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-BLR-2020-430",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 2.85,
    overallConfidence: 0.91,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-15T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-AP-GNT-1031",
    documentId: "DOC-AP-GNT-1031",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Venkateswara Rao S/o Ramaiah",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "131/4",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-131",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-293",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "4",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 3.02,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Amaravati Rural Sector-2",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Amaravati",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Guntur",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Andhra Pradesh",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Irrigated Double Crop",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-GNT-2024-131",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-GNT-2021-431",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 3.02,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-16T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-MH-PUN-1032",
    documentId: "DOC-MH-PUN-1032",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Sunita Deshmukh W/o Rameshwar",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Parvati Bai"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "132/1",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-132",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-296",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "1",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 3.19,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Haveli Rural Sector-3",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Haveli",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Pune",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Maharashtra",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Jirayat (Rainfed)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-PUN-2024-132",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-PUN-2022-432",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 3.19,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-17T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-KA-TUM-1033",
    documentId: "DOC-KA-TUM-1033",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Manjunatha Hegde S/o Ramachandra",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Ramesh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "133/2",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-133",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-299",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "2",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 3.36,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Sira Rural Sector-4",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Sira",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Tumakuru",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Karnataka",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Wet (Tari)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-TUM-2024-133",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-TUM-2023-433",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 3.36,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-18T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-AP-KRI-1034",
    documentId: "DOC-AP-KRI-1034",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Subba Rao S/o Sambasiva Rao",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "134/3",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-134",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-302",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "3",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 3.53,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Gudivada Rural Sector-5",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Gudivada",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Krishna",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Andhra Pradesh",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Commercial Garden",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-KRI-2024-134",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-KRI-2024-434",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 3.53,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-19T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-MH-NAG-1035",
    documentId: "DOC-MH-NAG-1035",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Pooja Jadhav W/o Anandrao",
      confidence: 0.62,
      confidenceCategory: 'MEDIUM',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'UNVERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "135/4A",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-135",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-305",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "4A",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 3.7,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Ramtek Rural Sector-1",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Ramtek",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Nagpur",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Maharashtra",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Pot Kharaba (Uncultivable)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-NAG-2024-135",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-NAG-2020-435",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 3.7,
    overallConfidence: 0.91,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-20T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-KA-BLR-1036",
    documentId: "DOC-KA-BLR-1036",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Chandrashekhar S/o Revanna",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'CORRECTED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Ramesh Kumar","Parvati Bai"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "136/1",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-136",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-308",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "1",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 3.87,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'CORRECTED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Devanahalli Rural Sector-2",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Devanahalli",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Bengaluru Rural",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Karnataka",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Dry (Kushka)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-BLR-2024-136",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-BLR-2021-436",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 3.87,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-21T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-AP-GNT-1037",
    documentId: "DOC-AP-GNT-1037",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Babu Rao S/o Govindaiah",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "137/2",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-137",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-311",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "2",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 4.04,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Mangalagiri Rural Sector-3",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Mangalagiri",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Guntur",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Andhra Pradesh",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Wet (Magani)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-GNT-2024-137",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-GNT-2022-437",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 4.04,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-22T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-MH-PUN-1038",
    documentId: "DOC-MH-PUN-1038",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Meena Chavan W/o Eknath",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "138/3",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-138",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-314",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "3",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 4.21,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Baramati Rural Sector-4",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Baramati",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Pune",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Maharashtra",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Tophan (Orchard)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-PUN-2024-138",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-PUN-2023-438",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 4.21,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-23T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-KA-TUM-1039",
    documentId: "DOC-KA-TUM-1039",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Nagendrappa S/o Kenchappa",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Ramesh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "139/4",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-139",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-317",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "4",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 4.38,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Koratagere Rural Sector-5",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Koratagere",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Tumakuru",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Karnataka",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Kharab",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-TUM-2024-139",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-TUM-2024-439",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 4.38,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-24T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-AP-KRI-1040",
    documentId: "DOC-AP-KRI-1040",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Koteswara Rao S/o Satyanarayana",
      confidence: 0.62,
      confidenceCategory: 'MEDIUM',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'UNVERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Parvati Bai"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "140/1B",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-140",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-320",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "1B",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 4.55,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Vijayawada Rural Rural Sector-1",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Vijayawada Rural",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Krishna",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Andhra Pradesh",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Dry (Metta)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-KRI-2024-140",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-KRI-2020-440",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 4.55,
    overallConfidence: 0.91,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-25T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-MH-NAG-1041",
    documentId: "DOC-MH-NAG-1041",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Balasaheb Patil S/o Yashwantrao",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "141/2",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-141",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-323",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "2",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 4.72,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Kamptee Rural Sector-2",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Kamptee",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Nagpur",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Maharashtra",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Bagayat (Irrigated)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-NAG-2024-141",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-NAG-2021-441",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 4.72,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-26T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-KA-BLR-1042",
    documentId: "DOC-KA-BLR-1042",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Renukamma W/o Veerabhadrappa",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'CORRECTED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Ramesh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "142/3A",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-142",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-326",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "3A",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 1.39,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'CORRECTED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Hosakote Rural Sector-3",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Hosakote",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Bengaluru Rural",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Karnataka",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Garden (Bagayat)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-BLR-2024-142",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-BLR-2022-442",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 1.39,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-27T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-AP-GNT-1043",
    documentId: "DOC-AP-GNT-1043",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Lakshmi Devi W/o Koteswara Rao",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "143/4",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-143",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-329",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "4",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 1.56,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Amaravati Rural Sector-4",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Amaravati",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Guntur",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Andhra Pradesh",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Irrigated Double Crop",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-GNT-2024-143",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-GNT-2023-443",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 1.56,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-28T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-MH-PUN-1044",
    documentId: "DOC-MH-PUN-1044",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Sambhaji More S/o Baburao",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Parvati Bai"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "144/1",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-144",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-332",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "1",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 1.73,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Haveli Rural Sector-5",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Haveli",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Pune",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Maharashtra",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Jirayat (Rainfed)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-PUN-2024-144",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-PUN-2024-444",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 1.73,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-29T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-KA-TUM-1045",
    documentId: "DOC-KA-TUM-1045",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Girijamma W/o Thimmegowda",
      confidence: 0.62,
      confidenceCategory: 'MEDIUM',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'UNVERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Ramesh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "145/2B",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-145",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-335",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "2B",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 1.9,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Sira Rural Sector-1",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Sira",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Tumakuru",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Karnataka",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Wet (Tari)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-TUM-2024-145",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-TUM-2020-445",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 1.9,
    overallConfidence: 0.91,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-30T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-AP-KRI-1046",
    documentId: "DOC-AP-KRI-1046",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Anjamma W/o Venkataramaiah",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "146/3",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-146",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-338",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "3",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 2.07,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Gudivada Rural Sector-2",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Gudivada",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Krishna",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Andhra Pradesh",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Commercial Garden",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-KRI-2024-146",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-KRI-2021-446",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 2.07,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-08-31T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-MH-NAG-1047",
    documentId: "DOC-MH-NAG-1047",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Shrikant Gaikwad S/o Ramchandra",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "147/4",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-147",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-341",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "4",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 2.24,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Ramtek Rural Sector-3",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Ramtek",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Nagpur",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Maharashtra",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Pot Kharaba (Uncultivable)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-NAG-2024-147",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-NAG-2022-447",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 2.24,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-09-01T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-KA-BLR-1048",
    documentId: "DOC-KA-BLR-1048",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Shantha Kumari W/o Shankarappa",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'CORRECTED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Ramesh Kumar","Parvati Bai"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "148/1",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-148",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-344",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "1",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 2.41,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'CORRECTED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Devanahalli Rural Sector-4",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Devanahalli",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Bengaluru Rural",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Karnataka",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Dry (Kushka)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-BLR-2024-148",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-BLR-2023-448",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 2.41,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-09-02T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-AP-GNT-1049",
    documentId: "DOC-AP-GNT-1049",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Satyavathi Devi W/o Narasa Reddy",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "149/2A",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-149",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-347",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "2A",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 2.58,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Mangalagiri Rural Sector-5",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Mangalagiri",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Guntur",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Andhra Pradesh",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Wet (Magani)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-GNT-2024-149",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-GNT-2024-449",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 2.58,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-09-03T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-MH-PUN-1050",
    documentId: "DOC-MH-PUN-1050",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Dattatraya Shinde S/o Tukaram",
      confidence: 0.62,
      confidenceCategory: 'MEDIUM',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'UNVERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "150/3B",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-150",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-350",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "3B",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 2.75,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Baramati Rural Sector-1",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Baramati",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Pune",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Maharashtra",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Tophan (Orchard)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-PUN-2024-150",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-PUN-2020-450",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 2.75,
    overallConfidence: 0.91,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-09-04T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-KA-TUM-1051",
    documentId: "DOC-KA-TUM-1051",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Basavaraju S/o Channabasappa",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Ramesh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "151/4",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-151",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-353",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "4",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 2.92,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Koratagere Rural Sector-2",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Koratagere",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Tumakuru",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Karnataka",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Kharab",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-TUM-2024-151",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-TUM-2021-451",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 2.92,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-09-05T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-AP-KRI-1052",
    documentId: "DOC-AP-KRI-1052",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Srinivasa Reddy S/o Anji Reddy",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Parvati Bai"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "152/1",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-152",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-356",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "1",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 3.09,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Vijayawada Rural Rural Sector-3",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Vijayawada Rural",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Krishna",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Andhra Pradesh",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Dry (Metta)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-KRI-2024-152",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-KRI-2022-452",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 3.09,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-09-06T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-MH-NAG-1053",
    documentId: "DOC-MH-NAG-1053",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Ganesh Kulkarni S/o Madhavrao",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "153/2",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-153",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-359",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "2",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 3.26,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Kamptee Rural Sector-4",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Kamptee",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Nagpur",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Maharashtra",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Bagayat (Irrigated)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-NAG-2024-153",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-NAG-2023-453",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 3.26,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-09-07T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-KA-BLR-1054",
    documentId: "DOC-KA-BLR-1054",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Kumara Swamy S/o Mallikarjuna",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'CORRECTED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Ramesh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "154/3",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-154",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-362",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "3",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 3.43,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'CORRECTED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Hosakote Rural Sector-5",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Hosakote",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Bengaluru Rural",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Karnataka",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Garden (Bagayat)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-BLR-2024-154",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-BLR-2024-454",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 3.43,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-09-08T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-AP-GNT-1055",
    documentId: "DOC-AP-GNT-1055",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Narasimha Murthy S/o Raghavaiah",
      confidence: 0.62,
      confidenceCategory: 'MEDIUM',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'UNVERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "155/4B",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-155",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-365",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "4B",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 3.6,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Amaravati Rural Sector-1",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Amaravati",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Guntur",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Andhra Pradesh",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Irrigated Double Crop",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-GNT-2024-155",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-GNT-2020-455",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 3.6,
    overallConfidence: 0.91,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-09-09T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-MH-PUN-1056",
    documentId: "DOC-MH-PUN-1056",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Vitthal Pawar S/o Pandurang",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Parvati Bai"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "156/1A",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-156",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-368",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "1A",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 3.77,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Haveli Rural Sector-2",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Haveli",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Pune",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Maharashtra",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Jirayat (Rainfed)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-PUN-2024-156",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-PUN-2021-456",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 3.77,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-09-10T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-KA-TUM-1057",
    documentId: "DOC-KA-TUM-1057",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Lakshminarayana S/o Venkataswamy",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Ramesh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "157/2",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-157",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-371",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "2",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 3.94,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Sira Rural Sector-3",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Sira",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Tumakuru",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Karnataka",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Wet (Tari)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-TUM-2024-157",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-TUM-2022-457",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 3.94,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-09-11T08:06:35.964Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-AP-KRI-1058",
    documentId: "DOC-AP-KRI-1058",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Jagan Mohan Rao S/o Narayana",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "158/3",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-158",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-374",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "3",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 4.11,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Gudivada Rural Sector-4",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Gudivada",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Krishna",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Andhra Pradesh",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Commercial Garden",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-KRI-2024-158",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-KRI-2023-458",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 4.11,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-09-12T08:06:35.965Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-MH-NAG-1059",
    documentId: "DOC-MH-NAG-1059",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Santosh Bhosle S/o Shivaji",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'VERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Suresh Kumar","Lakshmi Devi"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "159/4",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-159",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-377",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "4",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 4.28,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Ramtek Rural Sector-5",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Ramtek",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Nagpur",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Maharashtra",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Pot Kharaba (Uncultivable)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-NAG-2024-159",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-NAG-2024-459",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 4.28,
    overallConfidence: 0.95,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-09-13T08:06:35.965Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
  {
    id: "EXTRACT-DOC-KA-BLR-1060",
    documentId: "DOC-KA-BLR-1060",
    ownerName: {
      key: 'ownerName',
      label: 'Primary Owner / Pattadar Name',
      value: "Shivanna Gowda S/o Ningappa",
      confidence: 0.62,
      confidenceCategory: 'MEDIUM',
      source: 'PADDLE_OCR_V3',
      boundingBox: { x: 12, y: 22, width: 72, height: 4, page: 1, label: 'Owner Name' },
      verificationStatus: 'UNVERIFIED'
    },
    coOwners: {
      key: 'coOwners',
      label: 'Co-Owners / Joint Holders',
      value: ["Ramesh Kumar","Parvati Bai"],
      confidence: 0.88,
      confidenceCategory: 'HIGH',
      source: 'INDIC_NER_BERT',
      verificationStatus: 'VERIFIED'
    },
    surveyNumber: {
      key: 'surveyNumber',
      label: 'Survey / Hissa / Gat Number',
      value: "160/1B",
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      boundingBox: { x: 12, y: 28, width: 35, height: 4, page: 1, label: 'Survey No' },
      verificationStatus: 'VERIFIED'
    },
    khasraNumber: {
      key: 'khasraNumber',
      label: 'Khasra Number',
      value: "KHASRA-160",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    khataNumber: {
      key: 'khataNumber',
      label: 'Khata / Account Number',
      value: "KHATA-380",
      confidence: 0.94,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    plotNumber: {
      key: 'plotNumber',
      label: 'Plot Sub-division Number',
      value: "1B",
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'REGEX_PATTERN_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    area: {
      key: 'area',
      label: 'Land Extent Area',
      value: 4.45,
      confidence: 0.95,
      confidenceCategory: 'HIGH',
      source: 'NUMERIC_PARSER',
      boundingBox: { x: 50, y: 28, width: 34, height: 4, page: 1, label: 'Extent' },
      verificationStatus: 'VERIFIED'
    },
    areaUnit: {
      key: 'areaUnit',
      label: 'Area Measurement Unit',
      value: 'ACRE',
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LOOKUP_NORMALIZER',
      verificationStatus: 'VERIFIED'
    },
    village: {
      key: 'village',
      label: 'Revenue Village',
      value: "Devanahalli Rural Sector-1",
      confidence: 0.97,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    tehsil: {
      key: 'tehsil',
      label: 'Tehsil / Taluk / Mandal',
      value: "Devanahalli",
      confidence: 0.98,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    district: {
      key: 'district',
      label: 'District',
      value: "Bengaluru Rural",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    state: {
      key: 'state',
      label: 'State',
      value: "Karnataka",
      confidence: 0.99,
      confidenceCategory: 'HIGH',
      source: 'LGD_CENSUS_MAPPER',
      verificationStatus: 'VERIFIED'
    },
    landClassification: {
      key: 'landClassification',
      label: 'Land Classification / Tenure',
      value: "Dry (Kushka)",
      confidence: 0.91,
      confidenceCategory: 'HIGH',
      source: 'KEYWORD_CLASSIFIER',
      verificationStatus: 'VERIFIED'
    },
    ownershipType: {
      key: 'ownershipType',
      label: 'Ownership Rights Type',
      value: 'Ryotwari Patta (Absolute Title)',
      confidence: 0.93,
      confidenceCategory: 'HIGH',
      source: 'STATUTORY_INFERENCE',
      verificationStatus: 'VERIFIED'
    },
    mutationNumber: {
      key: 'mutationNumber',
      label: 'Latest Approved Mutation',
      value: "MUT-BLR-2024-160",
      confidence: 0.90,
      confidenceCategory: 'HIGH',
      source: 'MUTATION_REGISTER_LINKER',
      verificationStatus: 'VERIFIED'
    },
    registrationNumber: {
      key: 'registrationNumber',
      label: 'Registered SRO Deed Number',
      value: "REG-BLR-2020-460",
      confidence: 0.92,
      confidenceCategory: 'HIGH',
      source: 'IGRS_REGISTRY_LINKER',
      verificationStatus: 'VERIFIED'
    },
    documentDate: {
      key: 'documentDate',
      label: 'Document Date',
      value: '2024-04-12',
      confidence: 0.96,
      confidenceCategory: 'HIGH',
      source: 'DATE_EXTRACTOR',
      verificationStatus: 'VERIFIED'
    },
    normalizedAreaAcres: 4.45,
    overallConfidence: 0.91,
    overallConfidenceCategory: 'HIGH',
    extractedAt: "2026-09-14T08:06:35.965Z",
    ocrProvider: 'PaddleOCR Multilingual v3',
    ocrVersion: '3.1.0',
    modelVersion: 'IndicNER-Bert-v2.1'
  },
];

export const LANDSCAN_VERIFICATION_TASKS: VerificationTask[] = [
  {
    id: "REV-TASK-0001",
    recordId: "EXTRACT-DOC-AP-GNT-1001",
    documentId: "DOC-AP-GNT-1001",
    documentTitle: "DOC-AP-GNT-1001 Title Verification Dossier",
    confidenceScore: 0.68,
    confidenceCategory: 'MEDIUM',
    errorCount: 1,
    warningCount: 1,
    jurisdiction: 'District Land Administration',
    assignedOfficer: "Priya K. Deshmukh",
    ageDays: 2,
    priority: "HIGH",
    status: 'PENDING',
    createdDate: '2026-09-10'
  },
  {
    id: "REV-TASK-0002",
    recordId: "EXTRACT-DOC-MH-NAG-1005",
    documentId: "DOC-MH-NAG-1005",
    documentTitle: "DOC-MH-NAG-1005 Title Verification Dossier",
    confidenceScore: 0.68,
    confidenceCategory: 'MEDIUM',
    errorCount: 1,
    warningCount: 1,
    jurisdiction: 'District Land Administration',
    assignedOfficer: "Naveen Kumar Gowda",
    ageDays: 2,
    priority: "MEDIUM",
    status: 'PENDING',
    createdDate: '2026-09-10'
  },
  {
    id: "REV-TASK-0003",
    recordId: "EXTRACT-DOC-KA-BLR-1006",
    documentId: "DOC-KA-BLR-1006",
    documentTitle: "DOC-KA-BLR-1006 Title Verification Dossier",
    confidenceScore: 0.68,
    confidenceCategory: 'MEDIUM',
    errorCount: 1,
    warningCount: 1,
    jurisdiction: 'District Land Administration',
    assignedOfficer: "S. K. Ramanathan",
    ageDays: 2,
    priority: "MEDIUM",
    status: 'ACCEPTED',
    createdDate: '2026-09-10'
  },
  {
    id: "REV-TASK-0004",
    recordId: "EXTRACT-DOC-AP-GNT-1007",
    documentId: "DOC-AP-GNT-1007",
    documentTitle: "DOC-AP-GNT-1007 Title Verification Dossier",
    confidenceScore: 0.68,
    confidenceCategory: 'MEDIUM',
    errorCount: 1,
    warningCount: 1,
    jurisdiction: 'District Land Administration',
    assignedOfficer: "Priya K. Deshmukh",
    ageDays: 2,
    priority: "HIGH",
    status: 'PENDING',
    createdDate: '2026-09-10'
  },
  {
    id: "REV-TASK-0005",
    recordId: "EXTRACT-DOC-AP-KRI-1010",
    documentId: "DOC-AP-KRI-1010",
    documentTitle: "DOC-AP-KRI-1010 Title Verification Dossier",
    confidenceScore: 0.68,
    confidenceCategory: 'MEDIUM',
    errorCount: 1,
    warningCount: 1,
    jurisdiction: 'District Land Administration',
    assignedOfficer: "Priya K. Deshmukh",
    ageDays: 2,
    priority: "MEDIUM",
    status: 'PENDING',
    createdDate: '2026-09-10'
  },
  {
    id: "REV-TASK-0006",
    recordId: "EXTRACT-DOC-KA-BLR-1012",
    documentId: "DOC-KA-BLR-1012",
    documentTitle: "DOC-KA-BLR-1012 Title Verification Dossier",
    confidenceScore: 0.68,
    confidenceCategory: 'MEDIUM',
    errorCount: 1,
    warningCount: 1,
    jurisdiction: 'District Land Administration',
    assignedOfficer: "S. K. Ramanathan",
    ageDays: 2,
    priority: "MEDIUM",
    status: 'ACCEPTED',
    createdDate: '2026-09-10'
  },
  {
    id: "REV-TASK-0007",
    recordId: "EXTRACT-DOC-MH-PUN-1014",
    documentId: "DOC-MH-PUN-1014",
    documentTitle: "DOC-MH-PUN-1014 Title Verification Dossier",
    confidenceScore: 0.68,
    confidenceCategory: 'MEDIUM',
    errorCount: 1,
    warningCount: 1,
    jurisdiction: 'District Land Administration',
    assignedOfficer: "Naveen Kumar Gowda",
    ageDays: 2,
    priority: "HIGH",
    status: 'PENDING',
    createdDate: '2026-09-10'
  },
  {
    id: "REV-TASK-0008",
    recordId: "EXTRACT-DOC-KA-TUM-1015",
    documentId: "DOC-KA-TUM-1015",
    documentTitle: "DOC-KA-TUM-1015 Title Verification Dossier",
    confidenceScore: 0.68,
    confidenceCategory: 'MEDIUM',
    errorCount: 1,
    warningCount: 1,
    jurisdiction: 'District Land Administration',
    assignedOfficer: "S. K. Ramanathan",
    ageDays: 2,
    priority: "MEDIUM",
    status: 'PENDING',
    createdDate: '2026-09-10'
  },
  {
    id: "REV-TASK-0009",
    recordId: "EXTRACT-DOC-KA-BLR-1018",
    documentId: "DOC-KA-BLR-1018",
    documentTitle: "DOC-KA-BLR-1018 Title Verification Dossier",
    confidenceScore: 0.68,
    confidenceCategory: 'MEDIUM',
    errorCount: 1,
    warningCount: 1,
    jurisdiction: 'District Land Administration',
    assignedOfficer: "S. K. Ramanathan",
    ageDays: 2,
    priority: "MEDIUM",
    status: 'ACCEPTED',
    createdDate: '2026-09-10'
  },
  {
    id: "REV-TASK-0010",
    recordId: "EXTRACT-DOC-MH-PUN-1020",
    documentId: "DOC-MH-PUN-1020",
    documentTitle: "DOC-MH-PUN-1020 Title Verification Dossier",
    confidenceScore: 0.68,
    confidenceCategory: 'MEDIUM',
    errorCount: 1,
    warningCount: 1,
    jurisdiction: 'District Land Administration',
    assignedOfficer: "Naveen Kumar Gowda",
    ageDays: 2,
    priority: "MEDIUM",
    status: 'PENDING',
    createdDate: '2026-09-10'
  },
  {
    id: "REV-TASK-0011",
    recordId: "EXTRACT-DOC-KA-TUM-1021",
    documentId: "DOC-KA-TUM-1021",
    documentTitle: "DOC-KA-TUM-1021 Title Verification Dossier",
    confidenceScore: 0.68,
    confidenceCategory: 'MEDIUM',
    errorCount: 1,
    warningCount: 1,
    jurisdiction: 'District Land Administration',
    assignedOfficer: "S. K. Ramanathan",
    ageDays: 2,
    priority: "HIGH",
    status: 'PENDING',
    createdDate: '2026-09-10'
  },
  {
    id: "REV-TASK-0012",
    recordId: "EXTRACT-DOC-KA-BLR-1024",
    documentId: "DOC-KA-BLR-1024",
    documentTitle: "DOC-KA-BLR-1024 Title Verification Dossier",
    confidenceScore: 0.68,
    confidenceCategory: 'MEDIUM',
    errorCount: 1,
    warningCount: 1,
    jurisdiction: 'District Land Administration',
    assignedOfficer: "S. K. Ramanathan",
    ageDays: 2,
    priority: "MEDIUM",
    status: 'ACCEPTED',
    createdDate: '2026-09-10'
  },
  {
    id: "REV-TASK-0013",
    recordId: "EXTRACT-DOC-AP-GNT-1025",
    documentId: "DOC-AP-GNT-1025",
    documentTitle: "DOC-AP-GNT-1025 Title Verification Dossier",
    confidenceScore: 0.68,
    confidenceCategory: 'MEDIUM',
    errorCount: 1,
    warningCount: 1,
    jurisdiction: 'District Land Administration',
    assignedOfficer: "Priya K. Deshmukh",
    ageDays: 2,
    priority: "MEDIUM",
    status: 'PENDING',
    createdDate: '2026-09-10'
  },
  {
    id: "REV-TASK-0014",
    recordId: "EXTRACT-DOC-AP-KRI-1028",
    documentId: "DOC-AP-KRI-1028",
    documentTitle: "DOC-AP-KRI-1028 Title Verification Dossier",
    confidenceScore: 0.68,
    confidenceCategory: 'MEDIUM',
    errorCount: 1,
    warningCount: 1,
    jurisdiction: 'District Land Administration',
    assignedOfficer: "Priya K. Deshmukh",
    ageDays: 2,
    priority: "HIGH",
    status: 'PENDING',
    createdDate: '2026-09-10'
  },
  {
    id: "REV-TASK-0015",
    recordId: "EXTRACT-DOC-KA-BLR-1030",
    documentId: "DOC-KA-BLR-1030",
    documentTitle: "DOC-KA-BLR-1030 Title Verification Dossier",
    confidenceScore: 0.68,
    confidenceCategory: 'MEDIUM',
    errorCount: 1,
    warningCount: 1,
    jurisdiction: 'District Land Administration',
    assignedOfficer: "S. K. Ramanathan",
    ageDays: 2,
    priority: "MEDIUM",
    status: 'PENDING',
    createdDate: '2026-09-10'
  },
  {
    id: "REV-TASK-0016",
    recordId: "EXTRACT-DOC-MH-NAG-1035",
    documentId: "DOC-MH-NAG-1035",
    documentTitle: "DOC-MH-NAG-1035 Title Verification Dossier",
    confidenceScore: 0.68,
    confidenceCategory: 'MEDIUM',
    errorCount: 1,
    warningCount: 1,
    jurisdiction: 'District Land Administration',
    assignedOfficer: "Naveen Kumar Gowda",
    ageDays: 2,
    priority: "MEDIUM",
    status: 'PENDING',
    createdDate: '2026-09-10'
  },
  {
    id: "REV-TASK-0017",
    recordId: "EXTRACT-DOC-KA-BLR-1036",
    documentId: "DOC-KA-BLR-1036",
    documentTitle: "DOC-KA-BLR-1036 Title Verification Dossier",
    confidenceScore: 0.68,
    confidenceCategory: 'MEDIUM',
    errorCount: 1,
    warningCount: 1,
    jurisdiction: 'District Land Administration',
    assignedOfficer: "S. K. Ramanathan",
    ageDays: 2,
    priority: "MEDIUM",
    status: 'ACCEPTED',
    createdDate: '2026-09-10'
  },
  {
    id: "REV-TASK-0018",
    recordId: "EXTRACT-DOC-AP-KRI-1040",
    documentId: "DOC-AP-KRI-1040",
    documentTitle: "DOC-AP-KRI-1040 Title Verification Dossier",
    confidenceScore: 0.68,
    confidenceCategory: 'MEDIUM',
    errorCount: 1,
    warningCount: 1,
    jurisdiction: 'District Land Administration',
    assignedOfficer: "Priya K. Deshmukh",
    ageDays: 2,
    priority: "MEDIUM",
    status: 'PENDING',
    createdDate: '2026-09-10'
  },
  {
    id: "REV-TASK-0019",
    recordId: "EXTRACT-DOC-KA-BLR-1042",
    documentId: "DOC-KA-BLR-1042",
    documentTitle: "DOC-KA-BLR-1042 Title Verification Dossier",
    confidenceScore: 0.68,
    confidenceCategory: 'MEDIUM',
    errorCount: 1,
    warningCount: 1,
    jurisdiction: 'District Land Administration',
    assignedOfficer: "S. K. Ramanathan",
    ageDays: 2,
    priority: "MEDIUM",
    status: 'ACCEPTED',
    createdDate: '2026-09-10'
  },
  {
    id: "REV-TASK-0020",
    recordId: "EXTRACT-DOC-KA-TUM-1045",
    documentId: "DOC-KA-TUM-1045",
    documentTitle: "DOC-KA-TUM-1045 Title Verification Dossier",
    confidenceScore: 0.68,
    confidenceCategory: 'MEDIUM',
    errorCount: 1,
    warningCount: 1,
    jurisdiction: 'District Land Administration',
    assignedOfficer: "S. K. Ramanathan",
    ageDays: 2,
    priority: "MEDIUM",
    status: 'PENDING',
    createdDate: '2026-09-10'
  },
  {
    id: "REV-TASK-0021",
    recordId: "EXTRACT-DOC-KA-BLR-1048",
    documentId: "DOC-KA-BLR-1048",
    documentTitle: "DOC-KA-BLR-1048 Title Verification Dossier",
    confidenceScore: 0.68,
    confidenceCategory: 'MEDIUM',
    errorCount: 1,
    warningCount: 1,
    jurisdiction: 'District Land Administration',
    assignedOfficer: "S. K. Ramanathan",
    ageDays: 2,
    priority: "MEDIUM",
    status: 'ACCEPTED',
    createdDate: '2026-09-10'
  },
  {
    id: "REV-TASK-0022",
    recordId: "EXTRACT-DOC-MH-PUN-1050",
    documentId: "DOC-MH-PUN-1050",
    documentTitle: "DOC-MH-PUN-1050 Title Verification Dossier",
    confidenceScore: 0.68,
    confidenceCategory: 'MEDIUM',
    errorCount: 1,
    warningCount: 1,
    jurisdiction: 'District Land Administration',
    assignedOfficer: "Naveen Kumar Gowda",
    ageDays: 2,
    priority: "MEDIUM",
    status: 'PENDING',
    createdDate: '2026-09-10'
  },
  {
    id: "REV-TASK-0023",
    recordId: "EXTRACT-DOC-KA-BLR-1054",
    documentId: "DOC-KA-BLR-1054",
    documentTitle: "DOC-KA-BLR-1054 Title Verification Dossier",
    confidenceScore: 0.68,
    confidenceCategory: 'MEDIUM',
    errorCount: 1,
    warningCount: 1,
    jurisdiction: 'District Land Administration',
    assignedOfficer: "S. K. Ramanathan",
    ageDays: 2,
    priority: "MEDIUM",
    status: 'ACCEPTED',
    createdDate: '2026-09-10'
  },
  {
    id: "REV-TASK-0024",
    recordId: "EXTRACT-DOC-AP-GNT-1055",
    documentId: "DOC-AP-GNT-1055",
    documentTitle: "DOC-AP-GNT-1055 Title Verification Dossier",
    confidenceScore: 0.68,
    confidenceCategory: 'MEDIUM',
    errorCount: 1,
    warningCount: 1,
    jurisdiction: 'District Land Administration',
    assignedOfficer: "Priya K. Deshmukh",
    ageDays: 2,
    priority: "MEDIUM",
    status: 'PENDING',
    createdDate: '2026-09-10'
  },
  {
    id: "REV-TASK-0025",
    recordId: "EXTRACT-DOC-KA-BLR-1060",
    documentId: "DOC-KA-BLR-1060",
    documentTitle: "DOC-KA-BLR-1060 Title Verification Dossier",
    confidenceScore: 0.68,
    confidenceCategory: 'MEDIUM',
    errorCount: 1,
    warningCount: 1,
    jurisdiction: 'District Land Administration',
    assignedOfficer: "S. K. Ramanathan",
    ageDays: 2,
    priority: "MEDIUM",
    status: 'PENDING',
    createdDate: '2026-09-10'
  },
];

export const LANDSCAN_VALIDATIONS: ValidationResult[] = [
  {
    recordId: "EXTRACT-DOC-AP-GNT-1001",
    documentId: "DOC-AP-GNT-1001",
    status: 'WARNING',
    validatedAt: "2026-07-17T08:13:15.958Z",
    issues: [
      {
        id: 'ISSUE-' + "VAL-EXTRACT-DOC-AP-GNT-1001-AREA_TOLERANCE_CHECK",
        field: "AREA_TOLERANCE_CHECK",
        issueType: 'AREA_MISMATCH',
        severity: 'WARNING',
        message: "Area variance exceeds statutory tolerance (+13.2% vs cadastral GIS boundary)."
      }
    ]
  },
  {
    recordId: "EXTRACT-DOC-MH-PUN-1002",
    documentId: "DOC-MH-PUN-1002",
    status: 'VALID',
    validatedAt: "2026-07-18T08:13:15.959Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-KA-TUM-1003",
    documentId: "DOC-KA-TUM-1003",
    status: 'VALID',
    validatedAt: "2026-07-19T08:13:15.960Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-AP-KRI-1004",
    documentId: "DOC-AP-KRI-1004",
    status: 'VALID',
    validatedAt: "2026-07-20T08:13:15.960Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-MH-NAG-1005",
    documentId: "DOC-MH-NAG-1005",
    status: 'VALID',
    validatedAt: "2026-07-21T08:13:15.960Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-KA-BLR-1006",
    documentId: "DOC-KA-BLR-1006",
    status: 'VALID',
    validatedAt: "2026-07-22T08:13:15.961Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-AP-GNT-1007",
    documentId: "DOC-AP-GNT-1007",
    status: 'WARNING',
    validatedAt: "2026-07-23T08:13:15.961Z",
    issues: [
      {
        id: 'ISSUE-' + "VAL-EXTRACT-DOC-AP-GNT-1007-AREA_TOLERANCE_CHECK",
        field: "AREA_TOLERANCE_CHECK",
        issueType: 'AREA_MISMATCH',
        severity: 'WARNING',
        message: "Area variance exceeds statutory tolerance (+13.2% vs cadastral GIS boundary)."
      }
    ]
  },
  {
    recordId: "EXTRACT-DOC-MH-PUN-1008",
    documentId: "DOC-MH-PUN-1008",
    status: 'VALID',
    validatedAt: "2026-07-24T08:13:15.961Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-KA-TUM-1009",
    documentId: "DOC-KA-TUM-1009",
    status: 'VALID',
    validatedAt: "2026-07-25T08:13:15.961Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-AP-KRI-1010",
    documentId: "DOC-AP-KRI-1010",
    status: 'VALID',
    validatedAt: "2026-07-26T08:13:15.961Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-MH-NAG-1011",
    documentId: "DOC-MH-NAG-1011",
    status: 'VALID',
    validatedAt: "2026-07-27T08:13:15.963Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-KA-BLR-1012",
    documentId: "DOC-KA-BLR-1012",
    status: 'VALID',
    validatedAt: "2026-07-28T08:13:15.963Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-AP-GNT-1013",
    documentId: "DOC-AP-GNT-1013",
    status: 'VALID',
    validatedAt: "2026-07-29T08:13:15.963Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-MH-PUN-1014",
    documentId: "DOC-MH-PUN-1014",
    status: 'WARNING',
    validatedAt: "2026-07-30T08:13:15.963Z",
    issues: [
      {
        id: 'ISSUE-' + "VAL-EXTRACT-DOC-MH-PUN-1014-DUPLICATE_SURVEY",
        field: "DUPLICATE_SURVEY",
        issueType: 'DUPLICATE_FOUND',
        severity: 'WARNING',
        message: "Warning: Duplicate survey number 114/3A previously registered in village Baramati Rural Sector-5."
      }
    ]
  },
  {
    recordId: "EXTRACT-DOC-KA-TUM-1015",
    documentId: "DOC-KA-TUM-1015",
    status: 'VALID',
    validatedAt: "2026-07-31T08:13:15.963Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-AP-KRI-1016",
    documentId: "DOC-AP-KRI-1016",
    status: 'VALID',
    validatedAt: "2026-08-01T08:13:15.963Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-MH-NAG-1017",
    documentId: "DOC-MH-NAG-1017",
    status: 'VALID',
    validatedAt: "2026-08-02T08:13:15.963Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-KA-BLR-1018",
    documentId: "DOC-KA-BLR-1018",
    status: 'VALID',
    validatedAt: "2026-08-03T08:13:15.963Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-AP-GNT-1019",
    documentId: "DOC-AP-GNT-1019",
    status: 'VALID',
    validatedAt: "2026-08-04T08:13:15.963Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-MH-PUN-1020",
    documentId: "DOC-MH-PUN-1020",
    status: 'VALID',
    validatedAt: "2026-08-05T08:13:15.963Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-KA-TUM-1021",
    documentId: "DOC-KA-TUM-1021",
    status: 'WARNING',
    validatedAt: "2026-08-06T08:13:15.963Z",
    issues: [
      {
        id: 'ISSUE-' + "VAL-EXTRACT-DOC-KA-TUM-1021-AREA_TOLERANCE_CHECK",
        field: "AREA_TOLERANCE_CHECK",
        issueType: 'AREA_MISMATCH',
        severity: 'WARNING',
        message: "Area variance exceeds statutory tolerance (+13.2% vs cadastral GIS boundary)."
      }
    ]
  },
  {
    recordId: "EXTRACT-DOC-AP-KRI-1022",
    documentId: "DOC-AP-KRI-1022",
    status: 'VALID',
    validatedAt: "2026-08-07T08:13:15.963Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-MH-NAG-1023",
    documentId: "DOC-MH-NAG-1023",
    status: 'VALID',
    validatedAt: "2026-08-08T08:13:15.963Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-KA-BLR-1024",
    documentId: "DOC-KA-BLR-1024",
    status: 'VALID',
    validatedAt: "2026-08-09T08:13:15.963Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-AP-GNT-1025",
    documentId: "DOC-AP-GNT-1025",
    status: 'VALID',
    validatedAt: "2026-08-10T08:13:15.963Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-MH-PUN-1026",
    documentId: "DOC-MH-PUN-1026",
    status: 'VALID',
    validatedAt: "2026-08-11T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-KA-TUM-1027",
    documentId: "DOC-KA-TUM-1027",
    status: 'VALID',
    validatedAt: "2026-08-12T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-AP-KRI-1028",
    documentId: "DOC-AP-KRI-1028",
    status: 'WARNING',
    validatedAt: "2026-08-13T08:13:15.964Z",
    issues: [
      {
        id: 'ISSUE-' + "VAL-EXTRACT-DOC-AP-KRI-1028-DUPLICATE_SURVEY",
        field: "DUPLICATE_SURVEY",
        issueType: 'DUPLICATE_FOUND',
        severity: 'WARNING',
        message: "Warning: Duplicate survey number 128/1A previously registered in village Vijayawada Rural Rural Sector-4."
      }
    ]
  },
  {
    recordId: "EXTRACT-DOC-MH-NAG-1029",
    documentId: "DOC-MH-NAG-1029",
    status: 'VALID',
    validatedAt: "2026-08-14T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-KA-BLR-1030",
    documentId: "DOC-KA-BLR-1030",
    status: 'VALID',
    validatedAt: "2026-08-15T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-AP-GNT-1031",
    documentId: "DOC-AP-GNT-1031",
    status: 'VALID',
    validatedAt: "2026-08-16T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-MH-PUN-1032",
    documentId: "DOC-MH-PUN-1032",
    status: 'VALID',
    validatedAt: "2026-08-17T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-KA-TUM-1033",
    documentId: "DOC-KA-TUM-1033",
    status: 'VALID',
    validatedAt: "2026-08-18T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-AP-KRI-1034",
    documentId: "DOC-AP-KRI-1034",
    status: 'VALID',
    validatedAt: "2026-08-19T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-MH-NAG-1035",
    documentId: "DOC-MH-NAG-1035",
    status: 'VALID',
    validatedAt: "2026-08-20T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-KA-BLR-1036",
    documentId: "DOC-KA-BLR-1036",
    status: 'VALID',
    validatedAt: "2026-08-21T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-AP-GNT-1037",
    documentId: "DOC-AP-GNT-1037",
    status: 'VALID',
    validatedAt: "2026-08-22T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-MH-PUN-1038",
    documentId: "DOC-MH-PUN-1038",
    status: 'VALID',
    validatedAt: "2026-08-23T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-KA-TUM-1039",
    documentId: "DOC-KA-TUM-1039",
    status: 'VALID',
    validatedAt: "2026-08-24T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-AP-KRI-1040",
    documentId: "DOC-AP-KRI-1040",
    status: 'VALID',
    validatedAt: "2026-08-25T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-MH-NAG-1041",
    documentId: "DOC-MH-NAG-1041",
    status: 'VALID',
    validatedAt: "2026-08-26T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-KA-BLR-1042",
    documentId: "DOC-KA-BLR-1042",
    status: 'VALID',
    validatedAt: "2026-08-27T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-AP-GNT-1043",
    documentId: "DOC-AP-GNT-1043",
    status: 'VALID',
    validatedAt: "2026-08-28T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-MH-PUN-1044",
    documentId: "DOC-MH-PUN-1044",
    status: 'VALID',
    validatedAt: "2026-08-29T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-KA-TUM-1045",
    documentId: "DOC-KA-TUM-1045",
    status: 'VALID',
    validatedAt: "2026-08-30T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-AP-KRI-1046",
    documentId: "DOC-AP-KRI-1046",
    status: 'VALID',
    validatedAt: "2026-08-31T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-MH-NAG-1047",
    documentId: "DOC-MH-NAG-1047",
    status: 'VALID',
    validatedAt: "2026-09-01T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-KA-BLR-1048",
    documentId: "DOC-KA-BLR-1048",
    status: 'VALID',
    validatedAt: "2026-09-02T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-AP-GNT-1049",
    documentId: "DOC-AP-GNT-1049",
    status: 'VALID',
    validatedAt: "2026-09-03T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-MH-PUN-1050",
    documentId: "DOC-MH-PUN-1050",
    status: 'VALID',
    validatedAt: "2026-09-04T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-KA-TUM-1051",
    documentId: "DOC-KA-TUM-1051",
    status: 'VALID',
    validatedAt: "2026-09-05T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-AP-KRI-1052",
    documentId: "DOC-AP-KRI-1052",
    status: 'VALID',
    validatedAt: "2026-09-06T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-MH-NAG-1053",
    documentId: "DOC-MH-NAG-1053",
    status: 'VALID',
    validatedAt: "2026-09-07T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-KA-BLR-1054",
    documentId: "DOC-KA-BLR-1054",
    status: 'VALID',
    validatedAt: "2026-09-08T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-AP-GNT-1055",
    documentId: "DOC-AP-GNT-1055",
    status: 'VALID',
    validatedAt: "2026-09-09T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-MH-PUN-1056",
    documentId: "DOC-MH-PUN-1056",
    status: 'VALID',
    validatedAt: "2026-09-10T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-KA-TUM-1057",
    documentId: "DOC-KA-TUM-1057",
    status: 'VALID',
    validatedAt: "2026-09-11T08:13:15.964Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-AP-KRI-1058",
    documentId: "DOC-AP-KRI-1058",
    status: 'VALID',
    validatedAt: "2026-09-12T08:13:15.965Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-MH-NAG-1059",
    documentId: "DOC-MH-NAG-1059",
    status: 'VALID',
    validatedAt: "2026-09-13T08:13:15.965Z",
    issues: [

    ]
  },
  {
    recordId: "EXTRACT-DOC-KA-BLR-1060",
    documentId: "DOC-KA-BLR-1060",
    status: 'VALID',
    validatedAt: "2026-09-14T08:13:15.965Z",
    issues: [

    ]
  },
];
