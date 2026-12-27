// ============================================================================
// BHUMI-SETU — BACKEND-CONTROLLED CASE STATE MACHINE
// Statutory 16-Stage Acquisition Pipeline with Atomic Transitions & Audit Trail
// ============================================================================

import {
  AcquisitionCase,
  AcquisitionStage,
  StageStatus,
  CaseTimelineEvent,
  CaseBlocker,
} from '../../types/acquisitionCaseTypes';
import { Role } from '../../auth/types';
import { STAGE_DEFINITIONS, STAGE_ORDER } from './stageRules';
import { blockingEngine } from './blockingEngine';
import { progressEngine } from './progressEngine';
import { readinessEngine } from './readinessEngine';
import { permissionEngine } from './permissionEngine';

export interface StageTransitionResult {
  success: boolean;
  updatedCase?: AcquisitionCase;
  timelineEvent?: CaseTimelineEvent;
  error?: string;
  blockingReasons?: string[];
}

export class CaseStateMachine {
  /**
   * Check whether the acquisition case can advance to the next stage
   */
  public canAdvance(
    c: AcquisitionCase,
    actorRole: Role
  ): { allowed: boolean; nextStage?: AcquisitionStage; reasons: string[] } {
    const currentIndex = STAGE_ORDER.indexOf(c.currentStage);
    if (currentIndex === -1 || currentIndex >= STAGE_ORDER.length - 1) {
      return { allowed: false, reasons: ['Case is already at final statutory stage (CLOSED).'] };
    }

    const currentStage = STAGE_ORDER[currentIndex];
    const nextStage = STAGE_ORDER[currentIndex + 1];
    const currentDef = STAGE_DEFINITIONS[currentStage];
    const nextDef = STAGE_DEFINITIONS[nextStage];
    const reasons: string[] = [];

    // 1. Permission Check
    if (!permissionEngine.hasPermission(actorRole, 'workflow.advance')) {
      reasons.push(`Role ${actorRole} does not possess 'workflow.advance' authority.`);
    }

    // 2. Validate Exit Conditions of current stage
    const exitCheck = currentDef.validateExit(c);
    if (!exitCheck.satisfied) {
      reasons.push(...exitCheck.blockingReasons);
    }

    // 3. Validate Entry Conditions of next stage (under prospective completion of current stage if exit is satisfied)
    const prospectiveCase: AcquisitionCase = exitCheck.satisfied
      ? {
          ...c,
          stages: {
            ...c.stages,
            [currentStage]: {
              ...c.stages[currentStage],
              status: 'COMPLETED',
            },
          },
        }
      : c;

    const entryCheck = nextDef.validateEntry(prospectiveCase);
    if (!entryCheck.satisfied) {
      reasons.push(...entryCheck.blockingReasons);
    }

    // 4. Blocker Engine Evaluation
    const blockerCheck = blockingEngine.isStageBlocked(c, currentStage);
    if (blockerCheck.blocked) {
      reasons.push(blockerCheck.explanation);
    }

    return {
      allowed: reasons.length === 0,
      nextStage,
      reasons,
    };
  }

  /**
   * Execute atomic stage advancement with prerequisite validation and audit logging
   */
  public advanceStage(
    c: AcquisitionCase,
    actorName: string,
    actorRole: Role,
    decisionReason: string = 'Statutory milestone completed with verified evidence'
  ): StageTransitionResult {
    const check = this.canAdvance(c, actorRole);
    if (!check.allowed || !check.nextStage) {
      return {
        success: false,
        error: `Cannot advance stage from ${c.currentStage}: ${check.reasons.join(' | ')}`,
        blockingReasons: check.reasons,
      };
    }

    const now = new Date().toISOString();
    const currentStage = c.currentStage;
    const nextStage = check.nextStage;

    // Build updated stage states
    const updatedStages = { ...c.stages };

    // Mark current stage as COMPLETED
    updatedStages[currentStage] = {
      ...updatedStages[currentStage],
      status: 'COMPLETED',
      completedAt: now,
      decision: 'APPROVED_AND_ADVANCED',
      decisionReason,
      decidedBy: `${actorName} (${actorRole})`,
      decidedAt: now,
    };

    // Mark next stage as IN_PROGRESS
    const nextDue = new Date(Date.now() + STAGE_DEFINITIONS[nextStage].slaDays * 24 * 60 * 60 * 1000).toISOString();
    updatedStages[nextStage] = {
      ...updatedStages[nextStage],
      status: 'IN_PROGRESS',
      startedAt: now,
      dueAt: nextDue,
    };

    // Preliminary updated case
    let updatedCase: AcquisitionCase = {
      ...c,
      currentStage: nextStage,
      stageStatus: 'IN_PROGRESS',
      stages: updatedStages,
      updatedAt: now,
    };

    // Recompute dual progress
    const progress = progressEngine.computeProgress(updatedCase);
    updatedCase.stageProgressPct = progress.stageProgressPct;
    updatedCase.operationalProgressPct = progress.operationalProgressPct;

    // Recompute readiness
    updatedCase.readinessScore = readinessEngine.computeProjectReadiness(updatedCase);

    // Timeline event
    const eventSha = this.generateSha256Hash(
      `${c.id}:${currentStage}:${nextStage}:${now}:${actorName}`
    );
    const timelineEvent: CaseTimelineEvent = {
      id: `EVT-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      caseId: c.id,
      timestamp: now,
      title: `Stage Advanced: ${STAGE_DEFINITIONS[nextStage].name}`,
      description: `Transitioned from ${STAGE_DEFINITIONS[currentStage].name} to ${STAGE_DEFINITIONS[nextStage].name}. Reason: ${decisionReason}`,
      actorName,
      actorRole,
      stage: nextStage,
      eventType: 'STAGE_ADVANCED',
      isDemo: c.isDemo,
      sha256Hash: eventSha,
    };

    return {
      success: true,
      updatedCase,
      timelineEvent,
    };
  }

  /**
   * Resolve a specific CaseBlocker with evidence
   */
  public resolveBlocker(
    c: AcquisitionCase,
    blockerId: string,
    actorName: string,
    actorRole: Role,
    proofDocumentId: string
  ): { success: boolean; updatedCase?: AcquisitionCase; error?: string } {
    const blockerIndex = c.blockers.findIndex((b) => b.blockerId === blockerId);
    if (blockerIndex === -1) {
      return { success: false, error: `Blocker ${blockerId} not found.` };
    }

    const now = new Date().toISOString();
    const updatedBlockers = [...c.blockers];
    updatedBlockers[blockerIndex] = {
      ...updatedBlockers[blockerIndex],
      resolvedAt: now,
      resolvedBy: `${actorName} (${actorRole})`,
      resolutionProofDocumentId: proofDocumentId,
    };

    const updatedCase: AcquisitionCase = {
      ...c,
      blockers: updatedBlockers,
      updatedAt: now,
    };

    // Recalculate readiness
    updatedCase.readinessScore = readinessEngine.computeProjectReadiness(updatedCase);

    return {
      success: true,
      updatedCase,
    };
  }

  /**
   * Helper to generate a deterministic pseudo SHA-256 string for audit events
   */
  private generateSha256Hash(content: string): string {
    let hash = 0;
    for (let i = 0; i < content.length; i++) {
      const char = content.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash |= 0;
    }
    const hex = Math.abs(hash).toString(16).padStart(8, '0');
    return `sha256-${hex}b9c24e81a3d90f23b7e6c1a8`;
  }
}

export const caseStateMachine = new CaseStateMachine();
