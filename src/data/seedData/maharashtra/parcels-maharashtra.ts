// ============================================================================
// MAHARASHTRA MAHABHULEKH SYNTHETIC LAND PARCELS (SECTION D SPECIFICATION)
// 500 Realistic Synthetic Land Parcels Adhering Strictly to Maharashtra Mahabhulekh Structure
// Format: Gat No. 142/3 (7/12 Extract #8812), Hectares (1 ha = ~2.47 acres), 4 Land Classes
// Provenance: "SYNTHETIC DEMO DATA - based on Maharashtra Mahabhulekh structure"
// ============================================================================

import { LandParcel, ParcelStatus } from '../../../types';

const MARATHI_OWNERS = [
  'Dnyaneshwar Patil', 'Eknath Shinde', 'Sunita Deshmukh', 'Ashok Kadam',
  'Sharad Pawar', 'Chhatrapati Bhonsle', 'Anant Kulkarni', 'Sanjay Raut',
  'Ganesh Gaikwad', 'Pandurang Jadhav', 'Vilasrao Deshmukh', 'Shivajirao More',
  'Shantaram Bhosale', 'Balasaheb Thackeray', 'Sujata Chavhan', 'Narayan Rane',
  'Devendra Fadnavis', 'Supriya Sule', 'Prithviraj Chavan', 'Gopinath Munde',
  'Ajit Pawar', 'Dattatray Thorat', 'Santosh Shinde', 'Vinayak Raut',
];

const MAHARASHTRA_LAND_CLASSES: Array<'Jirayat (Rainfed)' | 'Bagayat (Irrigated)' | 'Tophan (Orchard)' | 'Pot Kharaba (Uncultivable)'> = [
  'Jirayat (Rainfed)', 'Bagayat (Irrigated)', 'Tophan (Orchard)', 'Pot Kharaba (Uncultivable)',
];

const MH_DISTRICT_DISTRIBUTION = [
  { district: 'Pune', subDistrict: 'Haveli', prefix: 'MH-PUN-HAV', count: 150, startLat: 18.52, startLng: 73.85, baseRate: 140.0, project: 'proj-samruddhi' },
  { district: 'Mumbai Suburban', subDistrict: 'Borivali', prefix: 'MH-MUM-BOR', count: 100, startLat: 19.23, startLng: 72.85, baseRate: 350.0, project: 'proj-bullet-train' },
  { district: 'Nagpur', subDistrict: 'Hingna', prefix: 'MH-NAG-HIN', count: 100, startLat: 21.06, startLng: 78.96, baseRate: 45.0, project: 'proj-nagpur-metro' },
  { district: 'Nashik', subDistrict: 'Niphad', prefix: 'MH-NAS-NIP', count: 100, startLat: 20.07, startLng: 74.10, baseRate: 50.0, project: 'proj-samruddhi' },
  { district: 'Chhatrapati Sambhajinagar', subDistrict: 'Aurangabad', prefix: 'MH-AUR-AUR', count: 50, startLat: 19.87, startLng: 75.34, baseRate: 40.0, project: 'proj-dmic-aurangabad' },
];

function generateMaharashtraParcels(): LandParcel[] {
  const parcels: LandParcel[] = [];
  let globalId = 1;

  for (const group of MH_DISTRICT_DISTRIBUTION) {
    for (let i = 1; i <= group.count; i++) {
      const gatNum = Math.floor(12 + (i % 240));
      const subGat = Math.floor(1 + (i % 5));
      const extract712No = String(8000 + (globalId * 13) % 1999);
      const formattedSurveyNo = `Gat No. ${gatNum}/${subGat} (7/12 Extract #${extract712No})`;

      const hectaresDecimal = Number((0.4 + ((globalId * 11) % 8.5)).toFixed(2));
      const acresDecimal = Number((hectaresDecimal * 2.47105).toFixed(2));

      const owner1Index = (globalId * 4) % MARATHI_OWNERS.length;
      const owner2Index = (globalId * 9) % MARATHI_OWNERS.length;
      const ownerName1 = MARATHI_OWNERS[owner1Index];

      const landClass = MAHARASHTRA_LAND_CLASSES[(globalId * 3) % MAHARASHTRA_LAND_CLASSES.length];
      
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

      const lat = group.startLat + ((globalId % 10) * 0.004) - 0.015;
      const lng = group.startLng + ((globalId % 10) * 0.004) - 0.015;

      const polyOffset = 0.0018;
      const boundaryCoordinates: [number, number][] = [
        [lat - polyOffset, lng - polyOffset],
        [lat + polyOffset, lng - polyOffset],
        [lat + polyOffset, lng + polyOffset],
        [lat - polyOffset, lng + polyOffset],
        [lat - polyOffset, lng - polyOffset],
      ];

      const marketRateLakhs = Math.round((group.baseRate + ((globalId % 15) * 3.2)) * 100) / 100;
      const totalCompAssessed = Math.round(acresDecimal * marketRateLakhs * 2.0 * 100) / 100;
      const totalCompPaid = (status as string) === 'ACQUIRED' || status === 'POSSESSION_PENDING' ? totalCompAssessed : status === 'COMPENSATION_PENDING' ? Math.round(totalCompAssessed * 0.4) : 0;

      const ulpin = `${group.prefix}-${String(i).padStart(3, '0')}`;

      parcels.push({
        id: `p-mh-${String(globalId).padStart(3, '0')}`,
        ulpin,
        surveyNo: formattedSurveyNo,
        gatNo: `${gatNum}/${subGat}`,
        extract712No,
        projectId: group.project,
        projectName: group.project === 'proj-samruddhi' ? 'Hindu Hrudaysamrat Balasaheb Thackeray Maharashtra Samruddhi Mahamarg' : group.project === 'proj-bullet-train' ? 'Mumbai-Ahmedabad High Speed Rail Corridor' : group.project === 'proj-nagpur-metro' ? 'Nagpur Metro Rail Phase 2' : 'DMIC Shendra-Bidkin Industrial Park',
        state: 'Maharashtra',
        district: group.district,
        subDistrict: group.subDistrict,
        village: `${group.subDistrict} Circle ${Math.floor(i / 10) + 1}`,
        surveyAreaAcres: acresDecimal,
        surveyAreaHectares: hectaresDecimal,
        docAreaAcres: acresDecimal,
        maharashtraLandType: landClass,
        lgdStateCode: 27,
        lgdDistrictCode: group.district === 'Pune' ? 521 : group.district === 'Mumbai Suburban' ? 519 : group.district === 'Nagpur' ? 505 : group.district === 'Nashik' ? 516 : 515,
        status,
        riskLevel,
        disputeReason: status === 'OBJECTION' ? 'Mahabhulekh 7/12 mutation entry dispute in Revenue Court' : undefined,
        owners: [
          {
            id: `own-mh-${globalId}-1`,
            name: ownerName1,
            sharePct: 50,
            aadhaarMasked: `XXXX-XXXX-${String(1000 + (globalId * 19) % 8999)}`,
            bankAccountMasked: `SB-MH-${String(30000 + (globalId * 29) % 69999)}`,
            ifscCode: 'MAHB0000142',
            dbtStatus: (status as string) === 'ACQUIRED' ? 'CREDITED' : 'PENDING',
            paymentTxnId: (status as string) === 'ACQUIRED' ? `DBT-MH-${globalId}991` : undefined,
          },
          {
            id: `own-mh-${globalId}-2`,
            name: MARATHI_OWNERS[owner2Index],
            sharePct: 50,
            aadhaarMasked: `XXXX-XXXX-${String(1000 + (globalId * 37) % 8999)}`,
            bankAccountMasked: `SB-MH-${String(30000 + (globalId * 47) % 69999)}`,
            ifscCode: 'ICIC0000214',
            dbtStatus: (status as string) === 'ACQUIRED' ? 'CREDITED' : 'PENDING',
          },
        ],
        ownerName: `${ownerName1} (${hectaresDecimal} Hectares)`,
        lat,
        lng,
        boundaryCoordinates,
        compensationAssessedLakhs: totalCompAssessed,
        compensationPaidLakhs: totalCompPaid,
        solatiumLakhs: Math.round(totalCompAssessed * 0.5 * 100) / 100,
        marketRatePerAcreLakhs: marketRateLakhs,
        villageMedianRateLakhs: marketRateLakhs,
        valuationAnomaly: globalId % 11 === 0,
        rrStatus: (status as string) === 'ACQUIRED' ? 'COMPLETED' : 'IN_PROGRESS',
        sourceName: 'SYNTHETIC DEMO DATA - based on Maharashtra Mahabhulekh structure',
        sourceRecordId: `MAHABHULEKH-MH-${ulpin}`,
        verifiedDate: '2024-01-20',
      });

      globalId++;
    }
  }

  return parcels;
}

export const MAHARASHTRA_PARCELS_500: LandParcel[] = generateMaharashtraParcels();
