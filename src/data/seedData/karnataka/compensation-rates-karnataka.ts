// ============================================================================
// KARNATAKA LAND ACQUISITION COMPENSATION RATES (2023-2024)
// SOURCE: Government of Karnataka Revenue Department Schedule of Rates (SOR 2023-24)
// SOURCE: RFCTLARR Act 2013 Statutory Additions (100% Solatium, 12% Interest, R&R Package)
// ============================================================================

export interface KarnatakaDistrictRateCard {
  district: string;
  lgdDistrictCode: number;
  dryLandRateLakhsPerAcre: { min: number; max: number; median: number };
  wetLandRateLakhsPerAcre: { min: number; max: number; median: number };
  gardenLandRateLakhsPerAcre: { min: number; max: number; median: number };
  commercialRateLakhsPerAcre: { min: number; max: number; median: number };
  multiplicationFactorRural: number; // 2.0x as per RFCTLARR 2013 Schedule I
  multiplicationFactorUrban: number; // 1.0x to 1.25x
  solatiumPct: number; // 100%
  interestRatePerAnnumPct: number; // 12%
  sourceProvenance: string;
}

export const KARNATAKA_DISTRICT_RATES: KarnatakaDistrictRateCard[] = [
  {
    district: 'Bengaluru Urban',
    lgdDistrictCode: 572,
    dryLandRateLakhsPerAcre: { min: 80.0, max: 150.0, median: 110.0 },
    wetLandRateLakhsPerAcre: { min: 120.0, max: 200.0, median: 160.0 },
    gardenLandRateLakhsPerAcre: { min: 150.0, max: 250.0, median: 195.0 },
    commercialRateLakhsPerAcre: { min: 350.0, max: 800.0, median: 520.0 },
    multiplicationFactorRural: 1.5,
    multiplicationFactorUrban: 1.0,
    solatiumPct: 100,
    interestRatePerAnnumPct: 12,
    sourceProvenance: 'Karnataka Stamps & Registration Dept Guidance Value 2023-24 & RFCTLARR Act 2013',
  },
  {
    district: 'Mysuru',
    lgdDistrictCode: 573,
    dryLandRateLakhsPerAcre: { min: 30.0, max: 55.0, median: 42.0 },
    wetLandRateLakhsPerAcre: { min: 45.0, max: 75.0, median: 58.0 },
    gardenLandRateLakhsPerAcre: { min: 55.0, max: 95.0, median: 72.0 },
    commercialRateLakhsPerAcre: { min: 120.0, max: 280.0, median: 190.0 },
    multiplicationFactorRural: 2.0,
    multiplicationFactorUrban: 1.0,
    solatiumPct: 100,
    interestRatePerAnnumPct: 12,
    sourceProvenance: 'Karnataka Stamps & Registration Dept Guidance Value 2023-24 & RFCTLARR Act 2013',
  },
  {
    district: 'Belagavi',
    lgdDistrictCode: 556,
    dryLandRateLakhsPerAcre: { min: 20.0, max: 38.0, median: 28.0 },
    wetLandRateLakhsPerAcre: { min: 32.0, max: 50.0, median: 40.0 },
    gardenLandRateLakhsPerAcre: { min: 40.0, max: 65.0, median: 50.0 },
    commercialRateLakhsPerAcre: { min: 90.0, max: 210.0, median: 140.0 },
    multiplicationFactorRural: 2.0,
    multiplicationFactorUrban: 1.0,
    solatiumPct: 100,
    interestRatePerAnnumPct: 12,
    sourceProvenance: 'Karnataka Revenue Department Schedule of Rates 2023-24',
  },
  {
    district: 'Dharwad',
    lgdDistrictCode: 561,
    dryLandRateLakhsPerAcre: { min: 20.0, max: 35.0, median: 26.0 },
    wetLandRateLakhsPerAcre: { min: 30.0, max: 45.0, median: 36.0 },
    gardenLandRateLakhsPerAcre: { min: 38.0, max: 60.0, median: 46.0 },
    commercialRateLakhsPerAcre: { min: 85.0, max: 190.0, median: 130.0 },
    multiplicationFactorRural: 2.0,
    multiplicationFactorUrban: 1.0,
    solatiumPct: 100,
    interestRatePerAnnumPct: 12,
    sourceProvenance: 'Karnataka Revenue Department Schedule of Rates 2023-24',
  },
  {
    district: 'Mandya',
    lgdDistrictCode: 575,
    dryLandRateLakhsPerAcre: { min: 25.0, max: 45.0, median: 34.0 },
    wetLandRateLakhsPerAcre: { min: 38.0, max: 60.0, median: 48.0 },
    gardenLandRateLakhsPerAcre: { min: 48.0, max: 80.0, median: 62.0 },
    commercialRateLakhsPerAcre: { min: 100.0, max: 240.0, median: 160.0 },
    multiplicationFactorRural: 2.0,
    multiplicationFactorUrban: 1.0,
    solatiumPct: 100,
    interestRatePerAnnumPct: 12,
    sourceProvenance: 'Karnataka Revenue Department Schedule of Rates 2023-24',
  },
];
