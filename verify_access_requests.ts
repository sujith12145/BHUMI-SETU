import { accessRequestService, APPROVAL_RULES } from './src/services/accessRequestService';
import { supabaseClient } from './src/lib/supabaseClient';
import { UserSession } from './src/auth/types';
import { DEMO_USERS } from './src/auth/demoUsers';

console.log('============================================================');
console.log('BHUMI-SETU: SUPABASE & OFFICER ACCESS REQUEST VERIFICATION');
console.log('REALISTIC GOVERNMENT IDENTITY & RBAC WORKFLOW TEST SUITE');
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

// Reset state before tests
accessRequestService.resetAll();

// 1. APPROVAL RULES SUITE
console.log('\n--- 1. APPROVAL RULES & ROUTING MATRIX ---');
assert(APPROVAL_RULES.length >= 7, 'Approval rules matrix covers at least 7 administrative paths');

const fieldRule = APPROVAL_RULES.find((r) => r.requestedRole === 'FIELD_OFFICER');
assert(fieldRule?.approverRole === 'DISTRICT_AUTHORITY', 'Field Officer requests route to DISTRICT_AUTHORITY');

const laoRule = APPROVAL_RULES.find((r) => r.requestedRole === 'LAO');
assert(laoRule?.approverRole === 'STATE_ADMIN' && laoRule.requiresTwoStepApproval === true, 'LAO requests route to STATE_ADMIN with two-step approval');

const stateAdminRule = APPROVAL_RULES.find((r) => r.requestedRole === 'STATE_ADMIN');
assert(stateAdminRule?.approverRole === 'CENTRAL_MINISTRY', 'State Admin requests route to CENTRAL_MINISTRY');


// 2. SEED DEMO REQUESTS INTEGRITY
console.log('\n--- 2. SEED REQUESTS & DEMONSTRATION LABELS ---');
const allSeeds = accessRequestService.getAllRequests();
assert(allSeeds.length === 3, 'Initial seed contains exactly 3 golden demonstration requests');

const arjunReq = accessRequestService.getRequestById('REQ-GNT-FLD-001');
assert(arjunReq !== undefined && arjunReq.fullName === 'Arjun Reddy', 'Scenario 1 seed: Arjun Reddy (Field Officer - Guntur) exists');
assert(arjunReq?.status === 'UNDER_REVIEW', 'Arjun Reddy seed status is UNDER_REVIEW');
assert(arjunReq?.isDemo === true, 'Arjun Reddy seed is explicitly labeled isDemo=true');

const vikramReq = accessRequestService.getRequestById('REQ-GNT-FIN-002');
assert(vikramReq !== undefined && vikramReq.status === 'CORRECTION_REQUIRED', 'Scenario 2 seed: Vikram Singh status is CORRECTION_REQUIRED');

const sureshReq = accessRequestService.getRequestById('REQ-VJA-REV-003');
assert(sureshReq !== undefined && sureshReq.requestedDistrict === 'Krishna', 'Scenario 3 seed: Suresh Rao requested Krishna District');


// 3. STRUCTURAL EMPLOYEE ID FORMAT VALIDATION
console.log('\n--- 3. EMPLOYEE ID FORMAT VALIDATION (REVENUE NOMENCLATURE) ---');
const validId1 = accessRequestService.validateEmployeeIdFormat('DEMO-AP-GNT-FLD-001');
assert(validId1.isValid, 'DEMO-AP-GNT-FLD-001 passes format check');

const validId2 = accessRequestService.validateEmployeeIdFormat('AP-REV-10928');
assert(validId2.isValid, 'AP-REV-10928 passes format check');

const invalidId1 = accessRequestService.validateEmployeeIdFormat('abc');
assert(!invalidId1.isValid, 'Short ID "abc" rejected');

const invalidId2 = accessRequestService.validateEmployeeIdFormat('');
assert(!invalidId2.isValid, 'Empty string rejected');

const invalidId3 = accessRequestService.validateEmployeeIdFormat('DEMO@@@INVALID!!');
assert(!invalidId3.isValid, 'Special characters string rejected');


// 4. APPLICANT PORTAL SUBMISSION & DUPLICATE CHECKS
console.log('\n--- 4. NEW ACCESS REQUEST SUBMISSION WORKFLOW ---');
const newReq = accessRequestService.createAccessRequest({
  employeeId: 'DEMO-AP-GNT-SUR-999',
  fullName: 'Kiran Kumar',
  email: 'kiran.kumar@ap.gov.in',
  phone: '+91-9876543210',
  designation: 'Cadastral Surveyor Grade-II',
  department: 'Survey and Land Records',
  organizationName: 'Survey and Land Records, Guntur',
  requestedRole: 'FIELD_OFFICER',
  requestedJurisdictionLevel: 'DISTRICT',
  requestedState: 'Andhra Pradesh',
  requestedDistrict: 'Guntur',
  requestedTehsil: 'Mangalagiri',
  reason: 'Survey mobilization for NH-48 Corridor Expansion Section 3.',
  documentType: 'EMPLOYEE_ID',
  fileName: 'Kiran_Kumar_Service_Card.pdf',
  fileSizeBytes: 1048576,
});

assert(newReq.id.startsWith('REQ-'), 'New access request assigned unique REQ- prefix');
assert(newReq.requestNumber.startsWith('BRQ-2026-'), 'Generated statutory tracking number BRQ-2026-XXXXXX');
assert(newReq.status === 'UNDER_REVIEW', 'New request initial status is UNDER_REVIEW');
assert(newReq.assignedReviewerRole === 'DISTRICT_AUTHORITY', 'Request routed to DISTRICT_AUTHORITY based on approval rule');
assert(newReq.identityDocuments.length === 1, 'Initial evidence document attached');
assert(newReq.identityDocuments[0].fileHash.length === 64, 'Document assigned 64-char SHA-256 integrity hash');
assert(newReq.events.length === 2, 'Initial audit trail has CREATED and ASSIGNED events');

// Duplicate pending check
let duplicateBlocked = false;
try {
  accessRequestService.createAccessRequest({
    employeeId: 'DEMO-AP-GNT-SUR-999',
    fullName: 'Kiran Kumar Duplicate',
    email: 'kiran.dup@ap.gov.in',
    phone: '+91-9876543210',
    designation: 'Cadastral Surveyor',
    department: 'Survey',
    organizationName: 'Survey',
    requestedRole: 'FIELD_OFFICER',
    requestedJurisdictionLevel: 'DISTRICT',
    requestedState: 'Andhra Pradesh',
    requestedDistrict: 'Guntur',
    reason: 'Duplicate check testing reason minimum 25 chars.',
    documentType: 'EMPLOYEE_ID',
    fileName: 'Duplicate.pdf',
    fileSizeBytes: 1024,
  });
} catch (e: any) {
  duplicateBlocked = true;
}
assert(duplicateBlocked, 'Duplicate submission with pending Employee ID blocked');

// Already active user check
let activeUserBlocked = false;
try {
  accessRequestService.createAccessRequest({
    employeeId: 'EMP-10928', // Rajesh Sharma's active Employee ID
    fullName: 'Impersonator',
    email: 'impersonator@gov.in',
    phone: '+91-9876543210',
    designation: 'Officer',
    department: 'DoLR',
    organizationName: 'DoLR',
    requestedRole: 'CENTRAL_MINISTRY',
    requestedJurisdictionLevel: 'NATIONAL',
    requestedState: 'India',
    requestedDistrict: 'Delhi',
    reason: 'Attempting to register existing employee ID.',
    documentType: 'EMPLOYEE_ID',
    fileName: 'Fake.pdf',
    fileSizeBytes: 1024,
  });
} catch (e: any) {
  activeUserBlocked = true;
}
assert(activeUserBlocked, 'Submission with already-active Employee ID blocked');


// 5. MAKER-CHECKER APPROVAL & PROVISIONING (SCENARIO 1)
console.log('\n--- 5. MAKER-CHECKER APPROVAL & DYNAMIC PROVISIONING ---');
const gunturCollector: UserSession = {
  id: 'user-003',
  username: 'guntur_collector',
  employeeId: 'EMP-30112',
  name: 'Rajesh Kumar, IAS',
  email: 'collector@guntur.ap.gov.in',
  role: 'DISTRICT_AUTHORITY',
  roleLabel: 'District Authority',
  badgeLabel: 'DISTRICT_AUTHORITY',
  jurisdiction: {
    level: 'DISTRICT',
    state: 'Andhra Pradesh',
    district: 'Guntur',
    displayName: 'Guntur, Andhra Pradesh',
  },
  organization: 'District Administration Guntur',
  designation: 'District Collector & Magistrate',
  authMode: 'DEMO',
  defaultTab: 'action-center',
};

const approvalResult = accessRequestService.approveAccessRequest(
  'REQ-GNT-FLD-001',
  gunturCollector,
  'Verified against cadastral posting order. Approved for NH-48 surveying.'
);

assert(approvalResult.request.status === 'ACTIVATED', 'Arjun Reddy request status updated to ACTIVATED');
assert(approvalResult.request.reviewedBy === 'Rajesh Kumar, IAS', 'Reviewer name recorded on request');
assert(approvalResult.provisionedUser.role === 'FIELD_OFFICER', 'Provisioned user assigned FIELD_OFFICER role');
assert(approvalResult.provisionedUser.jurisdiction.district === 'Guntur', 'Provisioned user assigned Guntur District');
assert(
  approvalResult.request.events.some((e) => e.eventType === 'ACCESS_REQUEST_APPROVED'),
  'ACCESS_REQUEST_APPROVED event recorded in chronological history'
);

// Verify user was added to DEMO_USERS for immediate login
const inDemoUsers = DEMO_USERS.find((u) => u.employeeId === 'DEMO-AP-GNT-FLD-NEW-001');
assert(inDemoUsers !== undefined, 'Approved officer dynamically added to active DEMO_USERS');


// 6. SEPARATION OF DUTIES ENFORCEMENT
console.log('\n--- 6. SEPARATION OF DUTIES (MAKER-CHECKER VIOLATION) ---');
let selfApprovalBlocked = false;
try {
  const applicantAsReviewer: UserSession = {
    ...gunturCollector,
    email: newReq.email, // Same email as applicant
    employeeId: newReq.employeeId,
  };
  accessRequestService.approveAccessRequest(newReq.id, applicantAsReviewer);
} catch (e: any) {
  selfApprovalBlocked = e.message.includes('Separation of Duties Violation');
}
assert(selfApprovalBlocked, 'Self-approval blocked with explicit Separation of Duties Violation');


// 7. JURISDICTION ENFORCEMENT & 403 FORBIDDEN (SCENARIO 3)
console.log('\n--- 7. JURISDICTION BOUNDARY ENFORCEMENT (403 FORBIDDEN) ---');
let crossDistrictBlocked = false;
let crossDistrictErrorMsg = '';
try {
  // Guntur Collector attempts to approve Suresh Rao (Krishna/Vijayawada District)
  accessRequestService.approveAccessRequest('REQ-VJA-REV-003', gunturCollector);
} catch (e: any) {
  crossDistrictBlocked = true;
  crossDistrictErrorMsg = e.message;
}
assert(crossDistrictBlocked, 'Cross-district approval blocked');
assert(crossDistrictErrorMsg.includes('403 Forbidden: Jurisdiction Mismatch'), 'Explicit 403 Forbidden: Jurisdiction Mismatch exception thrown');


// 8. CORRECTION & RESUBMISSION LIFECYCLE (SCENARIO 2)
console.log('\n--- 8. CORRECTION & RESUBMISSION WORKFLOW ---');
const correctionReq = accessRequestService.requestCorrection(
  newReq.id,
  gunturCollector,
  'Mandatory statutory deployment office order missing. Upload amended copy.'
);
assert(correctionReq.status === 'CORRECTION_REQUIRED', 'Request status transitioned to CORRECTION_REQUIRED');

const resubmitResult = accessRequestService.resubmitAccessRequest({
  requestId: newReq.id,
  newDocument: {
    documentType: 'POSTING_ORDER',
    fileName: 'Amended_Guntur_Posting_Order.pdf',
    fileSizeBytes: 832940,
    fileHash: 'f4b3c2d1e0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3',
  },
  applicantNotes: 'Uploaded amended posting order G.O. Ms. No. 142.',
});
assert(resubmitResult.status === 'UNDER_REVIEW', 'Resubmission moved request back to UNDER_REVIEW');
assert(resubmitResult.identityDocuments.length === 2, 'Previous document preserved in historical documents array');
assert(resubmitResult.identityDocuments[0].fileName === 'Amended_Guntur_Posting_Order.pdf', 'New proof document prepended as primary');


// 9. REJECTION WORKFLOW
console.log('\n--- 9. ADMINISTRATIVE REJECTION WORKFLOW ---');
const rejectedReq = accessRequestService.rejectAccessRequest(
  newReq.id,
  gunturCollector,
  'Applicant cadre does not qualify for elevated land records privileges.',
  'INELIGIBLE'
);
assert(rejectedReq.status === 'REJECTED', 'Status changed to REJECTED');
assert(
  rejectedReq.reviewerComments?.includes('[INELIGIBLE]'),
  'Rejection category [INELIGIBLE] prepended to reviewer comments'
);
assert(
  rejectedReq.events.some((e) => e.eventType === 'ACCESS_REQUEST_REJECTED'),
  'ACCESS_REQUEST_REJECTED event logged in audit trail'
);


// 10. SUPABASE CLIENT UTILITIES & RESILIENCY
console.log('\n--- 10. SUPABASE CLIENT LAYER & DISCLOSURES ---');
const mockHash = supabaseClient.computeMockSha256('test-payload');
assert(mockHash.length === 64, 'computeMockSha256 produces valid 64-char hex string');

const demoDisclaimer = supabaseClient.getDemonstrationDisclaimer();
assert(demoDisclaimer.includes('DEMONSTRATION DATA'), 'Demonstration disclaimer includes required notice');


// 11. QUEUE STATS & SLA METRICS
console.log('\n--- 11. REVIEW QUEUE ANALYTICS & STATS ---');
const stats = accessRequestService.getStats();
assert(stats.totalRequests >= 3, 'Stats count total requests correctly');
assert(typeof stats.averageTurnaroundHours === 'number', 'Average turnaround hours computed');


// 12. STATE RESET BENCH
console.log('\n--- 12. DEMO BENCH RESET INTEGRITY ---');
accessRequestService.resetAll();
const resetRequests = accessRequestService.getAllRequests();
assert(resetRequests.length === 3, 'resetAll() successfully restored exact 3 golden demo requests');
assert(resetRequests.find((r) => r.id === 'REQ-GNT-FLD-001')?.status === 'UNDER_REVIEW', 'Arjun Reddy status restored to UNDER_REVIEW');


// FINAL RESULTS SUMMARY
console.log('\n============================================================');
console.log(`TEST RESULTS: ${passedTests}/${totalTests} TESTS PASSED (${((passedTests / totalTests) * 100).toFixed(1)}% COVERAGE)`);
console.log('============================================================\n');

if (passedTests === totalTests) {
  console.log('🎉 ALL ACCESS REQUEST & IDENTITY VERIFICATION TESTS PASSED SUCCESSFULLY!\n');
  process.exit(0);
} else {
  console.error(`💥 ${totalTests - passedTests} TEST(S) FAILED.\n`);
  process.exit(1);
}
