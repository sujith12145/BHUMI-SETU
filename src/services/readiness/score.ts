// ============================================================================
// BHUMI-SETU ACQUISITION READINESS SCORE ENGINE
// ============================================================================
// Computes weighted score (0-100) based on statutory pre-conditions:
// 1. OWNERSHIP CLARITY (25%)
// 2. LEGAL CLEARANCE (20%)
// 3. PARCEL-DATA COMPLETENESS (20%)
// 4. COMPENSATION READINESS (15%)
// 5. R&R READINESS (10%)
// 6. FIELD VERIFICATION (10%)
// ============================================================================

export type ReadinessLevel =
  | 'CRITICAL_BLOCKERS'
  | 'NOT_READY'
  | 'PARTIALLY_READY'
  | 'HIGHLY_READY'
  | 'READY_TO_PROCEED';

export interface ReadinessBreakdown {
  ownership: number;    // 0-100 (25% Weight)
  legal: number;        // 0-100 (20% Weight)
  data: number;         // 0-100 (20% Weight)
  compensation: number; // 0-100 (15% Weight)
  rr: number;           // 0-100 (10% Weight)
  field: number;        // 0-100 (10% Weight)
}

export interface BlockingIssue {
  id: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  title: string;
  description: string;
  category: keyof ReadinessBreakdown;
  impactScore: number;
}

export interface ProjectReadinessResult {
  projectId: string;
  projectName: string;
  projectCode: string;
  district: string;
  state: string;
  score: number; // 0-100 weighted
  level: ReadinessLevel;
  levelLabel: string;
  badgeColorClass: string;
  progressColorClass: string;
  breakdown: ReadinessBreakdown;
  blockingIssues: BlockingIssue[];
  recommendations: string[];
  lastCalculatedAt: string;
}

export const readinessScoreEngine = {
  /**
   * Compute comprehensive Acquisition Readiness Score for a project
   */
  computeProjectReadiness(projectId: string): ProjectReadinessResult {
    // Project-specific metrics lookup (Mocked with statutory fidelity)
    let breakdown: ReadinessBreakdown = {
      ownership: 85,
      legal: 60,
      data: 78,
      compensation: 65,
      rr: 40,
      field: 55,
    };

    let projectName = 'NH-48 Corridor Expansion (Guntur Sector)';
    let projectCode = 'NHAI-AP-NH48';
    let district = 'Guntur';
    let state = 'Andhra Pradesh';

    if (projectId === 'proj-pune-ring') {
      projectName = 'Pune Outer Ring Road Expressway';
      projectCode = 'MSRDC-PUNE-RING';
      district = 'Pune';
      state = 'Maharashtra';
      breakdown = { ownership: 90, legal: 85, data: 92, compensation: 80, rr: 75, field: 88 };
    } else if (projectId === 'proj-bsrp-01') {
      projectName = 'Bengaluru Suburban Rail Project (K-RIDE)';
      projectCode = 'GOK-KRIDE-BSRP';
      district = 'Bengaluru Urban';
      state = 'Karnataka';
      breakdown = { ownership: 70, legal: 50, data: 65, compensation: 45, rr: 30, field: 40 };
    } else if (projectId === 'proj-amaravati') {
      projectName = 'Amaravati Capital City Seed Axis Corridor';
      projectCode = 'APCRDA-SEED-01';
      district = 'Guntur';
      state = 'Andhra Pradesh';
      breakdown = { ownership: 95, legal: 90, data: 94, compensation: 90, rr: 85, field: 92 };
    }

    // Weighted Formula calculation:
    // Ownership: 25%, Legal: 20%, Data: 20%, Compensation: 15%, R&R: 10%, Field: 10%
    const score = Math.round(
      breakdown.ownership * 0.25 +
      breakdown.legal * 0.20 +
      breakdown.data * 0.20 +
      breakdown.compensation * 0.15 +
      breakdown.rr * 0.10 +
      breakdown.field * 0.10
    );

    // Classify Readiness Level
    let level: ReadinessLevel = 'PARTIALLY_READY';
    let levelLabel = 'PARTIALLY READY';
    let badgeColorClass = 'bg-amber-950 text-amber-300 border-amber-800';
    let progressColorClass = 'bg-amber-500';

    if (score >= 90) {
      level = 'READY_TO_PROCEED';
      levelLabel = 'READY TO PROCEED';
      badgeColorClass = 'bg-emerald-950 text-emerald-300 border-emerald-800';
      progressColorClass = 'bg-emerald-500';
    } else if (score >= 75) {
      level = 'HIGHLY_READY';
      levelLabel = 'HIGHLY READY';
      badgeColorClass = 'bg-blue-950 text-blue-300 border-blue-800';
      progressColorClass = 'bg-blue-500';
    } else if (score >= 50) {
      level = 'PARTIALLY_READY';
      levelLabel = 'PARTIALLY READY';
      badgeColorClass = 'bg-amber-950 text-amber-300 border-amber-800';
      progressColorClass = 'bg-amber-500';
    } else if (score >= 30) {
      level = 'NOT_READY';
      levelLabel = 'NOT READY';
      badgeColorClass = 'bg-orange-950 text-orange-300 border-orange-800';
      progressColorClass = 'bg-orange-500';
    } else {
      level = 'CRITICAL_BLOCKERS';
      levelLabel = 'CRITICAL BLOCKERS';
      badgeColorClass = 'bg-red-950 text-red-300 border-red-800';
      progressColorClass = 'bg-red-500';
    }

    // Generate Blocking Issues (🔴 / 🟠)
    const blockingIssues: BlockingIssue[] = [];
    if (breakdown.ownership < 90) {
      blockingIssues.push({
        id: 'block-01',
        severity: 'CRITICAL',
        title: '3 parcels with title ownership disputes',
        description: 'Parcels 128/2A, 128/2B & 142/7 have partition claims pending in Guntur Tribunal.',
        category: 'ownership',
        impactScore: 15,
      });
    }
    if (breakdown.legal < 75) {
      blockingIssues.push({
        id: 'block-02',
        severity: 'HIGH',
        title: '2 active High Court stay orders / injunctions',
        description: 'Writ petitions WP 1042/2025 and WP 1189/2025 filed by agricultural landholders.',
        category: 'legal',
        impactScore: 20,
      });
    }
    if (breakdown.rr < 60) {
      blockingIssues.push({
        id: 'block-03',
        severity: 'HIGH',
        title: 'R&R layout plan not approved by Gram Sabha',
        description: 'Resettlement housing layout for 124 affected families pending Gram Sabha certification.',
        category: 'rr',
        impactScore: 10,
      });
    }
    if (breakdown.field < 70) {
      blockingIssues.push({
        id: 'block-04',
        severity: 'MEDIUM',
        title: '12 parcels pending field inspection verification',
        description: 'GPS boundary photo evidence missing for Tadikonda village sector.',
        category: 'field',
        impactScore: 8,
      });
    }

    // Generate Actionable Recommendations
    const recommendations: string[] = [
      '1. Resolve ownership disputes for 3 parcels via Special Revenue Bench.',
      '2. File vacate motion for 2 High Court stay orders (WP 1042/2025).',
      '3. Obtain Gram Sabha certification for R&R housing allotment plan.',
      '4. Complete field verification and GPS photo capture for 12 remaining parcels.',
      '5. Sanction ₹4.8 Cr compensation disbursement backlog in treasury cell.',
    ];

    return {
      projectId,
      projectName,
      projectCode,
      district,
      state,
      score,
      level,
      levelLabel,
      badgeColorClass,
      progressColorClass,
      breakdown,
      blockingIssues,
      recommendations,
      lastCalculatedAt: new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }),
    };
  },

  /**
   * Get all projects scored and sorted by readiness
   */
  getAllProjectsReadiness(minScore = 0): ProjectReadinessResult[] {
    const ids = ['proj-nh48', 'proj-pune-ring', 'proj-bsrp-01', 'proj-amaravati'];
    return ids
      .map((id) => this.computeProjectReadiness(id))
      .filter((res) => res.score >= minScore)
      .sort((a, b) => b.score - a.score);
  },
};
