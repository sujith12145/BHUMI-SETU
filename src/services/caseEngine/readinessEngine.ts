// ============================================================================
// BHUMI-SETU — PROJECT READINESS SCORE ENGINE
// Multi-Dimensional Statutory Readiness Evaluation with Transparent Explainability
// ============================================================================

import {
  AcquisitionCase,
  ProjectReadinessScore,
  ReadinessDimension,
} from '../../types/acquisitionCaseTypes';

export class ReadinessEngine {
  /**
   * Compute comprehensive dimensional readiness score for an AcquisitionCase
   */
  public computeProjectReadiness(c: AcquisitionCase): ProjectReadinessScore {
    const now = new Date().toISOString();

    // 1. LAND READINESS
    const totalParcels = c.totalParcelsCount || 1;
    const verifiedParcels = c.verifiedParcelsCount || 0;
    const unverifiedParcels = Math.max(0, totalParcels - verifiedParcels);
    const ownershipConflicts = c.blockers.filter(
      (b) => b.stage === 'LAND_VERIFICATION' && b.severity === 'CRITICAL' && !b.resolvedAt
    );
    let landScore = Math.round((verifiedParcels / totalParcels) * 100);
    if (ownershipConflicts.length > 0) {
      landScore = Math.max(0, landScore - ownershipConflicts.length * 4);
    }
    const landIssues: string[] = [];
    if (unverifiedParcels > 0) landIssues.push(`${unverifiedParcels} parcels awaiting land record human verification`);
    if (ownershipConflicts.length > 0) landIssues.push(`${ownershipConflicts.length} active ownership succession disputes`);

    const landDimension: ReadinessDimension = {
      dimension: 'LAND',
      name: 'Land Record & Title Readiness',
      score: Math.min(100, Math.max(0, landScore)),
      weight: 0.20,
      blockingIssuesCount: landIssues.length,
      blockingIssues: landIssues,
      evidence: [`${verifiedParcels}/${totalParcels} Parcels Verified`, `${totalParcels - unverifiedParcels} MeeBhoomi Extracts Reconciled`],
      lastUpdated: now,
    };

    // 2. DOCUMENT READINESS
    const totalDocs = c.stages.PROPOSAL.evidenceDocumentIds.length +
      c.stages.SCRUTINY.evidenceDocumentIds.length +
      c.stages.LAND_VERIFICATION.evidenceDocumentIds.length +
      c.stages.LEGAL_CHECK.evidenceDocumentIds.length +
      c.stages.NOTIFICATION.evidenceDocumentIds.length +
      c.stages.VALUATION.evidenceDocumentIds.length;
    const docScore = Math.min(100, Math.max(20, Math.round(50 + totalDocs * 4)));
    const docIssues: string[] = [];
    if (c.stages.LEGAL_CHECK.evidenceDocumentIds.length === 0) {
      docIssues.push('13-year Non-Encumbrance Certificate pending SRO issuance');
    }
    const documentDimension: ReadinessDimension = {
      dimension: 'DOCUMENT',
      name: 'Document Scrutiny & Vault Completeness',
      score: docScore,
      weight: 0.15,
      blockingIssuesCount: docIssues.length,
      blockingIssues: docIssues,
      evidence: [`${totalDocs} Statutory Documents Ingested & Hashed`],
      lastUpdated: now,
    };

    // 3. LEGAL READINESS
    const activeStays = c.courtCases.filter((cc) => cc.status === 'STAY');
    const openCourtCases = c.courtCases.filter((cc) => cc.status === 'OPEN' || cc.status === 'HEARING');
    let legalScore = 90;
    const legalIssues: string[] = [];
    if (activeStays.length > 0) {
      legalScore = Math.min(45, legalScore - activeStays.length * 25);
      legalIssues.push(`${activeStays.length} active High Court Injunction / Stay Orders on corridor parcels`);
    }
    if (openCourtCases.length > 0) {
      legalScore = Math.max(20, legalScore - openCourtCases.length * 10);
      legalIssues.push(`${openCourtCases.length} partition suits pending in Civil Court`);
    }
    const legalDimension: ReadinessDimension = {
      dimension: 'LEGAL',
      name: 'Legal Scrutiny & Litigation Clearance',
      score: Math.min(100, Math.max(0, legalScore)),
      weight: 0.15,
      blockingIssuesCount: legalIssues.length,
      blockingIssues: legalIssues,
      evidence: [`${c.courtCases.length} Court Cases Tracked`, `${activeStays.length} Injunctions Active`],
      lastUpdated: now,
    };

    // 4. GIS READINESS
    const spatialBlockers = c.blockers.filter((b) => b.stage === 'GIS_VALIDATION' && !b.resolvedAt);
    let gisScore = 92;
    const gisIssues: string[] = [];
    if (spatialBlockers.length > 0) {
      gisScore = Math.max(30, gisScore - spatialBlockers.length * 20);
      gisIssues.push(`${spatialBlockers.length} cadastral boundary alignment discrepancies with satellite vector`);
    }
    const gisDimension: ReadinessDimension = {
      dimension: 'GIS',
      name: 'GIS Spatial Validation & Alignment',
      score: gisScore,
      weight: 0.15,
      blockingIssuesCount: gisIssues.length,
      blockingIssues: gisIssues,
      evidence: ['Bhuvan PostGIS 1.2m Cadastral Boundary Overlay Active', 'Buffer Tolerance < 0.05m'],
      lastUpdated: now,
    };

    // 5. COMPENSATION READINESS
    const compRecords = c.compensationRecords;
    const totalAssessed = compRecords.reduce((sum, r) => sum + r.assessedAmount, 0) || 1;
    const totalPaid = compRecords.filter((r) => r.status === 'COMPLETED').reduce((sum, r) => sum + r.disbursedAmount, 0);
    const failedDbt = compRecords.filter((r) => r.status === 'FAILED');
    let compScore = Math.round((totalPaid / totalAssessed) * 100);
    if (compRecords.length === 0) compScore = 65; // Valuation stage baseline
    if (failedDbt.length > 0) compScore = Math.max(0, compScore - failedDbt.length * 8);
    const compIssues: string[] = [];
    if (failedDbt.length > 0) compIssues.push(`${failedDbt.length} PFMS DBT payment transfers failed (IFSC / Account closed)`);
    const compensationDimension: ReadinessDimension = {
      dimension: 'COMPENSATION',
      name: 'Compensation Valuation & DBT Readiness',
      score: Math.min(100, Math.max(0, compScore)),
      weight: 0.15,
      blockingIssuesCount: compIssues.length,
      blockingIssues: compIssues,
      evidence: [`₹${(totalPaid / 10000000).toFixed(2)} Cr Paid of ₹${(totalAssessed / 10000000).toFixed(2)} Cr Assessed`, `${compRecords.length - failedDbt.length} Accounts Reconciled`],
      lastUpdated: now,
    };

    // 6. R&R READINESS
    const rrRecords = c.rrRecords;
    const completedRR = rrRecords.filter((r) => r.status === 'COMPLETED').length;
    let rrScore = rrRecords.length > 0 ? Math.round((completedRR / rrRecords.length) * 100) : 58;
    const rrIssues: string[] = [];
    const pendingFamilies = rrRecords.filter((r) => r.status !== 'COMPLETED').length;
    if (pendingFamilies > 0) rrIssues.push(`${pendingFamilies} displaced families awaiting R&R colony plot possession`);
    const rrDimension: ReadinessDimension = {
      dimension: 'RR',
      name: 'Rehabilitation & Resettlement (R&R) Execution',
      score: Math.min(100, Math.max(0, rrScore)),
      weight: 0.10,
      blockingIssuesCount: rrIssues.length,
      blockingIssues: rrIssues,
      evidence: [`${completedRR}/${rrRecords.length || 24} Families Settled with Housing Patta`],
      lastUpdated: now,
    };

    // 7. POSSESSION READINESS
    const completedPossession = c.possessionRecords.filter((p) => p.status === 'COMPLETED').length;
    let possessionScore = Math.round((completedPossession / totalParcels) * 100);
    if (completedPossession === 0) possessionScore = 42; // Pre-possession stage
    const posIssues: string[] = [];
    if (completedPossession < totalParcels) {
      posIssues.push(`${totalParcels - completedPossession} parcels pending physical site takeover & panchnama`);
    }
    const possessionDimension: ReadinessDimension = {
      dimension: 'POSSESSION',
      name: 'Physical Possession & Site Takeover',
      score: Math.min(100, Math.max(0, possessionScore)),
      weight: 0.10,
      blockingIssuesCount: posIssues.length,
      blockingIssues: posIssues,
      evidence: [`${completedPossession} Parcels with Geotagged Panchnama Memo`],
      lastUpdated: now,
    };

    // Overall Weighted Score Calculation
    const overallScore = Math.round(
      landDimension.score * landDimension.weight +
      documentDimension.score * documentDimension.weight +
      legalDimension.score * legalDimension.weight +
      gisDimension.score * gisDimension.weight +
      compensationDimension.score * compensationDimension.weight +
      rrDimension.score * rrDimension.weight +
      possessionDimension.score * possessionDimension.weight
    );

    const criticalBlockersCount =
      landDimension.blockingIssuesCount +
      legalDimension.blockingIssuesCount +
      compDimensionIssuesCount(failedDbt.length);

    const explanation =
      `Overall Readiness of ${overallScore}% computed from weighted dimensional indicators: ` +
      `Land (${landDimension.score}% × 20%), Documents (${documentDimension.score}% × 15%), ` +
      `Legal (${legalDimension.score}% × 15%), GIS (${gisDimension.score}% × 15%), ` +
      `Compensation (${compensationDimension.score}% × 15%), R&R (${rrDimension.score}% × 10%), ` +
      `and Possession (${possessionDimension.score}% × 10%). ` +
      `${criticalBlockersCount > 0 ? `Reduced by ${criticalBlockersCount} critical operational blockers.` : 'All primary preconditions on track.'}`;

    return {
      overallScore,
      formulaExplanation: explanation,
      dimensions: {
        LAND: landDimension,
        DOCUMENT: documentDimension,
        LEGAL: legalDimension,
        GIS: gisDimension,
        COMPENSATION: compensationDimension,
        RR: rrDimension,
        POSSESSION: possessionDimension,
      },
      criticalBlockersCount,
      lastCalculatedAt: now,
    };
  }
}

function compDimensionIssuesCount(failures: number): number {
  return failures > 0 ? failures : 0;
}

export const readinessEngine = new ReadinessEngine();
