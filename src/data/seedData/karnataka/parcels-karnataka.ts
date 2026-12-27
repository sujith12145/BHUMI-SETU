// ============================================================================
// KARNATAKA BHOOMI SYNTHETIC LAND PARCELS (SECTION C SPECIFICATION)
// 500 Realistic Synthetic Land Parcels Adhering Strictly to Karnataka Bhoomi Structure
// Format: 123/2A (survey/subdivision), Acres + Guntas (1a = 40g), 4 Land Classes
// Provenance: "SYNTHETIC DEMO DATA - based on Karnataka Bhoomi structure"
// ============================================================================

import { LandParcel, ParcelStatus } from '../../../types';

const KANNADA_OWNERS = [
  'Ramesh Kumar Gowda', 'Suresh Patel', 'Lakshmamma', 'Venkatesh Murthy',
  'Krishna Murthy', 'Devraj Gowda', 'Shivaramaiah', 'Basavarajappa',
  'Anjinappa', 'Gangadharaiah', 'Channabasappa', 'Manjunatha Swamy',
  'Parvathamma', 'Siddaramaiah', 'Nanjundappa', 'Gowramma',
  'Mallikarjunappa', 'Channamma', 'Revanna Gowda', 'Shivakumara Swamy',
  'Byrappa', 'Muniyappa', 'Hanumanthe Gowda', 'Keshava Murthy',
];

const KARNATAKA_LAND_CLASSES: Array<'Dry (Jirayat)' | 'Wet (Bagayat)' | 'Garden (Tophan)' | 'Kharab (unusable)'> = [
  'Dry (Jirayat)', 'Wet (Bagayat)', 'Garden (Tophan)', 'Kharab (unusable)',
];

const DISTRICT_DISTRIBUTION = [
  { district: 'Bengaluru Urban', subDistrict: 'Devanahalli', prefix: 'KA-BLR-DEV', count: 150, startLat: 13.20, startLng: 77.68, baseRate: 120.0, project: 'proj-bsrp' },
  { district: 'Mysuru', subDistrict: 'Mysuru', prefix: 'KA-MYS-MYS', count: 100, startLat: 12.30, startLng: 76.64, baseRate: 45.0, project: 'proj-nh275' },
  { district: 'Belagavi', subDistrict: 'Belagavi', prefix: 'KA-BEL-BEL', count: 100, startLat: 15.85, startLng: 74.50, baseRate: 35.0, project: 'proj-kiadb-bel' },
  { district: 'Dharwad', subDistrict: 'Hubballi', prefix: 'KA-DWA-HUB', count: 100, startLat: 15.36, startLng: 75.12, baseRate: 30.0, project: 'proj-kiadb-dwa' },
  { district: 'Mandya', subDistrict: 'Srirangapatna', prefix: 'KA-MAN-SRI', count: 50, startLat: 12.41, startLng: 76.69, baseRate: 40.0, project: 'proj-nh275' },
];

function generateKarnatakaParcels(): LandParcel[] {
  const parcels: LandParcel[] = [];
  let globalId = 1;

  for (const group of DISTRICT_DISTRIBUTION) {
    for (let i = 1; i <= group.count; i++) {
      const surveyNum = Math.floor(10 + (i % 180));
      const subDivLetter = String.fromCharCode(65 + (i % 6)); // A, B, C...
      const subDivNo = Math.floor(1 + (i % 4));
      const formattedSurveyNo = `${surveyNum}/${subDivNo}${subDivLetter}`; // e.g. 123/2A

      const acresDecimal = Number((0.5 + ((globalId * 17) % 19.5)).toFixed(2));
      const totalGuntas = Math.round(acresDecimal * 40);
      const acresPart = Math.floor(totalGuntas / 40);
      const guntasPart = totalGuntas % 40;

      const owner1Index = (globalId * 3) % KANNADA_OWNERS.length;
      const owner2Index = (globalId * 7) % KANNADA_OWNERS.length;
      const ownerName1 = KANNADA_OWNERS[owner1Index];

      const landClass = KARNATAKA_LAND_CLASSES[(globalId * 5) % KARNATAKA_LAND_CLASSES.length];
      
      let status: ParcelStatus = 'NOTIFIED';
      let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW';
      if (globalId % 7 === 0) {
        status = 'OBJECTION';
        riskLevel = 'HIGH';
      } else if (globalId % 5 === 0) {
        status = 'VALUATION';
        riskLevel = 'MEDIUM';
      } else if (globalId % 3 === 0) {
        status = 'AWARDED';
        riskLevel = 'LOW';
      } else if (globalId % 4 === 0) {
        status = 'COMPENSATION_PENDING';
        riskLevel = 'MEDIUM';
      } else if (globalId % 9 === 0) {
        status = 'POSSESSION_PENDING';
        riskLevel = 'HIGH';
      }

      const lat = group.startLat + ((globalId % 10) * 0.005) - 0.02;
      const lng = group.startLng + ((globalId % 10) * 0.005) - 0.02;

      const polyOffset = 0.0015;
      const boundaryCoordinates: [number, number][] = [
        [lat - polyOffset, lng - polyOffset],
        [lat + polyOffset, lng - polyOffset],
        [lat + polyOffset, lng + polyOffset],
        [lat - polyOffset, lng + polyOffset],
        [lat - polyOffset, lng - polyOffset],
      ];

      const marketRateLakhs = Math.round((group.baseRate + ((globalId % 12) * 2.5)) * 100) / 100;
      const totalCompAssessed = Math.round(acresDecimal * marketRateLakhs * 2.0 * 100) / 100;
      const totalCompPaid = (status as string) === 'ACQUIRED' || status === 'POSSESSION_PENDING' ? totalCompAssessed : status === 'COMPENSATION_PENDING' ? Math.round(totalCompAssessed * 0.4) : 0;

      const ulpin = `${group.prefix}-${String(i).padStart(3, '0')}`;

      parcels.push({
        id: `p-ka-${String(globalId).padStart(3, '0')}`,
        ulpin,
        surveyNo: formattedSurveyNo,
        projectId: group.project,
        projectName: group.project === 'proj-bsrp' ? 'Bengaluru Suburban Rail Corridor' : group.project === 'proj-nh275' ? 'Bengaluru-Mysuru Economic Corridor (NH-275)' : 'KIADB Industrial Corridor Expansion',
        state: 'Karnataka',
        district: group.district,
        subDistrict: group.subDistrict,
        village: `${group.subDistrict} Sector ${Math.floor(i / 10) + 1}`,
        surveyAreaAcres: acresDecimal,
        docAreaAcres: acresDecimal,
        guntas: guntasPart,
        karnatakaLandType: landClass,
        lgdStateCode: 29,
        lgdDistrictCode: group.district === 'Bengaluru Urban' ? 572 : group.district === 'Mysuru' ? 573 : group.district === 'Belagavi' ? 556 : group.district === 'Dharwad' ? 561 : 575,
        status,
        riskLevel,
        disputeReason: status === 'OBJECTION' ? 'Land Tribunal partition dispute pending in Taluka Revenue Court' : undefined,
        owners: [
          {
            id: `own-ka-${globalId}-1`,
            name: ownerName1,
            sharePct: 60,
            aadhaarMasked: `XXXX-XXXX-${String(1000 + (globalId * 17) % 8999)}`,
            bankAccountMasked: `SB-KA-${String(20000 + (globalId * 31) % 79999)}`,
            ifscCode: 'CNRB0001284',
            dbtStatus: (status as string) === 'ACQUIRED' ? 'CREDITED' : 'PENDING',
            paymentTxnId: (status as string) === 'ACQUIRED' ? `DBT-KA-${globalId}882` : undefined,
          },
          {
            id: `own-ka-${globalId}-2`,
            name: KANNADA_OWNERS[owner2Index],
            sharePct: 40,
            aadhaarMasked: `XXXX-XXXX-${String(1000 + (globalId * 23) % 8999)}`,
            bankAccountMasked: `SB-KA-${String(20000 + (globalId * 43) % 79999)}`,
            ifscCode: 'SBIN0008412',
            dbtStatus: (status as string) === 'ACQUIRED' ? 'CREDITED' : 'PENDING',
          },
        ],
        ownerName: `${ownerName1} (${acresPart}a ${guntasPart}g)`,
        lat,
        lng,
        boundaryCoordinates,
        compensationAssessedLakhs: totalCompAssessed,
        compensationPaidLakhs: totalCompPaid,
        solatiumLakhs: Math.round(totalCompAssessed * 0.5 * 100) / 100,
        marketRatePerAcreLakhs: marketRateLakhs,
        villageMedianRateLakhs: marketRateLakhs,
        valuationAnomaly: globalId % 13 === 0,
        rrStatus: (status as string) === 'ACQUIRED' ? 'COMPLETED' : 'IN_PROGRESS',
        sourceName: 'SYNTHETIC DEMO DATA - based on Karnataka Bhoomi structure',
        sourceRecordId: `BHOOMI-KA-${ulpin}`,
        verifiedDate: '2024-01-15',
      });

      globalId++;
    }
  }

  return parcels;
}

export const KARNATAKA_PARCELS_500: LandParcel[] = generateKarnatakaParcels();
