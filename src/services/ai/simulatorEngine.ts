import { ProjectRiskPrediction, RiskLevel } from './riskEngine';

export interface SimulationIntervention {
  id: string;
  name: string;
  category: 'STAFFING' | 'DISPUTES' | 'FINANCIAL' | 'OCR' | 'HEARING';
  impactDelayReductionDays: number;
  impactRiskScoreDrop: number;
  affectedParcelsCount: number;
  affectedFamiliesCount: number;
  description: string;
}

export interface SimulationResult {
  projectId: string;
  projectName: string;
  selectedIntervention: SimulationIntervention;
  currentRiskScore: number;
  currentRiskLevel: RiskLevel;
  currentPredictedDelayDays: number;
  projectedRiskScore: number;
  projectedRiskLevel: RiskLevel;
  projectedPredictedDelayDays: number;
  daysRecovered: number;
  affectedParcels: number;
  affectedFamilies: number;
  disclaimer: string;
}

export class SimulatorEngine {
  public getAvailableInterventions(): SimulationIntervention[] {
    return [
      {
        id: 'int-01',
        name: '+10 Field Verification Officers',
        category: 'STAFFING',
        impactDelayReductionDays: 14,
        impactRiskScoreDrop: 12,
        affectedParcelsCount: 38,
        affectedFamiliesCount: 140,
        description: 'Deploy 10 additional revenue field officers to expedite ground FMB measurement verification.',
      },
      {
        id: 'int-02',
        name: '+2 Treasury Compensation Officers',
        category: 'FINANCIAL',
        impactDelayReductionDays: 18,
        impactRiskScoreDrop: 15,
        affectedParcelsCount: 43,
        affectedFamiliesCount: 180,
        description: 'Assign 2 dedicated treasury officers for bulk digital signing of compensation files.',
      },
      {
        id: 'int-03',
        name: 'Fast-track Resolution of 5 Key Objections',
        category: 'DISPUTES',
        impactDelayReductionDays: 10,
        impactRiskScoreDrop: 9,
        affectedParcelsCount: 18,
        affectedFamiliesCount: 65,
        description: 'Schedule daily hearings in Guntur Special Revenue Bench for top partition objections.',
      },
      {
        id: 'int-04',
        name: 'Accelerate Treasury Payment Approval',
        category: 'FINANCIAL',
        impactDelayReductionDays: 12,
        impactRiskScoreDrop: 10,
        affectedParcelsCount: 29,
        affectedFamiliesCount: 110,
        description: 'Bypass manual paper verification for pre-validated DigiLocker bank account certificates.',
      },
      {
        id: 'int-05',
        name: 'Resolve 14 Document OCR Area Mismatches',
        category: 'OCR',
        impactDelayReductionDays: 15,
        impactRiskScoreDrop: 11,
        affectedParcelsCount: 14,
        affectedFamiliesCount: 48,
        description: 'Re-align SIH 26018 OCR extraction parameters with 1994 Mandal Revenue Register.',
      },
      {
        id: 'int-06',
        name: 'Schedule High Court Urgency Motion Hearings',
        category: 'HEARING',
        impactDelayReductionDays: 16,
        impactRiskScoreDrop: 14,
        affectedParcelsCount: 12,
        affectedFamiliesCount: 52,
        description: 'File urgent vacation motion for 6 High Court interim stay orders in AP High Court.',
      },
    ];
  }

  public runSimulation(
    prediction: ProjectRiskPrediction,
    interventionId: string
  ): SimulationResult {
    const interventions = this.getAvailableInterventions();
    const selected = interventions.find((i) => i.id === interventionId) || interventions[0];

    const projectedRiskScore = Math.max(15, prediction.riskScore - selected.impactRiskScoreDrop);
    const projectedPredictedDelayDays = Math.max(5, prediction.predictedDelayDays - selected.impactDelayReductionDays);
    const daysRecovered = Math.max(0, prediction.predictedDelayDays - projectedPredictedDelayDays);

    let projectedRiskLevel: RiskLevel = 'LOW';
    if (projectedRiskScore >= 81) projectedRiskLevel = 'CRITICAL';
    else if (projectedRiskScore >= 61) projectedRiskLevel = 'HIGH';
    else if (projectedRiskScore >= 31) projectedRiskLevel = 'MEDIUM';

    return {
      projectId: prediction.projectId,
      projectName: prediction.projectName,
      selectedIntervention: selected,
      currentRiskScore: prediction.riskScore,
      currentRiskLevel: prediction.riskLevel,
      currentPredictedDelayDays: prediction.predictedDelayDays,
      projectedRiskScore,
      projectedRiskLevel,
      projectedPredictedDelayDays,
      daysRecovered,
      affectedParcels: selected.affectedParcelsCount,
      affectedFamilies: selected.affectedFamiliesCount,
      disclaimer: 'SIMULATION / DECISION SUPPORT: Projected outcomes are decision-support estimates. No automated government action executed.',
    };
  }
}

export const simulatorEngine = new SimulatorEngine();
