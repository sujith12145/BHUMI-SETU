export interface RecoverySimulationInput {
  extraFieldOfficers: number;        // 2 to 10
  compClearanceRate: number;         // 10% to 100% per week
  disputeResolutionRate: number;     // 5% to 80% per month
  docThroughput: number;             // 10 to 100 docs/day
  rrApprovalThroughput: number;      // 20 to 200 families/week
}

export interface SimulationResult {
  baseDelayDays: number;
  simulatedDelayDays: number;
  daysSaved: number;
  baseCompletionDate: string;
  simulatedCompletionDate: string;
  actionPlanItems: Array<{
    title: string;
    resourceRequirement: string;
    expectedOutcome: string;
    timeSavedDays: number;
  }>;
}

export class SimulatorService {
  /**
   * Deterministic What-If Project Recovery Simulation Calculation Engine
   */
  public runSimulation(input: RecoverySimulationInput): SimulationResult {
    const baseDelayDays = 71;

    // Deterministic formula for time savings
    const officerSavings = (input.extraFieldOfficers - 2) * 4.5;
    const compSavings = Math.round((input.compClearanceRate - 20) * 0.18);
    const disputeSavings = Math.round((input.disputeResolutionRate - 10) * 0.22);
    const docSavings = Math.round((input.docThroughput - 15) * 0.12);
    const rrSavings = Math.round((input.rrApprovalThroughput - 30) * 0.08);

    const totalDaysSaved = Math.min(
      58,
      Math.max(0, Math.round(officerSavings + compSavings + disputeSavings + docSavings + rrSavings))
    );

    const simulatedDelayDays = Math.max(12, baseDelayDays - totalDaysSaved);

    const actionPlanItems = [
      {
        title: `Deploy ${input.extraFieldOfficers} Field Survey Officers`,
        resourceRequirement: `${input.extraFieldOfficers} Field Engineers assigned to Tadikonda Mandal`,
        expectedOutcome: 'Accelerates spot boundary measurements & verification',
        timeSavedDays: Math.round(officerSavings),
      },
      {
        title: `Accelerate Compensation Clearance to ${input.compClearanceRate}% / week`,
        resourceRequirement: 'Automated PFMS bulk approval queue active',
        expectedOutcome: 'Clears ₹219 Cr pending treasury sanction backlog',
        timeSavedDays: compSavings,
      },
      {
        title: `Fast-track Legal Dispute Resolution to ${input.disputeResolutionRate}% / month`,
        resourceRequirement: 'Special Revenue Tribunal Bench established',
        expectedOutcome: 'Resolves 18 partition stay orders in Guntur Tribunal',
        timeSavedDays: disputeSavings,
      },
      {
        title: `Increase Document Verification Throughput to ${input.docThroughput} docs/day`,
        resourceRequirement: 'PaddleOCR automated diff verification pipeline',
        expectedOutcome: 'Resolves 0.36a area discrepancy backlogs',
        timeSavedDays: docSavings,
      },
    ];

    return {
      baseDelayDays,
      simulatedDelayDays,
      daysSaved: totalDaysSaved,
      baseCompletionDate: '31 Dec 2026',
      simulatedCompletionDate: '03 Dec 2026',
      actionPlanItems,
    };
  }
}

export const simulatorService = new SimulatorService();
