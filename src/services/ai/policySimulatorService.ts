// BHUMI-SETU What-If Policy Simulator & Bottleneck Analyzer Engine

export interface PolicyLeverConfig {
  compensationStaffIncreasePct: number; // e.g. 20 (+20% staff)
  automateDocVerification: boolean;     // e.g. true
  expediteDisputeResolution: boolean;   // e.g. true
  rrBudgetIncreasePct: number;           // e.g. 25 (+25% budget)
}

export interface SimulationResult {
  leverId: string;
  leverName: string;
  currentState: {
    riskScore: number;
    predictedDelayDays: number;
    pendingBacklogCount: number;
    compDisbursementPct: number;
  };
  projectedState: {
    riskScore: number;
    predictedDelayDays: number;
    pendingBacklogCount: number;
    compDisbursementPct: number;
  };
  daysSaved: number;
  costImpactCr: number;
  riskReductionPct: number;
  affectedParcelsCount: number;
  affectedFamiliesCount: number;
}

export interface BottleneckAnalysis {
  mostDelayedStage: {
    stageCode: string;
    stageName: string;
    avgDelayDays: number;
    primaryCause: string;
  };
  mostCommonBlocker: {
    blockerName: string;
    affectedProjectsCount: number;
    financialLockupCr: number;
  };
  worstPerformingDistrict: {
    districtName: string;
    stateName: string;
    riskScore: number;
    delayDays: number;
  };
  slowestApprovalAuthority: {
    authorityName: string;
    avgApprovalTimeDays: number;
    slaVarianceDays: number;
  };
  mostDisputedParcelType: {
    parcelType: string;
    disputeSharePct: number;
    avgDisputeResolutionDays: number;
  };
}

export interface PolicyRecommendation {
  id: string;
  category: 'STAFFING' | 'AUTOMATION' | 'WORKFLOW' | 'DISPUTE_RESOLUTION';
  title: string;
  recommendationText: string;
  targetEntity: string;
  expectedDelayReductionDays: number;
  expectedCostImpactCr: number;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM';
}

class PolicySimulatorService {
  public runWhatIfSimulation(currentRiskScore: number, currentDelayDays: number, levers: PolicyLeverConfig): SimulationResult[] {
    const results: SimulationResult[] = [];

    // Lever 1: Staffing Increase (+X% Compensation Officers)
    if (levers.compensationStaffIncreasePct > 0) {
      const saved = Math.round(currentDelayDays * (levers.compensationStaffIncreasePct / 100) * 0.45);
      const projScore = Math.max(15, Math.round(currentRiskScore * (1 - (levers.compensationStaffIncreasePct / 100) * 0.22)));
      results.push({
        leverId: 'lever-staffing',
        leverName: `Increase Compensation Staff by +${levers.compensationStaffIncreasePct}%`,
        currentState: { riskScore: currentRiskScore, predictedDelayDays: currentDelayDays, pendingBacklogCount: 43, compDisbursementPct: 28 },
        projectedState: { riskScore: projScore, predictedDelayDays: currentDelayDays - saved, pendingBacklogCount: 12, compDisbursementPct: 88 },
        daysSaved: saved,
        costImpactCr: Number(((levers.compensationStaffIncreasePct * 0.15)).toFixed(2)),
        riskReductionPct: Math.round(((currentRiskScore - projScore) / currentRiskScore) * 100),
        affectedParcelsCount: 142,
        affectedFamiliesCount: 310,
      });
    }

    // Lever 2: Automate Document Verification (AI OCR)
    if (levers.automateDocVerification) {
      const saved = 14;
      const projScore = Math.max(15, currentRiskScore - 18);
      results.push({
        leverId: 'lever-automation',
        leverName: 'Automate Document Verification (AI Cadastral OCR)',
        currentState: { riskScore: currentRiskScore, predictedDelayDays: currentDelayDays, pendingBacklogCount: 14, compDisbursementPct: 28 },
        projectedState: { riskScore: projScore, predictedDelayDays: Math.max(0, currentDelayDays - saved), pendingBacklogCount: 2, compDisbursementPct: 45 },
        daysSaved: saved,
        costImpactCr: 0.45,
        riskReductionPct: Math.round(((currentRiskScore - projScore) / currentRiskScore) * 100),
        affectedParcelsCount: 384,
        affectedFamiliesCount: 620,
      });
    }

    // Lever 3: Expedite Dispute Resolution
    if (levers.expediteDisputeResolution) {
      const saved = 21;
      const projScore = Math.max(15, currentRiskScore - 26);
      results.push({
        leverId: 'lever-dispute',
        leverName: 'Expedite Dispute Resolution (Special Revenue Bench Hearings)',
        currentState: { riskScore: currentRiskScore, predictedDelayDays: currentDelayDays, pendingBacklogCount: 18, compDisbursementPct: 28 },
        projectedState: { riskScore: projScore, predictedDelayDays: Math.max(0, currentDelayDays - saved), pendingBacklogCount: 4, compDisbursementPct: 52 },
        daysSaved: saved,
        costImpactCr: 1.20,
        riskReductionPct: Math.round(((currentRiskScore - projScore) / currentRiskScore) * 100),
        affectedParcelsCount: 18,
        affectedFamiliesCount: 145,
      });
    }

    // Lever 4: Increase R&R Budget
    if (levers.rrBudgetIncreasePct > 0) {
      const saved = Math.round(12 * (levers.rrBudgetIncreasePct / 20));
      const projScore = Math.max(15, currentRiskScore - 14);
      results.push({
        leverId: 'lever-rr-budget',
        leverName: `Increase R&R Settlement Budget by +${levers.rrBudgetIncreasePct}%`,
        currentState: { riskScore: currentRiskScore, predictedDelayDays: currentDelayDays, pendingBacklogCount: 2, compDisbursementPct: 28 },
        projectedState: { riskScore: projScore, predictedDelayDays: Math.max(0, currentDelayDays - saved), pendingBacklogCount: 0, compDisbursementPct: 75 },
        daysSaved: saved,
        costImpactCr: Number(((levers.rrBudgetIncreasePct * 0.48)).toFixed(2)),
        riskReductionPct: Math.round(((currentRiskScore - projScore) / currentRiskScore) * 100),
        affectedParcelsCount: 94,
        affectedFamiliesCount: 420,
      });
    }

    return results;
  }

  public getBottleneckAnalysis(): BottleneckAnalysis {
    return {
      mostDelayedStage: {
        stageCode: 'STG-11',
        stageName: '11. Compensation Disbursement',
        avgDelayDays: 21,
        primaryCause: '₹4.8 Cr Treasury digital signature pending Collector approval',
      },
      mostCommonBlocker: {
        blockerName: 'Title Partition Disputes (Section 20C Objections)',
        affectedProjectsCount: 14,
        financialLockupCr: 18.4,
      },
      worstPerformingDistrict: {
        districtName: 'Guntur District',
        stateName: 'Andhra Pradesh',
        riskScore: 84,
        delayDays: 47,
      },
      slowestApprovalAuthority: {
        authorityName: 'District Special Revenue Bench Tribunal',
        avgApprovalTimeDays: 48,
        slaVarianceDays: 24,
      },
      mostDisputedParcelType: {
        parcelType: 'Joint Family Partitioned Agricultural Land',
        disputeSharePct: 64.2,
        avgDisputeResolutionDays: 68,
      },
    };
  }

  public generatePolicyRecommendations(): PolicyRecommendation[] {
    return [
      {
        id: 'rec-01',
        category: 'STAFFING',
        title: 'Prioritize Guntur District for Additional Revenue Staff',
        recommendationText: 'Deploy 4 additional Land Acquisition Officers to Guntur District to clear 43 pending treasury compensation files.',
        targetEntity: 'Guntur District Authority',
        expectedDelayReductionDays: 16,
        expectedCostImpactCr: 0.35,
        priority: 'CRITICAL',
      },
      {
        id: 'rec-02',
        category: 'AUTOMATION',
        title: 'Automate Deed Scans with AI Cadastral OCR Verification',
        recommendationText: 'Implement automated 15-field document extraction to resolve 14 cadastral area discrepancies before Section 20A publication.',
        targetEntity: 'State Land Records Department',
        expectedDelayReductionDays: 14,
        expectedCostImpactCr: 0.45,
        priority: 'HIGH',
      },
      {
        id: 'rec-03',
        category: 'WORKFLOW',
        title: 'Streamline Collector Special Bench Quorum Approval Step',
        recommendationText: 'Establish daily tribunal hearings to resolve 18 partition disputes within a 14-day SLA target window.',
        targetEntity: 'District Collectorate Tribunal',
        expectedDelayReductionDays: 21,
        expectedCostImpactCr: 0.20,
        priority: 'CRITICAL',
      },
      {
        id: 'rec-04',
        category: 'DISPUTE_RESOLUTION',
        title: 'Focus on Joint Family Partitioned Parcels for Fast-Track Settlement',
        recommendationText: 'Set up expedited mediation benches specifically targeting joint agricultural partition disputes representing 64.2% of all delays.',
        targetEntity: 'State Revenue Special Tribunal',
        expectedDelayReductionDays: 18,
        expectedCostImpactCr: 0.60,
        priority: 'HIGH',
      },
    ];
  }
}

export const policySimulatorService = new PolicySimulatorService();
