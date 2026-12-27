// BHUMI-SETU Model Registry Service (MLOps & Governance Architecture)

export type ModelStatus = 'ACTIVE' | 'RETIRED' | 'CANDIDATE';

export interface PerformanceMetrics {
  accuracyPct: number;          // e.g. 91.4%
  precisionPct: number;         // e.g. 89.2%
  recallPct: number;            // e.g. 93.8%
  f1Score: number;              // e.g. 0.914
  maeDays: number;              // Mean Absolute Error in days e.g. 4.2d
  confusionMatrix: {
    truePositive: number;
    falsePositive: number;
    falseNegative: number;
    trueNegative: number;
  };
  shapTopFeatures: { feature: string; importanceScore: number }[];
}

export interface RegisteredModel {
  id: string;
  modelName: string;
  version: string;
  description: string;
  featureSet: string[];
  weightsParameters: Record<string, number>;
  trainingDate: string;
  trainingSamplesCount: number;
  metrics: PerformanceMetrics;
  status: ModelStatus;
  isAbTestActive?: boolean;
}

class ModelRegistryService {
  private models: RegisteredModel[] = [
    {
      id: 'mod-01',
      modelName: 'BHUMI-XGB-ProjectDelay',
      version: 'v4.2.1-PROD',
      description: 'XGBoost gradient boosted regressor for project-level delay forecast & 14-stage risk breakdown',
      featureSet: ['objection_count', 'active_litigation', 'comp_pending_pct', 'rr_incomplete_pct', 'doc_gaps', 'sla_breaches', 'unverified_parcels'],
      weightsParameters: { objectionWeight: 0.20, litigationWeight: 0.20, compWeight: 0.15, rrWeight: 0.15, docWeight: 0.10, slaWeight: 0.10, unverifiedWeight: 0.10 },
      trainingDate: '2026-08-15',
      trainingSamplesCount: 14280,
      status: 'ACTIVE',
      isAbTestActive: true,
      metrics: {
        accuracyPct: 91.4,
        precisionPct: 89.2,
        recallPct: 93.8,
        f1Score: 0.914,
        maeDays: 4.2,
        confusionMatrix: { truePositive: 420, falsePositive: 32, falseNegative: 28, trueNegative: 480 },
        shapTopFeatures: [
          { feature: 'Objection Count (20C)', importanceScore: 0.24 },
          { feature: 'Active Court Stays', importanceScore: 0.22 },
          { feature: 'Compensation Pending', importanceScore: 0.18 },
          { feature: 'R&R Housing Incomplete', importanceScore: 0.14 },
        ]
      }
    },
    {
      id: 'mod-02',
      modelName: 'BHUMI-RF-ParcelDispute',
      version: 'v3.1.0-STAGING',
      description: 'Random Forest classifier for parcel boundary dispute and title discrepancy probability',
      featureSet: ['ownership_clarity', 'boundary_confidence', 'litigation_status', 'encumbrance_count', 'doc_completeness'],
      weightsParameters: { n_estimators: 200, max_depth: 12, min_samples_split: 4 },
      trainingDate: '2026-07-28',
      trainingSamplesCount: 84200,
      status: 'CANDIDATE',
      isAbTestActive: false,
      metrics: {
        accuracyPct: 88.6,
        precisionPct: 86.4,
        recallPct: 91.0,
        f1Score: 0.886,
        maeDays: 5.1,
        confusionMatrix: { truePositive: 380, falsePositive: 48, falseNegative: 36, trueNegative: 440 },
        shapTopFeatures: [
          { feature: 'Litigation Stay Status', importanceScore: 0.32 },
          { feature: 'Ownership Clarity', importanceScore: 0.28 },
          { feature: 'Boundary Confidence', importanceScore: 0.21 },
        ]
      }
    },
    {
      id: 'mod-03',
      modelName: 'BHUMI-GLM-DistrictPerf',
      version: 'v2.0.0-LEGACY',
      description: 'Generalized Linear Model for district administrative throughput rating',
      featureSet: ['avg_processing_days', 'comp_disbursement_rate', 'rr_completion_rate', 'sla_compliance_rate'],
      weightsParameters: { compRateWeight: 0.25, slaWeight: 0.25, rrWeight: 0.20, timeWeight: 0.15, grievanceWeight: 0.15 },
      trainingDate: '2026-05-10',
      trainingSamplesCount: 5400,
      status: 'RETIRED',
      isAbTestActive: false,
      metrics: {
        accuracyPct: 82.5,
        precisionPct: 79.8,
        recallPct: 84.1,
        f1Score: 0.819,
        maeDays: 7.8,
        confusionMatrix: { truePositive: 310, falsePositive: 72, falseNegative: 64, trueNegative: 390 },
        shapTopFeatures: [
          { feature: 'Compensation Disbursement Rate', importanceScore: 0.35 },
          { feature: 'SLA Compliance Rate', importanceScore: 0.30 },
        ]
      }
    }
  ];

  public getAllModels(): RegisteredModel[] {
    return this.models;
  }

  public getActiveModel(): RegisteredModel {
    return this.models.find((m) => m.status === 'ACTIVE') || this.models[0];
  }

  public rollbackToModel(modelId: string): RegisteredModel | null {
    const targetModel = this.models.find((m) => m.id === modelId);
    if (!targetModel) return null;

    this.models = this.models.map((m) => {
      if (m.id === modelId) return { ...m, status: 'ACTIVE' as const };
      if (m.status === 'ACTIVE') return { ...m, status: 'RETIRED' as const };
      return m;
    });

    console.log(`[MODEL REGISTRY] Rolled back active model to: ${targetModel.modelName} (${targetModel.version})`);
    return targetModel;
  }

  public toggleAbTest(modelId: string): boolean {
    const model = this.models.find((m) => m.id === modelId);
    if (!model) return false;

    model.isAbTestActive = !model.isAbTestActive;
    return model.isAbTestActive;
  }

  public triggerRetraining(modelId: string): { success: boolean; newVersion: string; samplesUsed: number } {
    const model = this.models.find((m) => m.id === modelId);
    if (!model) return { success: false, newVersion: '', samplesUsed: 0 };

    const newSamples = model.trainingSamplesCount + 1500;
    const versionParts = model.version.replace('v', '').split('.');
    const patch = parseInt(versionParts[2] || '0') + 1;
    const newVersion = `v${versionParts[0]}.${versionParts[1]}.${patch}-PROD`;

    model.version = newVersion;
    model.trainingDate = new Date().toISOString().substring(0, 10);
    model.trainingSamplesCount = newSamples;
    model.metrics.accuracyPct = Math.min(96.8, Number((model.metrics.accuracyPct + 0.6).toFixed(1)));
    model.metrics.maeDays = Math.max(2.1, Number((model.metrics.maeDays - 0.3).toFixed(1)));

    return {
      success: true,
      newVersion,
      samplesUsed: newSamples,
    };
  }
}

export const modelRegistryService = new ModelRegistryService();
