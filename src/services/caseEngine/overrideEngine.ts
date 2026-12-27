// ============================================================================
// BHUMI-SETU — WORKFLOW OVERRIDE & EXCEPTION ENGINE
// Controlled Administrative Exceptions with Multi-Level Governance & Audit
// ============================================================================

import {
  AcquisitionCase,
  WorkflowOverrideRequest,
  CaseBlocker,
} from '../../types/acquisitionCaseTypes';
import { Role } from '../../auth/types';

export interface SubmitOverrideInput {
  caseId: string;
  blockerId: string;
  reason: string;
  evidenceDocumentId: string;
  requestedBy: string;
  requestedRole: Role;
}

export class OverrideEngine {
  /**
   * Request a formal administrative override for a blocked stage
   */
  public submitOverrideRequest(
    c: AcquisitionCase,
    input: SubmitOverrideInput
  ): { success: boolean; request?: WorkflowOverrideRequest; error?: string } {
    const blocker = c.blockers.find((b) => b.blockerId === input.blockerId);
    if (!blocker) {
      return { success: false, error: `Blocker ${input.blockerId} not found in AcquisitionCase.` };
    }

    if (!input.reason || input.reason.trim().length < 15) {
      return { success: false, error: 'A detailed administrative justification (minimum 15 characters) is required.' };
    }

    if (!input.evidenceDocumentId) {
      return { success: false, error: 'Documentary evidence reference must be provided for exception review.' };
    }

    // Determine required approver role
    let approverRole: Role = 'DISTRICT_AUTHORITY';
    if (blocker.severity === 'CRITICAL') {
      approverRole = 'STATE_ADMIN';
    }

    const overrideRequest: WorkflowOverrideRequest = {
      id: `OVR-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      caseId: c.id,
      stage: blocker.stage,
      blockerId: blocker.blockerId,
      reason: input.reason.trim(),
      evidenceDocumentId: input.evidenceDocumentId,
      requestedBy: input.requestedBy,
      requestedRole: input.requestedRole,
      requestedAt: new Date().toISOString(),
      approverRole,
      status: 'PENDING_APPROVAL',
    };

    return { success: true, request: overrideRequest };
  }

  /**
   * Review and approve/reject an override request
   */
  public reviewOverrideRequest(
    c: AcquisitionCase,
    requestId: string,
    decision: 'APPROVED' | 'REJECTED',
    reviewerName: string,
    reviewerRole: Role,
    rejectionReason?: string
  ): { success: boolean; updatedCase?: AcquisitionCase; error?: string } {
    const reqIndex = c.overrides.findIndex((r) => r.id === requestId);
    if (reqIndex === -1) {
      return { success: false, error: `Override request ${requestId} not found.` };
    }

    const req = c.overrides[reqIndex];
    if (req.status !== 'PENDING_APPROVAL') {
      return { success: false, error: `Request is already ${req.status}. Cannot re-adjudicate.` };
    }

    // Authorization check
    if (reviewerRole !== req.approverRole && reviewerRole !== 'CENTRAL_MINISTRY' && reviewerRole !== 'STATE_ADMIN') {
      return {
        success: false,
        error: `Insufficient authority. This override requires review by ${req.approverRole} or higher.`,
      };
    }

    const now = new Date().toISOString();
    const updatedOverrides = [...c.overrides];
    updatedOverrides[reqIndex] = {
      ...req,
      status: decision,
      approvedBy: reviewerName,
      approvedAt: now,
      rejectionReason: decision === 'REJECTED' ? rejectionReason : undefined,
    };

    let updatedBlockers = [...c.blockers];
    if (decision === 'APPROVED') {
      // Mark the corresponding blocker as resolved/overridden
      updatedBlockers = updatedBlockers.map((b) => {
        if (b.blockerId === req.blockerId) {
          return {
            ...b,
            resolvedAt: now,
            resolvedBy: `${reviewerName} (${reviewerRole}) [OVERRIDE APPROVAL: ${req.id}]`,
            resolutionProofDocumentId: req.evidenceDocumentId,
          };
        }
        return b;
      });
    }

    const updatedCase: AcquisitionCase = {
      ...c,
      blockers: updatedBlockers,
      overrides: updatedOverrides,
      updatedAt: now,
    };

    return { success: true, updatedCase };
  }
}

export const overrideEngine = new OverrideEngine();
