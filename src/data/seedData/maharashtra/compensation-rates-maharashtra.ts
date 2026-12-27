// ============================================================================
// MAHARASHTRA LAND ACQUISITION COMPENSATION RATES (2023-2024)
// SOURCE: Government of Maharashtra Revenue & Forest Dept / IGR Maharashtra Annual Statement of Rates (ASR 2023-24)
// SOURCE: RFCTLARR Act 2013 Statutory Additions (100% Solatium, 12% Interest, 25% Direct Purchase Bonus)
// ============================================================================

export interface MaharashtraDistrictRateCard {
  district: string;
  lgdDistrictCode: number;
  jirayatRateLakhsPerHectare: { min: number; max: number; median: number };
  bagayatRateLakhsPerHectare: { min: number; max: number; median: number };
  tophanRateLakhsPerHectare: { min: number; max: number; median: number };
  commercialRateLakhsPerHectare: { min: number; max: number; median: number };
  multiplicationFactorRural: number; // 2.0x as per RFCTLARR 2013 Schedule I
  multiplicationFactorUrban: number; // 1.0x to 1.25x
  directPurchaseBonusPct: number; // 25% extra for consent direct purchase (MSRDC policy)
  solatiumPct: number; // 100%
  interestRatePerAnnumPct: number; // 12%
  sourceProvenance: string;
}

export const MAHARASHTRA_DISTRICT_RATES: MaharashtraDistrictRateCard[] = [
  {
    district: 'Pune',
    lgdDistrictCode: 521,
    jirayatRateLakhsPerHectare: { min: 180.0, max: 350.0, median: 250.0 },
    bagayatRateLakhsPerHectare: { min: 280.0, max: 480.0, median: 370.0 },
    tophanRateLakhsPerHectare: { min: 350.0, max: 620.0, median: 460.0 },
    commercialRateLakhsPerHectare: { min: 900.0, max: 2200.0, median: 1450.0 },
    multiplicationFactorRural: 1.5,
    multiplicationFactorUrban: 1.0,
    directPurchaseBonusPct: 25,
    solatiumPct: 100,
    interestRatePerAnnumPct: 12,
    sourceProvenance: 'IGR Maharashtra Annual Statement of Rates (ASR 2023-24) & RFCTLARR 2013',
  },
  {
    district: 'Mumbai Suburban',
    lgdDistrictCode: 519,
    jirayatRateLakhsPerHectare: { min: 650.0, max: 1200.0, median: 890.0 },
    bagayatRateLakhsPerHectare: { min: 950.0, max: 1800.0, median: 1350.0 },
    tophanRateLakhsPerHectare: { min: 1100.0, max: 2100.0, median: 1550.0 },
    commercialRateLakhsPerHectare: { min: 3500.0, max: 8500.0, median: 5800.0 },
    multiplicationFactorRural: 1.0,
    multiplicationFactorUrban: 1.0,
    directPurchaseBonusPct: 25,
    solatiumPct: 100,
    interestRatePerAnnumPct: 12,
    sourceProvenance: 'IGR Maharashtra Annual Statement of Rates (ASR 2023-24) & CIDCO Guidelines',
  },
  {
    district: 'Nagpur',
    lgdDistrictCode: 505,
    jirayatRateLakhsPerHectare: { min: 60.0, max: 120.0, median: 85.0 },
    bagayatRateLakhsPerHectare: { min: 90.0, max: 170.0, median: 125.0 },
    tophanRateLakhsPerHectare: { min: 110.0, max: 210.0, median: 155.0 },
    commercialRateLakhsPerHectare: { min: 320.0, max: 780.0, median: 510.0 },
    multiplicationFactorRural: 2.0,
    multiplicationFactorUrban: 1.0,
    directPurchaseBonusPct: 25,
    solatiumPct: 100,
    interestRatePerAnnumPct: 12,
    sourceProvenance: 'IGR Maharashtra Annual Statement of Rates (ASR 2023-24) & MSRDC Policy',
  },
  {
    district: 'Nashik',
    lgdDistrictCode: 516,
    jirayatRateLakhsPerHectare: { min: 75.0, max: 145.0, median: 105.0 },
    bagayatRateLakhsPerHectare: { min: 120.0, max: 220.0, median: 165.0 },
    tophanRateLakhsPerHectare: { min: 160.0, max: 290.0, median: 215.0 },
    commercialRateLakhsPerHectare: { min: 420.0, max: 950.0, median: 640.0 },
    multiplicationFactorRural: 2.0,
    multiplicationFactorUrban: 1.0,
    directPurchaseBonusPct: 25,
    solatiumPct: 100,
    interestRatePerAnnumPct: 12,
    sourceProvenance: 'IGR Maharashtra Annual Statement of Rates (ASR 2023-24) & MahaRail Guidelines',
  },
  {
    district: 'Chhatrapati Sambhajinagar',
    lgdDistrictCode: 515,
    jirayatRateLakhsPerHectare: { min: 70.0, max: 135.0, median: 98.0 },
    bagayatRateLakhsPerHectare: { min: 105.0, max: 195.0, median: 145.0 },
    tophanRateLakhsPerHectare: { min: 135.0, max: 250.0, median: 185.0 },
    commercialRateLakhsPerHectare: { min: 380.0, max: 880.0, median: 590.0 },
    multiplicationFactorRural: 2.0,
    multiplicationFactorUrban: 1.0,
    directPurchaseBonusPct: 25,
    solatiumPct: 100,
    interestRatePerAnnumPct: 12,
    sourceProvenance: 'IGR Maharashtra Annual Statement of Rates (ASR 2023-24) & MSRDC Policy',
  },
];
