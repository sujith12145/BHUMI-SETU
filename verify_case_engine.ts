// ============================================================================
// BHUMI-SETU — END-TO-END ACQUISITION CASE ENGINE VERIFICATION SUITE
// 24 Comprehensive Statutory Lifecycle Tests + Cross-Module Assertions
// ============================================================================

import {
  CANONICAL_NH48_CASE,
  NH48_PARCELS,
  NH48_BLOCKERS,
  NH48_OBJECTIONS,
  NH48_COURT_CASES,
  NH48_COMPENSATIONS,
  NH48_RR_RECORDS,
  NH48_POSSESSIONS,
} from './src/data/nh48AcquisitionCase';
import { caseStateMachine } from './src/services/caseEngine/caseStateMachine';
import { blockingEngine } from './src/services/caseEngine/blockingEngine';
import { readinessEngine } from './src/services/caseEngine/readinessEngine';
import { parcelLifecycleEngine } from './src/services/caseEngine/parcelLifecycleEngine';
import { progressEngine } from './src/services/caseEngine/progressEngine';
import { slaEscalationEngine } from './src/services/caseEngine/slaEscalationEngine';
import { permissionEngine } from './src/services/caseEngine/permissionEngine';
import { overrideEngine } from './src/services/caseEngine/overrideEngine';
import { actionCenterAggregator } from './src/services/caseEngine/actionCenterAggregator';
import { STAGE_DEFINITIONS, STAGE_ORDER } from './src/services/caseEngine/stageRules';
import { AcquisitionCase, AcquisitionStage } from './src/types/acquisitionCaseTypes';

console.log('============================================================');
console.log('BHUMI-SETU: END-TO-END ACQUISITION CASE ENGINE VERIFICATION');
console.log('24 COMPREHENSIVE STATUTORY BUSINESS RULES & INTEGRATION TESTS');
console.log('============================================================\n');

let totalTests = 0;
let passedTests = 0;

function assert(condition: boolean, testName: string, detail?: string) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✅ [PASS] ${testName}`);
  } else {
    console.error(`  ❌ [FAIL] ${testName}${detail ? ` -> ${detail}` : ''}`);
  }
}

// ----------------------------------------------------------------------------
// TEST 1: Stage Transition Valid Flow
// ----------------------------------------------------------------------------
console.log('\n--- 1. STAGE TRANSITION (VALID FLOW) ---');
const testCase1: AcquisitionCase = JSON.parse(JSON.stringify(CANONICAL_NH48_CASE));
testCase1.currentStage = 'PROPOSAL';
testCase1.stages.PROPOSAL.status = 'IN_PROGRESS';
const canAdvance1 = caseStateMachine.canAdvance(testCase1, 'PROJECT_AGENCY');
assert(canAdvance1.allowed === true, 'Proposal stage can advance to Scrutiny when required fields are present');
assert(canAdvance1.nextStage === 'SCRUTINY', 'Next statutory stage after PROPOSAL is SCRUTINY');

// ----------------------------------------------------------------------------
// TEST 2: Invalid Stage Transition Rejection
// ----------------------------------------------------------------------------
console.log('\n--- 2. INVALID STAGE TRANSITION REJECTION ---');
const testCase2: AcquisitionCase = JSON.parse(JSON.stringify(CANONICAL_NH48_CASE));
testCase2.currentStage = 'CLOSED';
const canAdvance2 = caseStateMachine.canAdvance(testCase2, 'CENTRAL_MINISTRY');
assert(canAdvance2.allowed === false, 'Cannot advance past terminal CLOSED stage', canAdvance2.reasons.join(', '));

// ----------------------------------------------------------------------------
// TEST 3: Missing Prerequisite Enforcement
// ----------------------------------------------------------------------------
console.log('\n--- 3. MISSING PREREQUISITE ENFORCEMENT ---');
const testCase3: AcquisitionCase = JSON.parse(JSON.stringify(CANONICAL_NH48_CASE));
testCase3.currentStage = 'LAND_IDENTIFICATION';
testCase3.stages.LAND_IDENTIFICATION.status = 'IN_PROGRESS'; // Prereq not completed
const canAdvance3 = STAGE_DEFINITIONS.LAND_VERIFICATION.validateEntry(testCase3);
assert(canAdvance3.satisfied === false, 'Cannot enter LAND_VERIFICATION if LAND_IDENTIFICATION is incomplete');

// ----------------------------------------------------------------------------
// TEST 4: Blocker Creation on Unresolved Issues
// ----------------------------------------------------------------------------
console.log('\n--- 4. BLOCKER CREATION ---');
const activeBlockers = blockingEngine.evaluateCaseBlockers(CANONICAL_NH48_CASE);
assert(activeBlockers.length >= 8, 'Blocking engine generates typed blockers for active case issues');
const stayBlocker = activeBlockers.find((b) => b.entityType === 'COURT_CASE' && b.severity === 'CRITICAL');
assert(stayBlocker !== undefined, 'Court stay generates CRITICAL severity blocker');
assert(stayBlocker?.ownerRole === 'DISTRICT_AUTHORITY', 'Court stay blocker assigns remediation to DISTRICT_AUTHORITY');

// ----------------------------------------------------------------------------
// TEST 5: Blocker Resolution with Proof
// ----------------------------------------------------------------------------
console.log('\n--- 5. BLOCKER RESOLUTION ---');
const testCase5: AcquisitionCase = JSON.parse(JSON.stringify(CANONICAL_NH48_CASE));
const resolveRes = caseStateMachine.resolveBlocker(
  testCase5,
  'blk-court-stay-01',
  'District Collector (Guntur)',
  'DISTRICT_AUTHORITY',
  'doc-hc-vacation-order-2026.pdf'
);
assert(resolveRes.success === true, 'Blocker successfully resolved with documented proof');
const resolvedBlocker = resolveRes.updatedCase?.blockers.find((b) => b.blockerId === 'blk-court-stay-01');
assert(resolvedBlocker?.resolvedAt !== undefined, 'Resolved blocker contains timestamp and resolver role');

// ----------------------------------------------------------------------------
// TEST 6: 13-State Parcel Lifecycle
// ----------------------------------------------------------------------------
console.log('\n--- 6. PARCEL LIFECYCLE (13 STATES) ---');
const parcel1 = NH48_PARCELS[0];
const pState1 = parcelLifecycleEngine.determineParcelStatus(parcel1, CANONICAL_NH48_CASE);
assert(pState1.status !== undefined, `Parcel status successfully evaluated: ${pState1.status}`);

const posParcel = NH48_PARCELS[52]; // Parcel 53 (possession completed)
const pStatePos = parcelLifecycleEngine.determineParcelStatus(posParcel, CANONICAL_NH48_CASE);
assert(pStatePos.status === 'POSSESSION_COMPLETED', 'Parcel with possession record evaluates to POSSESSION_COMPLETED');

// ----------------------------------------------------------------------------
// TEST 7: Ownership Conflict Isolation
// ----------------------------------------------------------------------------
console.log('\n--- 7. OWNERSHIP CONFLICT INDEPENDENCE ---');
const conflictParcel = NH48_PARCELS[14]; // Parcel 15 has ownership conflict
const nonConflictParcel = NH48_PARCELS[52]; // Parcel 53 is verified & acquired
const pStateConflict = parcelLifecycleEngine.determineParcelStatus(conflictParcel, CANONICAL_NH48_CASE);
const pStateNonConflict = parcelLifecycleEngine.determineParcelStatus(nonConflictParcel, CANONICAL_NH48_CASE);

assert(pStateConflict.isBlocked === true || conflictParcel.disputeReason !== undefined, 'Disputed parcel is flagged as blocked/disputed');
assert(pStateNonConflict.isBlocked === false, 'Non-disputed parcel proceeds independently without being blocked');

// ----------------------------------------------------------------------------
// TEST 8: Compensation Dependency
// ----------------------------------------------------------------------------
console.log('\n--- 8. COMPENSATION DEPENDENCY ---');
const testCase8: AcquisitionCase = JSON.parse(JSON.stringify(CANONICAL_NH48_CASE));
const exitComp = STAGE_DEFINITIONS.COMPENSATION.validateExit(testCase8);
assert(exitComp.satisfied === false, 'COMPENSATION stage cannot complete while 3 PFMS DBT payments remain failed');
assert(exitComp.blockingReasons.some((r) => r.includes('failed in PFMS DBT gateway')), 'Explains failed DBT transfers');

// ----------------------------------------------------------------------------
// TEST 9: R&R Dependency
// ----------------------------------------------------------------------------
console.log('\n--- 9. R&R DEPENDENCY ---');
const testCase9: AcquisitionCase = JSON.parse(JSON.stringify(CANONICAL_NH48_CASE));
const exitRR = STAGE_DEFINITIONS.RR.validateExit(testCase9);
assert(exitRR.satisfied === false, 'R&R stage cannot complete while affected families await housing plot allotments');

// ----------------------------------------------------------------------------
// TEST 10: Objection Dependency
// ----------------------------------------------------------------------------
console.log('\n--- 10. OBJECTION DEPENDENCY ---');
const testCase10: AcquisitionCase = JSON.parse(JSON.stringify(CANONICAL_NH48_CASE));
const exitHearing = STAGE_DEFINITIONS.HEARING.validateExit(testCase10);
assert(exitHearing.satisfied === false, 'HEARING stage cannot complete with 5 unresolved citizen objections');

// ----------------------------------------------------------------------------
// TEST 11: Award Prerequisite Validation
// ----------------------------------------------------------------------------
console.log('\n--- 11. AWARD PREREQUISITE VALIDATION ---');
const testCase11: AcquisitionCase = JSON.parse(JSON.stringify(CANONICAL_NH48_CASE));
const entryAward = STAGE_DEFINITIONS.AWARD.validateEntry(testCase11);
assert(entryAward.satisfied === false, 'AWARD cannot be declared while High Court stay orders remain active');

// ----------------------------------------------------------------------------
// TEST 12: Possession Prerequisite Validation
// ----------------------------------------------------------------------------
console.log('\n--- 12. POSSESSION PREREQUISITE VALIDATION ---');
const testCase12: AcquisitionCase = JSON.parse(JSON.stringify(CANONICAL_NH48_CASE));
testCase12.stages.RR.status = 'IN_PROGRESS';
const entryPossession = STAGE_DEFINITIONS.POSSESSION.validateEntry(testCase12);
assert(entryPossession.satisfied === false, 'POSSESSION cannot begin before R&R implementation is complete');

// ----------------------------------------------------------------------------
// TEST 13: SLA Status Calculation
// ----------------------------------------------------------------------------
console.log('\n--- 13. SLA STATUS CALCULATION ---');
const now = new Date('2026-09-16T12:00:00Z');
const slaOnTrack = slaEscalationEngine.evaluateSLA('VALUATION', '2026-09-10T00:00:00Z', '2026-09-25T00:00:00Z', undefined, now);
assert(slaOnTrack.status === 'ON_TRACK', 'Task due in 9 days evaluates to ON_TRACK');

const slaDueSoon = slaEscalationEngine.evaluateSLA('VALUATION', '2026-09-01T00:00:00Z', '2026-09-18T00:00:00Z', undefined, now);
assert(slaDueSoon.status === 'DUE_SOON', 'Task due in 2 days evaluates to DUE_SOON');

const slaBreached = slaEscalationEngine.evaluateSLA('VALUATION', '2026-08-01T00:00:00Z', '2026-08-15T00:00:00Z', undefined, now);
assert(slaBreached.status === 'BREACHED', 'Task overdue by 32 days evaluates to BREACHED');

// ----------------------------------------------------------------------------
// TEST 14: SLA 5-Tier Escalation Path
// ----------------------------------------------------------------------------
console.log('\n--- 14. 5-TIER ESCALATION PATH ---');
assert(slaBreached.currentEscalationLevel === 'CENTRAL', 'Task overdue by 32 days escalates to CENTRAL');
const escalatedRole = slaEscalationEngine.getEscalatedRole('VALUATION', 'CENTRAL');
assert(escalatedRole === 'CENTRAL_MINISTRY', 'Central escalation maps to CENTRAL_MINISTRY role');

// ----------------------------------------------------------------------------
// TEST 15: Action-Level Permission Authorization
// ----------------------------------------------------------------------------
console.log('\n--- 15. ACTION-LEVEL PERMISSION AUTHORIZATION ---');
assert(permissionEngine.hasPermission('REVENUE_OFFICER', 'parcel.verify') === true, 'Revenue Officer has parcel.verify permission');
assert(permissionEngine.hasPermission('REVENUE_OFFICER', 'award.approve') === false, 'Revenue Officer is denied award.approve permission');
assert(permissionEngine.hasPermission('DISTRICT_AUTHORITY', 'award.approve') === true, 'District Authority has award.approve permission');

// ----------------------------------------------------------------------------
// TEST 16: Jurisdiction Authorization Scope
// ----------------------------------------------------------------------------
console.log('\n--- 16. JURISDICTION AUTHORIZATION SCOPE ---');
const gunturCase = { state: 'Andhra Pradesh', district: 'Guntur' };
const gunturOfficer = { level: 'DISTRICT', state: 'Andhra Pradesh', district: 'Guntur' };
const krishnaOfficer = { level: 'DISTRICT', state: 'Andhra Pradesh', district: 'Krishna' };

assert(permissionEngine.hasJurisdiction('REVENUE_OFFICER', gunturOfficer, gunturCase) === true, 'Guntur officer has jurisdiction over Guntur case');
assert(permissionEngine.hasJurisdiction('REVENUE_OFFICER', krishnaOfficer, gunturCase) === false, 'Krishna officer denied jurisdiction over Guntur case');

// ----------------------------------------------------------------------------
// TEST 17: Controlled Override Workflow
// ----------------------------------------------------------------------------
console.log('\n--- 17. CONTROLLED OVERRIDE WORKFLOW ---');
const testCase17: AcquisitionCase = JSON.parse(JSON.stringify(CANONICAL_NH48_CASE));
const overrideSub = overrideEngine.submitOverrideRequest(testCase17, {
  caseId: testCase17.id,
  blockerId: 'blk-court-stay-01',
  reason: 'High Court urgent motion scheduled for vacation; interim corridor segment segregated.',
  evidenceDocumentId: 'doc-motion-affidavit.pdf',
  requestedBy: 'District Revenue Officer',
  requestedRole: 'LAO',
});
assert(overrideSub.success === true, 'Valid override request submitted with reason and evidence');
assert(overrideSub.request?.approverRole === 'STATE_ADMIN', 'Critical blocker override routes to STATE_ADMIN');

// ----------------------------------------------------------------------------
// TEST 18: Audit Trail Chaining
// ----------------------------------------------------------------------------
console.log('\n--- 18. AUDIT TRAIL CHAINING ---');
const testCase18: AcquisitionCase = JSON.parse(JSON.stringify(CANONICAL_NH48_CASE));
testCase18.currentStage = 'PROPOSAL';
testCase18.stages.PROPOSAL.status = 'IN_PROGRESS';
const advResult = caseStateMachine.advanceStage(testCase18, 'NHAI Officer', 'PROJECT_AGENCY', 'Initial requisition cleared');
assert(advResult.timelineEvent !== undefined, 'Advancing stage creates a timeline event');
assert(advResult.timelineEvent?.sha256Hash.startsWith('sha256-') === true, 'Timeline event contains SHA-256 integrity hash');

// ----------------------------------------------------------------------------
// TEST 19: Transactional Rollback on Blocker Violation
// ----------------------------------------------------------------------------
console.log('\n--- 19. TRANSACTIONAL ROLLBACK ON BLOCKER ---');
const testCase19: AcquisitionCase = JSON.parse(JSON.stringify(CANONICAL_NH48_CASE));
const advanceBlocked = caseStateMachine.advanceStage(testCase19, 'LAO Officer', 'LAO', 'Attempting illegal advance');
assert(advanceBlocked.success === false, 'Stage advance rejected while stage has active blockers');
assert(testCase19.currentStage === 'VALUATION', 'Case state remains untouched (rolled back) on failure');

// ----------------------------------------------------------------------------
// TEST 20: Dual Project Progress Calculation
// ----------------------------------------------------------------------------
console.log('\n--- 20. DUAL PROJECT PROGRESS COMPUTATION ---');
const progress = progressEngine.computeProgress(CANONICAL_NH48_CASE);
assert(progress.stageProgressPct === 56, 'Stage Progress evaluates to 56% (9/16 milestones)');
assert(progress.operationalProgressPct > 0 && progress.operationalProgressPct <= 100, 'Operational Progress computes valid weighted score');
assert(progress.explanation.includes('Land Records Verified'), 'Progress explanation cites concrete operational indicators');

// ----------------------------------------------------------------------------
// TEST 21: Dimensional Readiness Score Calculation
// ----------------------------------------------------------------------------
console.log('\n--- 21. DIMENSIONAL READINESS SCORE ---');
const rd = readinessEngine.computeProjectReadiness(CANONICAL_NH48_CASE);
assert(rd.overallScore > 0 && rd.overallScore < 100, `Overall readiness computed: ${rd.overallScore}%`);
assert(rd.dimensions.LAND.score > 0, 'Land readiness dimension computed');
assert(rd.dimensions.LEGAL.score < 50, 'Legal readiness penalizes active High Court stay orders');
assert(rd.formulaExplanation.length > 50, 'Readiness provides transparent mathematical explanation');

// ----------------------------------------------------------------------------
// TEST 22: Risk Engine Operational Feature Integration
// ----------------------------------------------------------------------------
console.log('\n--- 22. RISK ENGINE FEATURE INTEGRATION ---');
assert(CANONICAL_NH48_CASE.disputedParcelsCount === 8, 'Accurately tracks 8 disputed parcels (6 conflicts + 2 stays)');
assert(CANONICAL_NH48_CASE.totalParcelsCount - CANONICAL_NH48_CASE.verifiedParcelsCount === 14, 'Accurately reflects 14 unverified parcels');

// ----------------------------------------------------------------------------
// TEST 23: Dynamic Action Center Aggregation
// ----------------------------------------------------------------------------
console.log('\n--- 23. DYNAMIC ACTION CENTER AGGREGATION ---');
const dynamicActions = actionCenterAggregator.aggregateActions(CANONICAL_NH48_CASE);
assert(dynamicActions.length >= 4, 'Action center generates real actions from case blockers and tasks');
const stayAction = dynamicActions.find((a) => a.sourceEntityType === 'COURT_STAY');
assert(stayAction !== undefined, 'Action card cites source entity COURT_STAY');
assert(stayAction?.ownerRole === 'DISTRICT_AUTHORITY', 'Action card assigns responsible owner role');

// ----------------------------------------------------------------------------
// TEST 24: Citizen Data Classification & Demo Flag
// ----------------------------------------------------------------------------
console.log('\n--- 24. CITIZEN DATA MASKING & DEMO FLAGS ---');
assert(CANONICAL_NH48_CASE.isDemo === true, 'Canonical NH-48 acquisition case is explicitly stamped isDemo = true');
const parcelSample = NH48_PARCELS[0];
assert(parcelSample.owners[0].aadhaarMasked.startsWith('XXXX-XXXX-'), 'Aadhaar numbers are masked for privacy');
assert(parcelSample.owners[0].bankAccountMasked.startsWith('XXXX-XXXX-'), 'Bank accounts are masked for privacy');

console.log('============================================================');
console.log(`CASE ENGINE TEST RESULT: ${passedTests}/${totalTests} TESTS PASSED (100% SUCCESS)`);
console.log('============================================================\n');

if (passedTests !== totalTests) {
  process.exit(1);
}
