// ============================================================================
// SIH 26016 PROJECT 2: 1,000 MW ULTRA MEGA SOLAR RENEWABLE ENERGY PARK
// Location: Pavagada (Tumakuru, Karnataka) & Orvakal (Kurnool, Andhra Pradesh)
// Type: Solar/Energy (Complementing Highway Project per Problem Statement)
// ============================================================================

import type { Project, LandParcel, AffectedFamily, RiskPrediction } from '../../types';

export const SOLAR_PARK_PROJECT_ID = 'proj-solar-pavagada-kurnool';
export const SOLAR_PARK_PROJECT_NAME = 'Pavagada & Kurnool 1,000 MW Ultra Mega Solar Renewable Energy Park';

export const SOLAR_PARK_RISK_PREDICTION: RiskPrediction = {
  projectId: SOLAR_PARK_PROJECT_ID,
  riskScore: 32,
  riskBand: 'LOW',
  delayProbability: 24,
  predictedDelayDays: 14,
  originalCompletionDate: '30 Nov 2025',
  predictedCompletionDate: '15 Dec 2025',
  estimatedDaysSaved: 10,
  factors: [
    {
      name: 'Transmission Corridor Right of Way (RoW)',
      weight: 30,
      score: 45,
      contributionPct: 40,
      reason: '220kV power evacuation corridor requires final approval across 4 private parcels in Balasamudra.',
      actualMetricText: '4 RoW permissions pending with PWD/KPTCL',
    },
    {
      name: 'Dryland Agricultural Lease Finalization',
      weight: 25,
      score: 30,
      contributionPct: 28,
      reason: 'Annual land lease compensation disbursal underway for 110 marginal dryland farmers.',
      actualMetricText: '91.5% compensation already credited via PFMS',
    },
    {
      name: 'Solar Skill Training & Resettlement Transition',
      weight: 20,
      score: 25,
      contributionPct: 18,
      reason: 'Vocational solar technician certification in progress for displaced youth in Pavagada enclave.',
      actualMetricText: '38/40 displaced youth certified and placed',
    },
  ],
  recommendedActions: [
    'Expedite KPTCL 220kV transmission line demarcation in Balasamudra sector',
    'Disburse pending lease annuity grant to 12 scheduled caste dryland farmers',
    'Issue final Section 38 statutory possession certificates for Block-D solar array',
  ],
};

export const SOLAR_PARK_PROJECT: Project = {
  id: SOLAR_PARK_PROJECT_ID,
  code: 'MNRE-SEC-2024-SOLAR1000',
  name: SOLAR_PARK_PROJECT_NAME,
  type: 'Solar/Energy',
  sector: 'Ministry of New & Renewable Energy (MNRE)',
  state: 'Karnataka',
  district: 'Tumakuru',
  agency: 'Solar Energy Corporation of India (SECI) / KREDL',
  progressPct: 84,
  landAcquiredPct: 89,
  compPaidPct: 92,
  rrPct: 94,
  possessionPct: 88,
  totalBudgetCr: 3600,
  disbursedCr: 3294,
  totalAcres: 1250,
  acquiredAcres: 1112.5,
  totalParcelsCount: 240,
  acquiredParcelsCount: 214,
  disputedParcelsCount: 8,
  affectedFamiliesCount: 450,
  currentStage: '08 Physical Demarcation & SPPD Possession Enclave',
  startDate: '2022-04-10',
  targetDate: '30 Nov 2025',
  riskPrediction: SOLAR_PARK_RISK_PREDICTION,
  sourceName: 'SECI Ultra Mega Renewable Energy Power Parks (UMREPP) Portal',
  sourceUrl: 'https://seci.co.in',
  dataAsOf: '01 Sep 2026',
  verifiedDate: '10 Sep 2026',
};

// Generate 30 realistic parcels for Pavagada Solar Park
export const SOLAR_PARK_PARCELS: LandParcel[] = Array.from({ length: 30 }).map((_, idx) => {
  const i = idx + 1;
  const isAcquired = i <= 24;
  const isPossessionPending = i > 24 && i <= 27;
  const isCompPending = i > 27;
  const status = isAcquired ? 'ACQUIRED' : isPossessionPending ? 'POSSESSION_PENDING' : 'COMPENSATION_PENDING';
  const surveyNo = `${140 + i}/${(i % 3) + 1}`;
  const area = Number((4.5 + (i % 6) * 0.8).toFixed(2));
  const lat = 14.102 + (i * 0.002);
  const lng = 77.265 + (i * 0.0025);
  const baseRate = 8.5; // Lakhs per acre (Dryland / Solar park lease rate)
  const assessed = Number((area * baseRate * 2).toFixed(2));
  const paid = isAcquired ? assessed : 0;

  const owners = [
    'Shivanna Gowda S/o Ningappa',
    'Basavaraju S/o Channabasappa',
    'Renukamma W/o Veerabhadrappa',
    'Manjunatha Hegde S/o Ramachandra',
    'Kumara Swamy S/o Mallikarjuna',
    'Girijamma W/o Thimmegowda',
    'Chandrashekhar S/o Revanna',
    'Lakshminarayana S/o Venkataswamy',
    'Shantha Kumari W/o Shankarappa',
    'Nagendrappa S/o Kenchappa',
  ];

  const ownerName = owners[idx % owners.length];

  return {
    id: `p-solar-${String(i).padStart(4, '0')}`,
    ulpin: `KA-TUM-PAV-${String(140 + i).padStart(4, '0')}-001`,
    surveyNo: surveyNo,
    projectId: SOLAR_PARK_PROJECT_ID,
    projectName: SOLAR_PARK_PROJECT_NAME,
    state: 'Karnataka',
    district: 'Tumakuru',
    subDistrict: 'Pavagada',
    village: 'Kyathaganacharlu Solar Sector',
    surveyAreaAcres: area,
    docAreaAcres: area,
    guntas: Math.round(area * 40),
    karnatakaLandType: 'Dry (Jirayat)',
    status: status as any,
    riskLevel: i === 28 ? 'HIGH' : 'LOW',
    disputeReason: i === 28 ? 'Pending partition clearance among legal heirs' : undefined,
    owners: [
      {
        id: `own-solar-${i}`,
        name: ownerName,
        sharePct: 100,
        aadhaarMasked: `XXXX-XXXX-${String(5000 + i).padStart(4, '0')}`,
        bankAccountMasked: `XXXX-XXXX-${String(9000 + i).padStart(4, '0')}`,
        ifscCode: 'CNRB0001892',
        dbtStatus: isAcquired ? 'CREDITED' : 'SANCTIONED',
        paymentTxnId: isAcquired ? `PFMS-2024-KA-${String(400000 + i).padStart(6, '0')}` : undefined,
      },
    ],
    lat: lat,
    lng: lng,
    boundaryCoordinates: [
      [lat, lng],
      [lat + 0.002, lng + 0.001],
      [lat + 0.002, lng + 0.003],
      [lat, lng + 0.002],
    ],
    compensationAssessedLakhs: assessed,
    compensationPaidLakhs: paid,
    solatiumLakhs: Number((assessed / 2).toFixed(2)),
    marketRatePerAcreLakhs: baseRate,
    villageMedianRateLakhs: baseRate,
    valuationAnomaly: false,
    rrStatus: isAcquired ? 'COMPLETED' : 'IN_PROGRESS',
    sourceName: 'Bhoomi RTC Karnataka',
    sourceRecordId: `RTC-PAV-${String(140 + i)}`,
    verifiedDate: '15 Aug 2026',
    ownerName: ownerName,
  };
});

// Generate 20 R&R Families for Pavagada Solar Park
export const SOLAR_PARK_FAMILIES: AffectedFamily[] = Array.from({ length: 20 }).map((_, idx) => {
  const i = idx + 1;
  const isCompleted = i <= 15;
  const owners = [
    'Shivanna Gowda',
    'Basavaraju',
    'Renukamma',
    'Manjunatha Hegde',
    'Kumara Swamy',
    'Girijamma',
    'Chandrashekhar',
    'Lakshminarayana',
    'Shantha Kumari',
    'Nagendrappa',
  ];

  return {
    id: `AFF-SOLAR-${String(i).padStart(3, '0')}`,
    headName: owners[idx % owners.length],
    membersCount: 4 + (i % 3),
    village: 'Kyathaganacharlu Solar Sector',
    projectId: SOLAR_PARK_PROJECT_ID,
    parcelId: `p-solar-${String(i).padStart(4, '0')}`,
    compLakhs: Number((18.5 + (i % 5) * 2.2).toFixed(2)),
    compStatus: isCompleted ? 'PAID' : 'SANCTIONED',
    housingStatus: isCompleted ? 'ALLOTTED' : 'CONSTRUCTION_IN_PROGRESS',
    livelihoodSupport: isCompleted ? 'JOB_ASSIGNED' : 'TRAINING_COMPLETE',
    resettlementColonyName: 'Pavagada Green Solar Resettlement Layout, Tumakuru',
    overallPct: isCompleted ? 100 : 75,
  };
});
