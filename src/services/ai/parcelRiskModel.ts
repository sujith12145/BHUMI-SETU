// BHUMI-SETU Parcel Risk Model

export type ParcelRiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface ParcelRiskInput {
  parcelId: string;
  ulpin: string;
  surveyNo: string;
  village: string;
  district: string;
  ownershipClarity: number;      // 0 - 100
  boundaryConfidence: number;    // 0 - 100
  litigationStatus: 'CLEARED' | 'PENDING' | 'STAY_ORDER';
  encumbranceCount: number;
  documentCompleteness: number;  // 0 - 100
  fieldVerificationStatus: 'VERIFIED' | 'PENDING' | 'REJECTED';
}

export interface ParcelRiskOutput {
  parcelId: string;
  ulpin: string;
  surveyNo: string;
  village: string;
  district: string;
  riskScore: number;             // 0 - 100
  riskLevel: ParcelRiskLevel;
  primaryRiskDrivers: string[];
  recommendedAction: string;
  calculatedAt: string;
}

class ParcelRiskModel {
  public predictParcelRisk(input: ParcelRiskInput): ParcelRiskOutput {
    let score = 20; // Base score
    const drivers: string[] = [];

    // Ownership clarity impact (up to 30 pts)
    if (input.ownershipClarity < 50) {
      score += 30;
      drivers.push(`Low Ownership Clarity (${input.ownershipClarity}%)`);
    } else if (input.ownershipClarity < 75) {
      score += 15;
      drivers.push(`Moderate Ownership Clarity (${input.ownershipClarity}%)`);
    }

    // Litigation impact (up to 25 pts)
    if (input.litigationStatus === 'STAY_ORDER') {
      score += 25;
      drivers.push('Active High Court Stay Order Injunction');
    } else if (input.litigationStatus === 'PENDING') {
      score += 15;
      drivers.push('Pending Objections in Special Revenue Tribunal');
    }

    // Encumbrance impact (up to 15 pts)
    if (input.encumbranceCount > 0) {
      score += Math.min(15, input.encumbranceCount * 7.5);
      drivers.push(`${input.encumbranceCount} Registered Encumbrances`);
    }

    // Boundary confidence impact (up to 15 pts)
    if (input.boundaryConfidence < 70) {
      score += 15;
      drivers.push(`Low Geotag Boundary Confidence (${input.boundaryConfidence}%)`);
    }

    // Field verification status (up to 15 pts)
    if (input.fieldVerificationStatus === 'PENDING') {
      score += 10;
      drivers.push('Physical Field Verification Pending');
    } else if (input.fieldVerificationStatus === 'REJECTED') {
      score += 15;
      drivers.push('Spot Verification Boundary Mismatch');
    }

    const finalScore = Math.min(99, Math.max(10, Math.round(score)));
    let riskLevel: ParcelRiskLevel = 'LOW';
    if (finalScore >= 80) riskLevel = 'CRITICAL';
    else if (finalScore >= 60) riskLevel = 'HIGH';
    else if (finalScore >= 35) riskLevel = 'MEDIUM';

    let recommendedAction = 'Verify spot field survey coordinates';
    if (input.litigationStatus === 'STAY_ORDER') {
      recommendedAction = 'Fast-track partition dispute hearing in Special Revenue Bench';
    } else if (input.ownershipClarity < 60) {
      recommendedAction = 'Conduct joint revenue hearing with heir certificate verification';
    } else if (input.fieldVerificationStatus === 'PENDING') {
      recommendedAction = 'Deploy spot field surveyor for GPS geotagging';
    }

    return {
      parcelId: input.parcelId,
      ulpin: input.ulpin,
      surveyNo: input.surveyNo,
      village: input.village,
      district: input.district,
      riskScore: finalScore,
      riskLevel,
      primaryRiskDrivers: drivers.length > 0 ? drivers : ['All attributes within normal bounds'],
      recommendedAction,
      calculatedAt: new Date().toISOString(),
    };
  }
}

export const parcelRiskModel = new ParcelRiskModel();
