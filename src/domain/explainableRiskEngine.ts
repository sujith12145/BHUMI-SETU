import { RiskPrediction, RiskFactor, RiskBand } from '../types';

export function calculateExplainableRisk(params: {
  disputedParcelsPct: number; // 0-100
  compPendingPct: number;     // 0-100
  docMismatchPct: number;    // 0-100
  notificationDelayPct: number; // 0-100
  rrDelayPct: number;         // 0-100
  courtCasesCount: number;
  historicalDelayPct: number; // 0-100
}): {
  score: number;
  band: RiskBand;
  delayDays: number;
  factors: RiskFactor[];
} {
  const fDisputes = Math.min(100, params.disputedParcelsPct * 4);
  const fComp = Math.min(100, params.compPendingPct);
  const fDoc = Math.min(100, params.docMismatchPct);
  const fNotif = Math.min(100, params.notificationDelayPct);
  const fRR = Math.min(100, params.rrDelayPct);
  const fCourt = Math.min(100, params.courtCasesCount * 12);
  const fHist = Math.min(100, params.historicalDelayPct);

  // Weights sum to 100%
  const score = Math.round(
    fDisputes * 0.25 +
    fComp * 0.20 +
    fDoc * 0.15 +
    fNotif * 0.15 +
    fRR * 0.10 +
    fCourt * 0.10 +
    fHist * 0.05
  );

  let band: RiskBand = 'LOW';
  if (score >= 81) band = 'CRITICAL';
  else if (score >= 61) band = 'HIGH';
  else if (score >= 31) band = 'MEDIUM';

  const delayDays = Math.round(score * 0.58);

  const factors: RiskFactor[] = [
    {
      name: 'Ownership Title & Partition Disputes',
      weight: 25,
      score: fDisputes,
      contributionPct: Math.round((fDisputes * 0.25 / (score || 1)) * 100),
      reason: `${params.disputedParcelsPct}% of parcels under court stay or family partition disputes`,
    },
    {
      name: 'Compensation Disbursement Backlog',
      weight: 20,
      score: fComp,
      contributionPct: Math.round((fComp * 0.20 / (score || 1)) * 100),
      reason: `${params.compPendingPct}% of assessed compensation pending treasury release`,
    },
    {
      name: 'Document Cadastral Incompleteness',
      weight: 15,
      score: fDoc,
      contributionPct: Math.round((fDoc * 0.15 / (score || 1)) * 100),
      reason: `${params.docMismatchPct}% area discrepancy between OCR deeds and DB records`,
    },
    {
      name: 'Statutory Gazette Notification SLA',
      weight: 15,
      score: fNotif,
      contributionPct: Math.round((fNotif * 0.15 / (score || 1)) * 100),
      reason: `Section 20A Gazette publishing SLA delayed`,
    },
    {
      name: 'Rehabilitation & Resettlement Delay',
      weight: 10,
      score: fRR,
      contributionPct: Math.round((fRR * 0.10 / (score || 1)) * 100),
      reason: `Resettlement colony housing construction pending`,
    },
    {
      name: 'Court Injunction Stays',
      weight: 10,
      score: fCourt,
      contributionPct: Math.round((fCourt * 0.10 / (score || 1)) * 100),
      reason: `${params.courtCasesCount} active High Court stay petitions pending`,
    },
    {
      name: 'Historical Sector Delay Index',
      weight: 5,
      score: fHist,
      contributionPct: Math.round((fHist * 0.05 / (score || 1)) * 100),
      reason: `Historical average sector delay precedent`,
    },
  ];

  return { score, band, delayDays, factors };
}
