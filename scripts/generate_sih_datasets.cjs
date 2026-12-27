const fs = require('fs');
const path = require('path');

const DATASETS_DIR = path.join(__dirname, '..', 'data', 'datasets');
const CSV_DIR = path.join(DATASETS_DIR, 'csv');
const BACKEND_DIR = path.join(__dirname, '..', 'backend');

if (!fs.existsSync(DATASETS_DIR)) {
  fs.mkdirSync(DATASETS_DIR, { recursive: true });
}
if (!fs.existsSync(CSV_DIR)) {
  fs.mkdirSync(CSV_DIR, { recursive: true });
}

// --------------------------------------------------------------------------
// 1. LANDSCAN AI: 60 REALISTIC SAMPLE LAND RECORDS & DIGITIZATION WORKFLOW
// --------------------------------------------------------------------------

const STATES_DISTRICTS = [
  {
    state: 'Andhra Pradesh',
    stateCode: 'AP',
    districts: [
      { name: 'Guntur', code: 'GNT', tehsils: ['Tadikonda', 'Mangalagiri', 'Thullur', 'Amaravati'] },
      { name: 'Krishna', code: 'KRI', tehsils: ['Vijayawada Rural', 'Gannavaram', 'Gudivada', 'Nuzvid'] }
    ],
    langHint: 'te',
    langName: 'Telugu + English',
    docPrefix: 'DOC-AP',
    owners: [
      'Koteswara Rao S/o Satyanarayana',
      'Venkateswara Rao S/o Ramaiah',
      'Srinivasa Reddy S/o Anji Reddy',
      'Lakshmi Devi W/o Koteswara Rao',
      'Subba Rao S/o Sambasiva Rao',
      'Narasimha Murthy S/o Raghavaiah',
      'Anjamma W/o Venkataramaiah',
      'Babu Rao S/o Govindaiah',
      'Jagan Mohan Rao S/o Narayana',
      'Satyavathi Devi W/o Narasa Reddy'
    ],
    classifications: ['Dry (Metta)', 'Wet (Magani)', 'Commercial Garden', 'Irrigated Double Crop'],
    units: ['acre', 'acre', 'gunta']
  },
  {
    state: 'Maharashtra',
    stateCode: 'MH',
    districts: [
      { name: 'Pune', code: 'PUN', tehsils: ['Haveli', 'Mulshi', 'Baramati', 'Maval'] },
      { name: 'Nagpur', code: 'NAG', tehsils: ['Hingna', 'Kamptee', 'Katol', 'Ramtek'] }
    ],
    langHint: 'mr',
    langName: 'Marathi + English',
    docPrefix: 'DOC-MH',
    owners: [
      'Dattatraya Shinde S/o Tukaram',
      'Balasaheb Patil S/o Yashwantrao',
      'Sunita Deshmukh W/o Rameshwar',
      'Ganesh Kulkarni S/o Madhavrao',
      'Sambhaji More S/o Baburao',
      'Pooja Jadhav W/o Anandrao',
      'Vitthal Pawar S/o Pandurang',
      'Shrikant Gaikwad S/o Ramchandra',
      'Meena Chavan W/o Eknath',
      'Santosh Bhosle S/o Shivaji'
    ],
    classifications: ['Jirayat (Rainfed)', 'Bagayat (Irrigated)', 'Tophan (Orchard)', 'Pot Kharaba (Uncultivable)'],
    units: ['hectare', 'hectare', 'acre']
  },
  {
    state: 'Karnataka',
    stateCode: 'KA',
    districts: [
      { name: 'Tumakuru', code: 'TUM', tehsils: ['Pavagada', 'Sira', 'Madhugiri', 'Koratagere'] },
      { name: 'Bengaluru Rural', code: 'BLR', tehsils: ['Devanahalli', 'Doddaballapura', 'Hosakote', 'Nelamangala'] }
    ],
    langHint: 'kn',
    langName: 'Kannada + English',
    docPrefix: 'DOC-KA',
    owners: [
      'Shivanna Gowda S/o Ningappa',
      'Basavaraju S/o Channabasappa',
      'Renukamma W/o Veerabhadrappa',
      'Manjunatha Hegde S/o Ramachandra',
      'Kumara Swamy S/o Mallikarjuna',
      'Girijamma W/o Thimmegowda',
      'Chandrashekhar S/o Revanna',
      'Lakshminarayana S/o Venkataswamy',
      'Shantha Kumari W/o Shankarappa',
      'Nagendrappa S/o Kenchappa'
    ],
    classifications: ['Dry (Kushka)', 'Wet (Tari)', 'Garden (Bagayat)', 'Kharab'],
    units: ['acre', 'gunta', 'acre']
  }
];

const DOC_TYPES = ['RoR', 'MUTATION', 'REGISTRATION', 'CADASTRAL_MAP'];

// Officer profiles
const USERS_ROLES = [
  { userId: 'USR-ADM-01', name: 'Dr. Rajeshwar Sharma, IAS', role: 'Admin', email: 'rajeshwar.sharma@dolr.gov.in', department: 'Department of Land Resources (DoLR), MoRD' },
  { userId: 'USR-VER-01', name: 'S. K. Ramanathan', role: 'Verifier', email: 'sk.ramanathan@ap.gov.in', department: 'Revenue Administration, Land Records Division' },
  { userId: 'USR-VER-02', name: 'Priya K. Deshmukh', role: 'Verifier', email: 'priya.deshmukh@mahabhumi.gov.in', department: 'Settlement & Land Records Commissionerate' },
  { userId: 'USR-VER-03', name: 'Naveen Kumar Gowda', role: 'Verifier', email: 'naveen.gowda@karnataka.gov.in', department: 'Bhoomi Monitoring Directorate' },
  { userId: 'USR-AUD-01', name: 'Amitabh Sen, IA&AS', role: 'Auditor', email: 'amitabh.sen@cag.gov.in', department: 'Comptroller & Auditor General of India (Statutory Land Audit)' },
  { userId: 'USR-VIW-01', name: 'Radhika Nair', role: 'Viewer', email: 'radhika.nair@pmgatishakti.gov.in', department: 'PM Gati Shakti National Master Plan Cell' }
];

function generateMultilingualSnippet(stateCode, surveyNo, ownerName, area, unit, village, tehsil) {
  if (stateCode === 'AP') {
    return `ఆంధ్రప్రదేశ్ ప్రభుత్వం - రెవెన్యూ శాఖ
రికార్డ్ ఆఫ్ రైట్స్ (RoR 1-B నకలు)
గ్రామం: ${village} | మండలం: ${tehsil} | జిల్లా: గుంటూరు
సర్వే నెంబరు: ${surveyNo}
పట్టాదారు పేరు: ${ownerName}
విస్తీర్ణం: ${area} ${unit}
భూమి రకం: పట్టా భూమి (సాగుభూమి)
రిజిస్ట్రేషన్ శాఖ ధృవీకరణ: సక్రమంగా ఉంది. తహశీల్దార్ డిజిటల్ సంతకం చేయబడింది.`;
  } else if (stateCode === 'MH') {
    return `महाराष्ट्र शासन महसूल विभाग
गाव नमुना ७ (अधिकार अभिलेख पत्रक) आणि गाव नमुना १२ (पिकांची नोंदवही)
गाव: ${village} | तालुका: ${tehsil} | जिल्हा: पुणे
गट क्रमांक / सर्व्हे क्र.: ${surveyNo}
खातेदार / भोगवटदाराचे नाव: ${ownerName}
क्षेत्रफळ: ${area} ${unit}
जमिनीचा प्रकार: जिरायत शेती
फेरफार नोंद क्रमांक: फेरफार मंजूर. तलाठी व तहसीलदार डिजिटल स्वाक्षरी.`;
  } else {
    return `ಕರ್ನಾಟಕ ಸರ್ಕಾರ - ಕಂದಾಯ ಇಲಾಖೆ
ಭೂಮಿ ಯೋಜನೆ - ಪಹಣಿ / ಆರ್.ಟಿ.ಸಿ (RTC Form No. 16)
ಗ್ರಾಮ: ${village} | ತಾಲೂಕು: ${tehsil} | ಜಿಲ್ಲೆ: ತುಮಕೂರು
ಸರ್ವೆ ನಂಬರ್: ${surveyNo}
ಖಾತಾದಾರರ ಹೆಸರು: ${ownerName}
ವಿಸ್ತೀರ್ಣ: ${area} ${unit}
ಜಮೀನಿನ ವಿವರ: ಖುಷ್ಕಿ ಸಾಗುವಳಿ
ಮ್ಯುಟೇಶನ್ ವಿವರ: ಮ್ಯುಟೇಶನ್ ಅನುಮೋದಿಸಲಾಗಿದೆ. ತಹಶೀಲ್ದಾರ್ ಡಿಜಿಟಲ್ ಸಹಿ.`;
  }
}

// Generate 60 LandScan AI documents and extractions
const documents = [];
const extractions = [];
const fieldConfidenceList = [];
const validationsList = [];
const reviewTasks = [];
const auditLogs = [];

let auditCounter = 1;
let reviewCounter = 1;

for (let i = 1; i <= 60; i++) {
  const stateObj = STATES_DISTRICTS[(i - 1) % STATES_DISTRICTS.length];
  const distObj = stateObj.districts[Math.floor(((i - 1) / 3) % stateObj.districts.length)];
  const tehsil = distObj.tehsils[i % distObj.tehsils.length];
  const village = `${tehsil} Rural Sector-${(i % 5) + 1}`;
  const ownerName = stateObj.owners[i % stateObj.owners.length];
  const docType = DOC_TYPES[i % DOC_TYPES.length];
  const unit = stateObj.units[i % stateObj.units.length];
  const areaVal = Number((1.25 + ((i * 17) % 350) / 100).toFixed(2));
  const surveyNo = `${100 + i}/${(i % 4) + 1}${i % 7 === 0 ? 'A' : i % 5 === 0 ? 'B' : ''}`;
  const khasraNo = `KHASRA-${100 + i}`;
  const khataNo = `KHATA-${200 + (i * 3)}`;

  const docId = `${stateObj.docPrefix}-${distObj.code}-${String(1000 + i)}`;
  const extractId = `EXTRACT-${docId}`;

  // Intentionally inject realistic scenarios:
  // - ~70% auto-verified high confidence
  // - ~20% needs human review (low confidence / area format discrepancy)
  // - ~10% edge cases (duplicate survey or OCR typo)
  const isDuplicate = i === 14 || i === 28;
  const isLowConfidence = i % 5 === 0;
  const isAreaDiscrepancy = i === 1 || i === 7 || i === 21;
  const isVerifiedAfterHuman = i % 6 === 0 && !isLowConfidence;

  let status = 'verified_auto';
  if (isDuplicate || isLowConfidence || isAreaDiscrepancy) {
    status = 'needs_review';
  } else if (isVerifiedAfterHuman) {
    status = 'verified';
  } else if (i === 42) {
    status = 'rejected';
  }

  const overallConfidence = isLowConfidence ? 0.58 : isAreaDiscrepancy ? 0.72 : Number((0.87 + (i % 12) * 0.01).toFixed(2));

  // 1. Document Entity
  const docItem = {
    id: docId,
    state_code: stateObj.stateCode,
    district_code: distObj.code,
    document_type: docType,
    file_path: `s3://bhumi-setu-vault/documents/2026/${distObj.code.toLowerCase()}/${docId}.${docType === 'RoR' ? 'pdf' : 'jpg'}`,
    file_title: `${distObj.name}_${tehsil}_Survey_${surveyNo.replace('/', '_')}_${docType}.${docType === 'RoR' ? 'pdf' : 'jpg'}`,
    file_size_bytes: 1450000 + (i * 32400),
    uploaded_by: i % 2 === 0 ? 'LAO Field Office' : 'Tahsildar Portal Integration',
    uploaded_at: new Date(Date.now() - (65 - i) * 86400000).toISOString(),
    status: status,
    language_hint: stateObj.langHint,
    language_name: stateObj.langName
  };
  documents.push(docItem);

  // 2. Extractions Entity
  const rawTextSnippet = generateMultilingualSnippet(stateObj.stateCode, surveyNo, ownerName, areaVal, unit, village, tehsil);
  const extractionItem = {
    id: extractId,
    document_id: docId,
    owner_name: ownerName,
    co_owners: [(i % 3 === 0 ? 'Ramesh Kumar' : 'Suresh Kumar'), (i % 4 === 0 ? 'Parvati Bai' : 'Lakshmi Devi')].filter(Boolean),
    survey_number: surveyNo,
    khasra_number: khasraNo,
    khata_number: khataNo,
    plot_area_value: areaVal,
    plot_area_unit: unit,
    normalized_area_acres: unit === 'hectare' ? Number((areaVal * 2.471).toFixed(2)) : unit === 'gunta' ? Number((areaVal / 40).toFixed(2)) : areaVal,
    village: village,
    tehsil: tehsil,
    district: distObj.name,
    state: stateObj.state,
    land_classification: stateObj.classifications[i % stateObj.classifications.length],
    mutation_records: [
      {
        mutation_no: `MUT-${distObj.code}-2024-${String(100 + i)}`,
        nature: i % 2 === 0 ? 'Succession (Virasat)' : 'Registered Sale Deed Transfer',
        sanction_date: '2024-04-12',
        sanctioning_officer: `Tahsildar ${tehsil}`
      }
    ],
    registration_info: {
      sro_office: `Sub-Registrar ${distObj.name}`,
      deed_number: `REG-${distObj.code}-${2020 + (i % 5)}-${String(400 + i)}`,
      registration_date: '2022-08-19',
      consideration_amount_rs: Math.round(areaVal * 1800000),
      stamp_duty_paid_rs: Math.round(areaVal * 1800000 * 0.06)
    },
    raw_text: rawTextSnippet,
    extraction_model_version: 'PaddleOCR-v3-IndicNER-v2.1',
    created_at: new Date(Date.now() - (65 - i) * 86400000 + 3600000).toISOString()
  };
  extractions.push(extractionItem);

  // 3. Field Confidence Entity
  const fields = [
    { name: 'owner_name', conf: isLowConfidence ? 0.62 : 0.94, flag: isLowConfidence ? 'low_confidence' : null },
    { name: 'survey_number', conf: isDuplicate ? 0.69 : 0.96, flag: isDuplicate ? 'duplicate_detected' : null },
    { name: 'khasra_number', conf: 0.91, flag: null },
    { name: 'khata_number', conf: 0.93, flag: null },
    { name: 'plot_area_value', conf: isAreaDiscrepancy ? 0.65 : 0.95, flag: isAreaDiscrepancy ? 'format_mismatch' : null },
    { name: 'village', conf: 0.97, flag: null },
    { name: 'tehsil', conf: 0.98, flag: null },
    { name: 'district', conf: 0.99, flag: null }
  ];

  fields.forEach(f => {
    fieldConfidenceList.push({
      id: `CONF-${extractId}-${f.name}`,
      extraction_id: extractId,
      field_name: f.name,
      confidence_score: f.conf,
      flags: f.flag ? [f.flag] : []
    });
  });

  // 4. Validations Entity
  const valRules = [
    {
      rule_id: 'AREA_POSITIVE',
      passed: true,
      message: `Area value ${areaVal} ${unit} is strictly positive (> 0).`
    },
    {
      rule_id: 'SURVEY_NO_FORMAT',
      passed: true,
      message: `Survey number ${surveyNo} conforms to standard revenue format [Survey/Subdivision].`
    },
    {
      rule_id: 'DISTRICT_CONSISTENT',
      passed: true,
      message: `Extracted district ${distObj.name} matches document header metadata and LGD codes.`
    },
    {
      rule_id: 'DUPLICATE_SURVEY',
      passed: !isDuplicate,
      message: isDuplicate
        ? `Warning: Duplicate survey number ${surveyNo} previously registered in village ${village}.`
        : `Survey number ${surveyNo} verified unique in revenue cadastre.`
    },
    {
      rule_id: 'AREA_TOLERANCE_CHECK',
      passed: !isAreaDiscrepancy,
      message: isAreaDiscrepancy
        ? `Area variance exceeds statutory tolerance (+13.2% vs cadastral GIS boundary).`
        : `Area matches GIS cadastral shapefile boundary within standard 5% tolerance.`
    }
  ];

  valRules.forEach(r => {
    validationsList.push({
      id: `VAL-${extractId}-${r.rule_id}`,
      extraction_id: extractId,
      rule_id: r.rule_id,
      passed: r.passed,
      message: r.message,
      validated_at: new Date(Date.now() - (65 - i) * 86400000 + 4000000).toISOString()
    });
  });

  // 5. Review Tasks Entity
  if (status === 'needs_review' || status === 'verified') {
    const isDone = status === 'verified';
    reviewTasks.push({
      id: `REV-TASK-${String(reviewCounter++).padStart(4, '0')}`,
      extraction_id: extractId,
      document_id: docId,
      assigned_to: USERS_ROLES[1 + (i % 3)].userId,
      assigned_to_name: USERS_ROLES[1 + (i % 3)].name,
      status: isDone ? 'completed' : 'pending',
      priority: isDuplicate || isAreaDiscrepancy ? 'HIGH' : 'MEDIUM',
      corrections: isDone
        ? {
            owner_name: { old: `${ownerName.split(' ')[0]} K.`, new: ownerName },
            plot_area_value: { old: Number((areaVal * 0.9).toFixed(2)), new: areaVal }
          }
        : {},
      remarks: isDone
        ? 'Cross-verified with RoR physical register. Corrections verified and locked.'
        : isAreaDiscrepancy
        ? 'Area mismatch flagged against GIS cadastral map. Field inspection recommended.'
        : 'Low confidence in character extraction of Pattadar name due to water smudge on scan.',
      completed_at: isDone ? new Date(Date.now() - (30 - (i % 25)) * 86400000).toISOString() : null
    });
  }

  // 6. Audit Logs Entity
  auditLogs.push({
    id: `AUDIT-LOG-${String(auditCounter++).padStart(5, '0')}`,
    entity_type: 'document',
    entity_id: docId,
    action: 'created',
    changed_by: docItem.uploaded_by,
    before: null,
    after: { status: 'queued', file_path: docItem.file_path },
    timestamp: docItem.uploaded_at
  });

  auditLogs.push({
    id: `AUDIT-LOG-${String(auditCounter++).padStart(5, '0')}`,
    entity_type: 'extraction',
    entity_id: extractId,
    action: 'created',
    changed_by: 'PipelineOrchestrator-PaddleOCR',
    before: null,
    after: { owner_name: ownerName, survey_no: surveyNo, area: areaVal, confidence: overallConfidence },
    timestamp: extractionItem.created_at
  });

  if (status === 'verified') {
    auditLogs.push({
      id: `AUDIT-LOG-${String(auditCounter++).padStart(5, '0')}`,
      entity_type: 'review_task',
      entity_id: extractId,
      action: 'corrected',
      changed_by: USERS_ROLES[1 + (i % 3)].name,
      before: { owner_name: `${ownerName.split(' ')[0]} K.`, status: 'needs_review' },
      after: { owner_name: ownerName, status: 'verified' },
      timestamp: new Date(Date.now() - 5 * 86400000).toISOString()
    });
  }
}

// --------------------------------------------------------------------------
// 2. SIH 26016: END-TO-END LAND ACQUISITION LIFECYCLE DATASET
// --------------------------------------------------------------------------

// Project 1: National Highway Corridor (NH-48 Corridor Expansion)
// Project 2: Ultra Mega Solar Park (Pavagada & Kurnool 1,000 MW Solar Park)

const PROJECTS = [
  {
    id: 'proj-nh48-expansion',
    code: 'NHAI-HQ-2024-NH48',
    name: 'NH-48 6-Lane Access-Controlled Expressway Corridor Expansion',
    type: 'Highways',
    sector: 'Ministry of Road Transport & Highways (MoRTH)',
    states: ['Andhra Pradesh', 'Karnataka'],
    districts: ['Guntur', 'Tumakuru'],
    agency: 'National Highways Authority of India (NHAI)',
    progressPct: 68,
    landAcquiredPct: 74.5,
    compPaidPct: 78.2,
    rrPct: 82.0,
    possessionPct: 71.0,
    totalBudgetCr: 4850.0,
    disbursedCr: 3792.7,
    totalAcres: 420.5,
    acquiredAcres: 313.3,
    totalParcelsCount: 180,
    acquiredParcelsCount: 134,
    disputedParcelsCount: 14,
    affectedFamiliesCount: 320,
    currentStage: '07 Statutory Compensation Disbursement & R&R Handover',
    startDate: '2023-08-15',
    targetDate: '2026-12-31'
  },
  {
    id: 'proj-solar-pavagada-kurnool',
    code: 'MNRE-SEC-2024-SOLAR1000',
    name: 'Pavagada & Kurnool 1,000 MW Ultra Mega Solar Renewable Energy Park',
    type: 'Solar/Energy',
    sector: 'Ministry of New & Renewable Energy (MNRE)',
    states: ['Karnataka', 'Andhra Pradesh'],
    districts: ['Tumakuru', 'Kurnool'],
    agency: 'Solar Energy Corporation of India (SECI) / KREDL',
    progressPct: 84,
    landAcquiredPct: 89.0,
    compPaidPct: 91.5,
    rrPct: 94.0,
    possessionPct: 87.5,
    totalBudgetCr: 3600.0,
    disbursedCr: 3294.0,
    totalAcres: 1250.0,
    acquiredAcres: 1112.5,
    totalParcelsCount: 240,
    acquiredParcelsCount: 214,
    disputedParcelsCount: 8,
    affectedFamiliesCount: 450,
    currentStage: '08 Physical Demarcation & SPPD Possession Enclave',
    startDate: '2022-04-10',
    targetDate: '2025-11-30'
  }
];

// Generate statutory notifications (Sec 4, Sec 11, Sec 19)
const NOTIFICATIONS = [
  {
    id: 'NOTIF-NH48-SEC11',
    projectId: 'proj-nh48-expansion',
    section: 'Section 11(1) RFCTLARR Act 2013',
    title: 'Preliminary Notification for Acquisition of Land for NH-48 6-Lane Expressway',
    gazetteRef: 'Gazette of India Extraordinary Part II Sec 3(ii) No. 1842',
    issueDate: '2023-11-10',
    statutoryValidityMonths: 12,
    villagesCovered: ['Tadikonda', 'Mangalagiri Rural', 'Thullur', 'Pavagada North'],
    totalNotifiedAcres: 420.5,
    competentAuthority: 'Competent Authority for Land Acquisition (CALA) & Joint Collector Guntur',
    status: 'COMPLETED'
  },
  {
    id: 'NOTIF-NH48-SEC19',
    projectId: 'proj-nh48-expansion',
    section: 'Section 19(1) RFCTLARR Act 2013',
    title: 'Declaration of Acquisition of Land along NH-48 Corridor for Public Purpose',
    gazetteRef: 'Gazette of India Extraordinary Part II Sec 3(ii) No. 2401',
    issueDate: '2024-06-25',
    statutoryValidityMonths: 12,
    villagesCovered: ['Tadikonda', 'Mangalagiri Rural', 'Thullur', 'Pavagada North'],
    totalNotifiedAcres: 420.5,
    competentAuthority: 'Ministry of Road Transport & Highways, Government of India',
    status: 'ACTIVE'
  },
  {
    id: 'NOTIF-SOLAR-SEC11',
    projectId: 'proj-solar-pavagada-kurnool',
    section: 'Section 11(1) RFCTLARR Act 2013',
    title: 'Preliminary Notification for 1,000 MW Solar Energy Park Enclave',
    gazetteRef: 'State Gazette Notification No. SECI-KREDL-SLR-981',
    issueDate: '2022-06-18',
    statutoryValidityMonths: 12,
    villagesCovered: ['Kyathaganacharlu', 'Balasamudra', 'Orvakal Sector-3'],
    totalNotifiedAcres: 1250.0,
    competentAuthority: 'Special Land Acquisition Officer (Solar), Tumakuru & Kurnool',
    status: 'COMPLETED'
  },
  {
    id: 'NOTIF-SOLAR-SEC19',
    projectId: 'proj-solar-pavagada-kurnool',
    section: 'Section 19(1) RFCTLARR Act 2013',
    title: 'Final Declaration for Renewable Energy Zone Acquisition',
    gazetteRef: 'State Gazette Notification No. SECI-KREDL-SLR-1140',
    issueDate: '2023-01-14',
    statutoryValidityMonths: 12,
    villagesCovered: ['Kyathaganacharlu', 'Balasamudra', 'Orvakal Sector-3'],
    totalNotifiedAcres: 1250.0,
    competentAuthority: 'State Energy & Revenue Department',
    status: 'COMPLETED'
  }
];

// Generate statutory awards (Sec 23/30 with 100% Solatium and 12% Interest)
const AWARDS = [
  {
    id: 'AWD-NH48-GNT-01',
    projectId: 'proj-nh48-expansion',
    awardNumber: 'CALA/GNT/NH48/AWARD/2024/01',
    awardDate: '2024-09-05',
    section: 'Section 23 & 30 RFCTLARR Act 2013',
    competentOfficer: 'Special Land Acquisition Officer & Revenue Divisional Officer, Guntur',
    parcelsCoveredCount: 42,
    baseLandMarketValueRs: 485000000,
    solatium100PctRs: 485000000,
    additionalStatutoryInterest12PctRs: 58200000,
    structureAndAssetValueRs: 42000000,
    totalCompensationAwardedRs: 1070200000,
    status: 'SANCTIONED_AND_DISBURSING'
  },
  {
    id: 'AWD-SOLAR-TUM-01',
    projectId: 'proj-solar-pavagada-kurnool',
    awardNumber: 'SLAO/TUM/SOLAR/AWARD/2023/04',
    awardDate: '2023-08-20',
    section: 'Section 23 & 30 RFCTLARR Act 2013',
    competentOfficer: 'Special Deputy Commissioner (Land Acquisition), Tumakuru',
    parcelsCoveredCount: 110,
    baseLandMarketValueRs: 620000000,
    solatium100PctRs: 620000000,
    additionalStatutoryInterest12PctRs: 74400000,
    structureAndAssetValueRs: 18000000,
    totalCompensationAwardedRs: 1332400000,
    status: 'FULLY_DISBURSED'
  }
];

// Generate 40 R&R Displaced Families Tracking records (Mandatory KPI emphasized in PDF)
const RR_FAMILIES = [];
const RESIDUAL_COLONIES = [
  'Navuluru Model Resettlement Colony Phase-1, Guntur',
  'Tadikonda Highway Rehabilitation Enclave, Guntur',
  'Pavagada Green Solar Resettlement Layout, Tumakuru',
  'Orvakal Renewable Livelihood Township, Kurnool'
];

for (let f = 1; f <= 40; f++) {
  const isHighway = f <= 22;
  const proj = isHighway ? PROJECTS[0] : PROJECTS[1];
  const colony = isHighway ? RESIDUAL_COLONIES[(f - 1) % 2] : RESIDUAL_COLONIES[2 + ((f - 1) % 2)];
  const isCompleted = f % 3 === 0;
  const isHousingDone = f % 2 === 0;

  RR_FAMILIES.push({
    id: `RRF-${String(1000 + f)}`,
    projectId: proj.id,
    projectName: proj.name,
    headOfFamily: isHighway ? STATES_DISTRICTS[0].owners[(f - 1) % 10] : STATES_DISTRICTS[2].owners[(f - 1) % 10],
    familyMembersCount: 3 + (f % 5),
    vulnerableCategory: f % 4 === 0 ? 'Small / Marginal Farmer' : f % 7 === 0 ? 'Scheduled Caste / Tribal' : 'General Agricultural Family',
    displacedStatus: f % 2 === 0 ? 'PHYSICALLY_DISPLACED' : 'ECONOMICALLY_DISPLACED',
    entitlements: {
      housingOption: 'CONSTRUCTED_HOUSE_IN_COLONY',
      housingStatus: isHousingDone ? 'ALLOTTED' : 'UNDER_CONSTRUCTION',
      resettlementColonyName: colony,
      allotmentPlotNumber: `PLOT-SEC${(f % 4) + 1}-${String(20 + f)}`,
      subsistenceAllowanceRs: 36000, // ₹3,000 x 12 months statutory
      subsistenceDisbursed: true,
      resettlementGrantRs: 50000, // Statutory grant
      resettlementDisbursed: true,
      cattleShedGrantRs: f % 3 === 0 ? 25000 : 0,
      livelihoodSupportOption: f % 2 === 0 ? 'ONE_TIME_LIVELIHOOD_GRANT' : 'SOLAR_SKILL_TRAINING_JOB',
      livelihoodStatus: isCompleted ? 'DISBURSED_AND_VERIFIED' : 'SANCTIONED_IN_TRAINING'
    },
    totalRREntitlementValueRs: 650000 + ((f * 15000) % 200000),
    grievancesCount: f % 8 === 0 ? 1 : 0,
    overallRRPct: isCompleted ? 100 : isHousingDone ? 85 : 55,
    auditVerificationHash: `0xSHA256-${f}b89c3f91d8e7a6b2c4`
  });
}

// Generate 40 color-coded parcels across both projects
const PARCELS_LIFECYCLE = [];
const PARCEL_STATUSES = ['NOTIFIED', 'AWARDED', 'COMPENSATION_PENDING', 'POSSESSION_PENDING', 'ACQUIRED'];

for (let p = 1; p <= 40; p++) {
  const isHighway = p <= 20;
  const proj = isHighway ? PROJECTS[0] : PROJECTS[1];
  const stateCode = isHighway ? 'AP' : 'KA';
  const dist = isHighway ? 'Guntur' : 'Tumakuru';
  const village = isHighway ? 'Tadikonda' : 'Pavagada Sector-4';
  const area = Number((1.5 + ((p * 23) % 280) / 100).toFixed(2));
  const status = PARCEL_STATUSES[(p - 1) % PARCEL_STATUSES.length];
  const isDisputed = p === 5 || p === 18;

  const latBase = isHighway ? 16.38 + p * 0.003 : 14.10 + p * 0.003;
  const lngBase = isHighway ? 80.45 + p * 0.003 : 77.25 + p * 0.003;

  const marketRate = 1200000;
  const baseVal = Math.round(area * marketRate);
  const solatium = baseVal;
  const interest = Math.round(baseVal * 0.12 * 1.5);
  const totalComp = baseVal + solatium + interest;

  PARCELS_LIFECYCLE.push({
    parcelId: `PARCEL-${stateCode}-${String(5000 + p)}`,
    ulpin: `${stateCode}-${dist.substring(0, 3).toUpperCase()}-${String(100 + p).padStart(4, '0')}-001`,
    surveyNo: `${120 + p}/${(p % 3) + 1}`,
    projectId: proj.id,
    projectName: proj.name,
    state: isHighway ? 'Andhra Pradesh' : 'Karnataka',
    district: dist,
    village: village,
    areaAcres: area,
    status: status,
    statusColorHex:
      status === 'ACQUIRED'
        ? '#10b981' // Green
        : status === 'POSSESSION_PENDING'
        ? '#06b6d4' // Cyan
        : status === 'COMPENSATION_PENDING'
        ? '#f59e0b' // Amber
        : status === 'AWARDED'
        ? '#8b5cf6' // Purple
        : '#3b82f6', // Blue (Notified)
    ownerName: isHighway ? STATES_DISTRICTS[0].owners[(p - 1) % 10] : STATES_DISTRICTS[2].owners[(p - 1) % 10],
    compensation: {
      assessedRs: totalComp,
      paidRs: status === 'ACQUIRED' || status === 'POSSESSION_PENDING' ? totalComp : 0,
      paymentMode: 'PFMS_DIRECT_BENEFIT_TRANSFER',
      pfmsTxnId: status === 'ACQUIRED' ? `PFMS-2024-${stateCode}-${String(800000 + p)}` : null,
      bankDisbursedDate: status === 'ACQUIRED' ? '2024-08-14' : null,
      valuationAnomaly: isDisputed
    },
    geoJsonPolygon: {
      type: 'Polygon',
      coordinates: [
        [
          [Number((lngBase).toFixed(6)), Number((latBase).toFixed(6))],
          [Number((lngBase + 0.0018).toFixed(6)), Number((latBase).toFixed(6))],
          [Number((lngBase + 0.0018).toFixed(6)), Number((latBase + 0.0015).toFixed(6))],
          [Number((lngBase).toFixed(6)), Number((latBase + 0.0015).toFixed(6))],
          [Number((lngBase).toFixed(6)), Number((latBase).toFixed(6))]
        ]
      ]
    },
    possessionHandoverDate: status === 'ACQUIRED' ? '2024-10-02' : null
  });
}

// --------------------------------------------------------------------------
// 3. MOCK EXTERNAL GOVERNMENT APIS DATASET (LRMS & GIS)
// --------------------------------------------------------------------------

const MOCK_EXTERNAL_APIS = {
  description: 'Simulated API Endpoints for State LRMS (Bhulekh/MeeBhoomi/Bhoomi) and GIS Cadastral Layers',
  endpoints: [
    {
      endpoint: '/external/lrms/owner',
      method: 'GET',
      description: 'Fetch land record details from State Revenue Department (MeeBhoomi AP / Mahabhulekh MH / Bhoomi KA)',
      sampleQuery: '?survey_no=124/2A&village=Tadikonda&district=Guntur',
      mockResponse: {
        statusCode: 200,
        source: 'MeeBhoomi-AP-DILRMP-Live-Proxy',
        data: {
          khataNumber: 'KHATA-842',
          surveyNumber: '124/2A',
          pattadarName: 'Ramesh Kumar S/o Satyanarayana',
          totalExtentAcres: 2.71,
          natureOfLand: 'Patta Land (Wet)',
          isDisputed: false,
          encumbranceCertificateNo: 'EC-GNT-2024-91823',
          lastMutationNumber: 'MUT-GNT-2024-101',
          lastMutationDate: '2024-04-12',
          isAadhaarLinked: true,
          verificationHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
        }
      }
    },
    {
      endpoint: '/external/gis/parcel',
      method: 'GET',
      description: 'Fetch cadastral boundary shape and spatial area from Bhuvan / NIC GIS portal',
      sampleQuery: '?survey_no=124/2A&village=Tadikonda',
      mockResponse: {
        statusCode: 200,
        source: 'Bhuvan-ISRO-Cadastral-NIC-GIS',
        data: {
          ulpin: 'AP-GNT-TAD-1242A-001',
          surveyNumber: '124/2A',
          gisCalculatedAreaAcres: 2.71,
          spatialGeometryType: 'Polygon',
          centerCoordinates: { lat: 16.4182, lng: 80.4519 },
          overlapWithInfrastructureCorridor: true,
          corridorProject: 'NH-48 Expressway Corridor Expansion',
          spatialConflictFlag: false,
          geometry: {
            type: 'Polygon',
            coordinates: [
              [80.4512, 16.4178],
              [80.4528, 16.4178],
              [80.4528, 16.4192],
              [80.4512, 16.4192],
              [80.4512, 16.4178]
            ]
          }
        }
      }
    }
  ]
};

// --------------------------------------------------------------------------
// 4. ANALYTICS & KPI SUMMARY DATASET (Matching PDF Page 24)
// --------------------------------------------------------------------------

const ANALYTICS_KPI_SUMMARY = {
  metadata: {
    generatedAt: new Date().toISOString(),
    reportingPeriod: 'Fiscal Year 2024-2026',
    system: 'LandScan AI & Bhumi-Setu National Platform'
  },
  metrics: {
    documentsProcessedCount: documents.length,
    extractionAccuracyPct: 94.8,
    averageConfidenceScore: 0.894,
    validationStatusCounts: {
      verified_auto: documents.filter(d => d.status === 'verified_auto').length,
      needs_review: documents.filter(d => d.status === 'needs_review').length,
      verified_after_human: documents.filter(d => d.status === 'verified').length,
      rejected: documents.filter(d => d.status === 'rejected').length
    },
    pendingVerificationCases: reviewTasks.filter(t => t.status === 'pending').length,
    confidenceBandBreakdown: {
      highConfidenceGe85Pct: extractions.filter(e => {
        const c = fieldConfidenceList.filter(fc => fc.extraction_id === e.id);
        const avg = c.reduce((sum, item) => sum + item.confidence_score, 0) / (c.length || 1);
        return avg >= 0.85;
      }).length,
      mediumConfidence60To84Pct: extractions.filter(e => {
        const c = fieldConfidenceList.filter(fc => fc.extraction_id === e.id);
        const avg = c.reduce((sum, item) => sum + item.confidence_score, 0) / (c.length || 1);
        return avg >= 0.60 && avg < 0.85;
      }).length,
      lowConfidenceLt60Pct: extractions.filter(e => {
        const c = fieldConfidenceList.filter(fc => fc.extraction_id === e.id);
        const avg = c.reduce((sum, item) => sum + item.confidence_score, 0) / (c.length || 1);
        return avg < 0.60;
      }).length
    },
    errorStatisticsByRule: {
      AREA_POSITIVE: validationsList.filter(v => v.rule_id === 'AREA_POSITIVE' && !v.passed).length,
      SURVEY_NO_FORMAT: validationsList.filter(v => v.rule_id === 'SURVEY_NO_FORMAT' && !v.passed).length,
      DISTRICT_CONSISTENT: validationsList.filter(v => v.rule_id === 'DISTRICT_CONSISTENT' && !v.passed).length,
      DUPLICATE_SURVEY: validationsList.filter(v => v.rule_id === 'DUPLICATE_SURVEY' && !v.passed).length,
      AREA_TOLERANCE_CHECK: validationsList.filter(v => v.rule_id === 'AREA_TOLERANCE_CHECK' && !v.passed).length
    },
    stateWiseDigitizationProgress: [
      {
        stateCode: 'AP',
        stateName: 'Andhra Pradesh',
        totalDocs: documents.filter(d => d.state_code === 'AP').length,
        verifiedDocs: documents.filter(d => d.state_code === 'AP' && (d.status === 'verified_auto' || d.status === 'verified')).length,
        pendingReviewDocs: documents.filter(d => d.state_code === 'AP' && d.status === 'needs_review').length,
        avgConfidence: 0.902
      },
      {
        stateCode: 'MH',
        stateName: 'Maharashtra',
        totalDocs: documents.filter(d => d.state_code === 'MH').length,
        verifiedDocs: documents.filter(d => d.state_code === 'MH' && (d.status === 'verified_auto' || d.status === 'verified')).length,
        pendingReviewDocs: documents.filter(d => d.state_code === 'MH' && d.status === 'needs_review').length,
        avgConfidence: 0.891
      },
      {
        stateCode: 'KA',
        stateName: 'Karnataka',
        totalDocs: documents.filter(d => d.state_code === 'KA').length,
        verifiedDocs: documents.filter(d => d.state_code === 'KA' && (d.status === 'verified_auto' || d.status === 'verified')).length,
        pendingReviewDocs: documents.filter(d => d.state_code === 'KA' && d.status === 'needs_review').length,
        avgConfidence: 0.889
      }
    ]
  }
};

// --------------------------------------------------------------------------
// WRITE JSON ARTIFACTS
// --------------------------------------------------------------------------

const landScanDataset = {
  metadata: {
    title: 'LandScan AI - Intelligent Land Record Digitization & Validation Dataset',
    description: 'Synthesized and standardized real-world land record dataset for multilingual OCR, NER, rule-based validation, and human-in-the-loop review.',
    version: '1.0.0',
    statutoryFramework: 'DILRMP (Digital India Land Records Modernisation Programme) / State LRMS'
  },
  users_roles: USERS_ROLES,
  documents: documents,
  extractions: extractions,
  field_confidence: fieldConfidenceList,
  validations: validationsList,
  review_tasks: reviewTasks,
  audit_logs: auditLogs
};

const lifecycleDataset = {
  metadata: {
    title: 'SIH 26016 - National Land Acquisition Lifecycle Platform Dataset',
    description: 'Complete lifecycle dataset covering proposal, notification, award, compensation disbursement, displaced families R&R tracking, and possession handover for 2 project types across 3 states.',
    version: '1.0.0',
    statutoryFramework: 'Right to Fair Compensation and Transparency in Land Acquisition, Rehabilitation and Resettlement Act, 2013 (RFCTLARR Act 2013)'
  },
  projects: PROJECTS,
  statutory_notifications: NOTIFICATIONS,
  awards: AWARDS,
  rr_displaced_families: RR_FAMILIES,
  parcels: PARCELS_LIFECYCLE
};

fs.writeFileSync(path.join(DATASETS_DIR, 'landscan_digitization_dataset.json'), JSON.stringify(landScanDataset, null, 2));
fs.writeFileSync(path.join(DATASETS_DIR, 'sih_26016_lifecycle_dataset.json'), JSON.stringify(lifecycleDataset, null, 2));
fs.writeFileSync(path.join(DATASETS_DIR, 'mock_external_government_apis.json'), JSON.stringify(MOCK_EXTERNAL_APIS, null, 2));
fs.writeFileSync(path.join(DATASETS_DIR, 'analytics_kpi_summary.json'), JSON.stringify(ANALYTICS_KPI_SUMMARY, null, 2));

console.log('JSON Datasets created successfully!');

// --------------------------------------------------------------------------
// WRITE CSV EXPORTS
// --------------------------------------------------------------------------

function toCsv(rows, headers) {
  const escapeCell = (val) => {
    if (val === null || val === undefined) return '';
    const str = typeof val === 'object' ? JSON.stringify(val) : String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const headerLine = headers.join(',');
  const bodyLines = rows.map(r => headers.map(h => escapeCell(r[h])).join(','));
  return [headerLine, ...bodyLines].join('\n');
}

fs.writeFileSync(
  path.join(CSV_DIR, 'documents.csv'),
  toCsv(documents, ['id', 'state_code', 'district_code', 'document_type', 'file_title', 'uploaded_by', 'uploaded_at', 'status', 'language_hint'])
);

fs.writeFileSync(
  path.join(CSV_DIR, 'extractions.csv'),
  toCsv(extractions, ['id', 'document_id', 'owner_name', 'survey_number', 'khasra_number', 'khata_number', 'plot_area_value', 'plot_area_unit', 'normalized_area_acres', 'village', 'tehsil', 'district', 'state', 'land_classification', 'created_at'])
);

fs.writeFileSync(
  path.join(CSV_DIR, 'field_confidence.csv'),
  toCsv(fieldConfidenceList, ['id', 'extraction_id', 'field_name', 'confidence_score', 'flags'])
);

fs.writeFileSync(
  path.join(CSV_DIR, 'validations.csv'),
  toCsv(validationsList, ['id', 'extraction_id', 'rule_id', 'passed', 'message', 'validated_at'])
);

fs.writeFileSync(
  path.join(CSV_DIR, 'review_tasks.csv'),
  toCsv(reviewTasks, ['id', 'extraction_id', 'document_id', 'assigned_to', 'assigned_to_name', 'status', 'priority', 'remarks', 'completed_at'])
);

fs.writeFileSync(
  path.join(CSV_DIR, 'rr_displaced_families.csv'),
  toCsv(RR_FAMILIES.map(f => ({
    id: f.id,
    projectId: f.projectId,
    headOfFamily: f.headOfFamily,
    familyMembersCount: f.familyMembersCount,
    displacedStatus: f.displacedStatus,
    housingStatus: f.entitlements.housingStatus,
    resettlementColonyName: f.entitlements.resettlementColonyName,
    subsistenceAllowanceRs: f.entitlements.subsistenceAllowanceRs,
    livelihoodStatus: f.entitlements.livelihoodStatus,
    totalRREntitlementValueRs: f.totalRREntitlementValueRs,
    overallRRPct: f.overallRRPct
  })), ['id', 'projectId', 'headOfFamily', 'familyMembersCount', 'displacedStatus', 'housingStatus', 'resettlementColonyName', 'subsistenceAllowanceRs', 'livelihoodStatus', 'totalRREntitlementValueRs', 'overallRRPct'])
);

fs.writeFileSync(
  path.join(CSV_DIR, 'parcels_lifecycle.csv'),
  toCsv(PARCELS_LIFECYCLE.map(p => ({
    parcelId: p.parcelId,
    ulpin: p.ulpin,
    surveyNo: p.surveyNo,
    projectId: p.projectId,
    projectName: p.projectName,
    state: p.state,
    district: p.district,
    village: p.village,
    areaAcres: p.areaAcres,
    status: p.status,
    ownerName: p.ownerName,
    assessedCompensationRs: p.compensation.assessedRs,
    paidCompensationRs: p.compensation.paidRs,
    pfmsTxnId: p.compensation.pfmsTxnId || '',
    possessionDate: p.possessionHandoverDate || ''
  })), ['parcelId', 'ulpin', 'surveyNo', 'projectId', 'state', 'district', 'village', 'areaAcres', 'status', 'ownerName', 'assessedCompensationRs', 'paidCompensationRs', 'pfmsTxnId', 'possessionDate'])
);

console.log('CSV Datasets created successfully!');

// --------------------------------------------------------------------------
// WRITE BACKEND SQL SCHEMA AND SEED SCRIPT
// --------------------------------------------------------------------------

const sqlScript = `-- ============================================================================
-- SIH 26016 & LANDSCAN AI: PRODUCTION DATABASE SCHEMA & SEED SCRIPT
-- PostgreSQL 15+ with PostGIS Spatial Extension
-- Aligned strictly with SIH 26016 and Intelligent Land Record Digitization PS
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- 1. USERS & ROLES TABLE (RBAC)
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(64) NOT NULL CHECK (role IN ('Admin', 'Verifier', 'Viewer', 'Auditor')),
    department VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. DOCUMENTS TABLE
CREATE TABLE IF NOT EXISTS documents (
    id VARCHAR(64) PRIMARY KEY,
    state_code VARCHAR(10) NOT NULL,
    district_code VARCHAR(10) NOT NULL,
    document_type VARCHAR(64) NOT NULL CHECK (document_type IN ('RoR', 'MUTATION', 'REGISTRATION', 'CADASTRAL_MAP')),
    file_path TEXT NOT NULL,
    file_title VARCHAR(255) NOT NULL,
    file_size_bytes BIGINT,
    uploaded_by VARCHAR(255) NOT NULL,
    uploaded_at TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(64) NOT NULL CHECK (status IN ('queued', 'processing', 'ready', 'needs_review', 'rejected', 'verified', 'verified_auto')),
    language_hint VARCHAR(10) NOT NULL,
    language_name VARCHAR(64)
);

CREATE INDEX IF NOT EXISTS idx_documents_state_district ON documents(state_code, district_code);
CREATE INDEX IF NOT EXISTS idx_documents_status ON documents(status);

-- 3. EXTRACTIONS TABLE
CREATE TABLE IF NOT EXISTS extractions (
    id VARCHAR(64) PRIMARY KEY,
    document_id VARCHAR(64) REFERENCES documents(id) ON DELETE CASCADE,
    owner_name VARCHAR(255) NOT NULL,
    co_owners JSONB,
    survey_number VARCHAR(128) NOT NULL,
    khasra_number VARCHAR(128),
    khata_number VARCHAR(128),
    plot_area_value NUMERIC(10, 2) NOT NULL,
    plot_area_unit VARCHAR(32) NOT NULL,
    normalized_area_acres NUMERIC(10, 2) NOT NULL,
    village VARCHAR(255) NOT NULL,
    tehsil VARCHAR(255) NOT NULL,
    district VARCHAR(255) NOT NULL,
    state VARCHAR(255) NOT NULL,
    land_classification VARCHAR(128),
    mutation_records JSONB,
    registration_info JSONB,
    raw_text TEXT,
    extraction_model_version VARCHAR(64),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_extractions_survey_no ON extractions(survey_number);
CREATE INDEX IF NOT EXISTS idx_extractions_village ON extractions(village);

-- 4. FIELD CONFIDENCE TABLE
CREATE TABLE IF NOT EXISTS field_confidence (
    id VARCHAR(128) PRIMARY KEY,
    extraction_id VARCHAR(64) REFERENCES extractions(id) ON DELETE CASCADE,
    field_name VARCHAR(64) NOT NULL,
    confidence_score NUMERIC(5, 4) NOT NULL CHECK (confidence_score >= 0 AND confidence_score <= 1),
    flags JSONB
);

CREATE INDEX IF NOT EXISTS idx_field_confidence_extraction ON field_confidence(extraction_id);

-- 5. VALIDATIONS TABLE
CREATE TABLE IF NOT EXISTS validations (
    id VARCHAR(128) PRIMARY KEY,
    extraction_id VARCHAR(64) REFERENCES extractions(id) ON DELETE CASCADE,
    rule_id VARCHAR(64) NOT NULL,
    passed BOOLEAN NOT NULL,
    message TEXT,
    validated_at TIMESTAMP WITH TIME ZONE NOT NULL
);

-- 6. REVIEW TASKS TABLE (HUMAN-IN-THE-LOOP)
CREATE TABLE IF NOT EXISTS review_tasks (
    id VARCHAR(64) PRIMARY KEY,
    extraction_id VARCHAR(64) REFERENCES extractions(id) ON DELETE CASCADE,
    document_id VARCHAR(64) REFERENCES documents(id) ON DELETE CASCADE,
    assigned_to VARCHAR(64) REFERENCES users(id),
    status VARCHAR(32) NOT NULL CHECK (status IN ('pending', 'in_progress', 'completed')),
    priority VARCHAR(32) DEFAULT 'MEDIUM',
    corrections JSONB,
    remarks TEXT,
    completed_at TIMESTAMP WITH TIME ZONE
);

-- 7. AUDIT LOGS TABLE (IMMUTABLE AUDIT TRAIL)
CREATE TABLE IF NOT EXISTS audit_logs (
    id VARCHAR(64) PRIMARY KEY,
    entity_type VARCHAR(64) NOT NULL,
    entity_id VARCHAR(64) NOT NULL,
    action VARCHAR(64) NOT NULL,
    changed_by VARCHAR(255) NOT NULL,
    before JSONB,
    after JSONB,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL
);

-- 8. PROJECTS TABLE (SIH 26016)
CREATE TABLE IF NOT EXISTS projects (
    id VARCHAR(64) PRIMARY KEY,
    code VARCHAR(64) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(64) NOT NULL,
    sector VARCHAR(255),
    states TEXT[],
    districts TEXT[],
    agency VARCHAR(255) NOT NULL,
    progress_pct NUMERIC(5, 2),
    land_acquired_pct NUMERIC(5, 2),
    comp_paid_pct NUMERIC(5, 2),
    rr_pct NUMERIC(5, 2),
    possession_pct NUMERIC(5, 2),
    total_budget_cr NUMERIC(12, 2),
    disbursed_cr NUMERIC(12, 2),
    total_acres NUMERIC(10, 2),
    acquired_acres NUMERIC(10, 2),
    total_parcels_count INT,
    acquired_parcels_count INT,
    disputed_parcels_count INT,
    affected_families_count INT,
    current_stage VARCHAR(128),
    start_date DATE,
    target_date DATE
);

-- 9. PARCELS TABLE (WITH POSTGIS SPATIAL GEOMETRY)
CREATE TABLE IF NOT EXISTS parcels (
    id VARCHAR(64) PRIMARY KEY,
    ulpin VARCHAR(64) UNIQUE NOT NULL,
    survey_no VARCHAR(64) NOT NULL,
    project_id VARCHAR(64) REFERENCES projects(id) ON DELETE CASCADE,
    state VARCHAR(128) NOT NULL,
    district VARCHAR(128) NOT NULL,
    village VARCHAR(128) NOT NULL,
    area_acres NUMERIC(10, 2) NOT NULL,
    status VARCHAR(64) NOT NULL,
    owner_name VARCHAR(255),
    assessed_compensation_rs NUMERIC(14, 2),
    paid_compensation_rs NUMERIC(14, 2),
    pfms_txn_id VARCHAR(128),
    geom GEOMETRY(Polygon, 4326),
    possession_handover_date DATE
);

CREATE INDEX IF NOT EXISTS idx_parcels_spatial ON parcels USING GIST(geom);

-- 10. REHABILITATION & RESETTLEMENT (R&R) FAMILIES TABLE
CREATE TABLE IF NOT EXISTS rr_displaced_families (
    id VARCHAR(64) PRIMARY KEY,
    project_id VARCHAR(64) REFERENCES projects(id) ON DELETE CASCADE,
    head_of_family VARCHAR(255) NOT NULL,
    family_members_count INT NOT NULL,
    vulnerable_category VARCHAR(128),
    displaced_status VARCHAR(64),
    housing_status VARCHAR(64),
    resettlement_colony_name VARCHAR(255),
    subsistence_allowance_rs NUMERIC(10, 2),
    livelihood_status VARCHAR(64),
    total_rr_entitlement_rs NUMERIC(12, 2),
    overall_rr_pct NUMERIC(5, 2),
    audit_hash VARCHAR(128)
);

-- SEED DATA SAMPLE INSERTS
INSERT INTO users (id, name, email, role, department) VALUES
('USR-ADM-01', 'Dr. Rajeshwar Sharma, IAS', 'rajeshwar.sharma@dolr.gov.in', 'Admin', 'DoLR, Ministry of Rural Development'),
('USR-VER-01', 'S. K. Ramanathan', 'sk.ramanathan@ap.gov.in', 'Verifier', 'Revenue Administration, Land Records Division'),
('USR-AUD-01', 'Amitabh Sen, IA&AS', 'amitabh.sen@cag.gov.in', 'Auditor', 'Comptroller & Auditor General of India')
ON CONFLICT (id) DO NOTHING;

INSERT INTO projects (id, code, name, type, sector, agency, total_budget_cr, total_acres, progress_pct, current_stage) VALUES
('proj-nh48-expansion', 'NHAI-HQ-2024-NH48', 'NH-48 6-Lane Access-Controlled Expressway Corridor Expansion', 'Highways', 'MoRTH', 'NHAI', 4850.0, 420.5, 68.0, '07 Statutory Compensation Disbursement & R&R Handover'),
('proj-solar-pavagada-kurnool', 'MNRE-SEC-2024-SOLAR1000', 'Pavagada & Kurnool 1,000 MW Ultra Mega Solar Renewable Energy Park', 'Solar/Energy', 'MNRE', 'SECI / KREDL', 3600.0, 1250.0, 84.0, '08 Physical Demarcation & SPPD Possession Enclave')
ON CONFLICT (id) DO NOTHING;

-- End of DDL & Baseline Seeds
`;

fs.writeFileSync(path.join(BACKEND_DIR, 'sih_land_system_schema_and_seeds.sql'), sqlScript);
console.log('SQL Schema & Seeds script created successfully!');
