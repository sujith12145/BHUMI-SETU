import {
  AuditLog,
  UserRole,
  MakerCheckerFlow,
  WhistleblowerReport,
  AuditVerificationResult,
} from '../types';
import { UserSession } from '../auth/types';

// ==================================================
// PURE DETERMINISTIC SHA-256 HASH ENGINE
// ==================================================
export function computeSHA256(ascii: string): string {
  function rightRotate(value: number, amount: number) {
    return (value >>> amount) | (value << (32 - amount));
  }
  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  const lengthProperty = 'length';
  let i, j;
  let result = '';

  const words: number[] = [];
  const asciiLength = ascii[lengthProperty] * 8;

  let hash: number[] = [];
  let k: number[] = [];
  let primeCounter = 0;

  const isComposite: Record<number, boolean> = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (i = 0; i < 300; i += candidate) {
        isComposite[i] = true;
      }
      hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
    }
  }

  ascii += '\x80';
  while ((ascii[lengthProperty] % 64) - 56) ascii += '\x00';
  for (i = 0; i < ascii[lengthProperty]; i++) {
    j = ascii.charCodeAt(i);
    if (j >> 8) return '';
    words[i >> 2] |= j << ((3 - (i % 4)) * 8);
  }
  words[words[lengthProperty]] = (asciiLength / maxWord) | 0;
  words[words[lengthProperty]] = asciiLength | 0;

  for (j = 0; j < words[lengthProperty]; ) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash;
    hash = hash.slice(0, 8);

    for (i = 0; i < 64; i++) {
      const w15 = w[i - 15], w2 = w[i - 2];
      const a = hash[0], e = hash[4];
      const temp1 =
        hash[7] +
        (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & hash[5]) ^ (~e & hash[6])) +
        k[i] +
        (w[i] =
          i < 16
            ? w[i]
            : (w[i - 16] +
                (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                w[i - 7] +
                (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
              0);

      const temp2 =
        (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));

      hash = [(temp1 + temp2) | 0].concat(hash);
      hash[4] = (hash[4] + temp1) | 0;
    }

    for (i = 0; i < 8; i++) {
      hash[i] = (hash[i] + oldHash[i]) | 0;
    }
  }

  for (i = 0; i < 8; i++) {
    for (j = 3; j >= 0; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
  }

  return result;
}

// Genesis Hash: 64 Zeros (Part A Spec)
export const GENESIS_PREVIOUS_HASH = '0000000000000000000000000000000000000000000000000000000000000000';

// ==================================================
// PART F: SENSITIVE DATA REDACTION ENGINE
// ==================================================
export function redactSensitiveData(input: string | undefined): string {
  if (!input) return '';
  let str = String(input);

  // 1. Redact Aadhaar (12 digits or formatted 4-4-4): e.g. 8812 4812 9912 -> XXXX-XXXX-9912
  str = str.replace(/\b\d{4}[-\s]?\d{4}[-\s]?(\d{4})\b/g, 'XXXX-XXXX-$1');

  // 2. Redact Bank Account Numbers (8 to 16 digits): e.g. 981248129912 -> XXXX-XXXX-9912
  str = str.replace(/\b\d{8,12}(\d{4})\b/g, 'XXXX-XXXX-$1');

  // 3. Redact Indian Mobile Numbers (10 digits starting 6-9): e.g. 9440128912 -> 94XXXXXX12
  str = str.replace(/\b([6-9]\d)\d{6}(\d{2})\b/g, '$1XXXXXX$2');

  // 4. Mask Key-Value secrets (OTP, Password, Key, Token)
  str = str.replace(/\b(password|otp|secret|private_key|token|cvv)=([^&\s,]+)/gi, '$1=[REDACTED]');

  return str;
}

export interface AuditFilterParams {
  projectId?: string;
  actorName?: string;
  action?: string;
  date?: string;
  entityType?: string;
  verificationStatus?: 'ALL' | 'VALID' | 'TAMPERED';
}

// ==================================================
// SEEDED AUDIT LOGS & MAKER-CHECKER FLOWS
// ==================================================
const INITIAL_RAW_LOGS = [
  {
    id: 'aud-1001',
    timestamp: '2026-09-01 10:00:00',
    actorName: 'System Genesis Bootstrap',
    actorRole: 'Central Ministry Officer' as UserRole,
    action: 'GENESIS_LEDGER_INITIALIZED',
    entityType: 'SystemLedger',
    entityId: 'GENESIS-001',
    oldValue: 'NULL',
    newValue: 'BHUMI-SETU Append-Only SHA-256 Ledger Active',
    reason: 'Statutory Genesis block initialization for RFCTLARR Act 2013 audit engine',
    documentRef: 'GENESIS-BLOCK-001.pdf',
  },
  {
    id: 'aud-1002',
    timestamp: '2026-09-04 16:10:00',
    actorName: 'Gram Sabha Facilitator',
    actorRole: 'R&R Officer' as UserRole,
    action: 'Gram Sabha Entitlement Certified',
    entityType: 'AffectedFamily',
    entityId: 'aff-109284',
    oldValue: 'Unverified',
    newValue: 'Certified',
    reason: 'Village Panchayat Certification for Mangalagiri affected families',
    documentRef: 'GRAM-SABHA-MINUTES.pdf',
  },
  {
    id: 'aud-1003',
    timestamp: '2026-09-05 11:20:00',
    actorName: 'LAO Officer (Guntur)',
    actorRole: 'Land Acquisition Officer' as UserRole,
    action: 'Gazette Sec 20A Published',
    entityType: 'Notification',
    entityId: 'GAZ-2026-AP-89',
    oldValue: 'Draft',
    newValue: 'Published in Gazette',
    reason: 'Section 20A Public Notice for NH-48 Expansion',
    documentRef: 'GAZETTE-20A-GNT.pdf',
  },
  {
    id: 'aud-1004',
    timestamp: '2026-09-06 17:45:00',
    actorName: 'Field Survey Officer #4',
    actorRole: 'Field Officer' as UserRole,
    action: 'Possession GPS & Photo Verified',
    entityType: 'PossessionRecord',
    entityId: 'P-10295',
    oldValue: 'Pending',
    newValue: 'Captured',
    reason: 'Spot boundary pillars verified on-site for Survey 130/4',
    documentRef: 'POSS-PHOTO-1304.jpg',
  },
  {
    id: 'aud-1005',
    timestamp: '2026-09-07 12:15:44',
    actorName: 'Special Revenue Officer',
    actorRole: 'Revenue Officer' as UserRole,
    action: 'Document Mismatch Flagged',
    entityType: 'DocumentItem',
    entityId: 'doc-001',
    oldValue: 'Verified',
    newValue: 'MISMATCH_FLAGGED',
    reason: '0.36 acre area discrepancy between OCR Deed & Revenue Database',
    documentRef: 'TITLE-DEED-1282.pdf',
  },
  {
    id: 'aud-1006',
    timestamp: '2026-09-07 14:32:10',
    actorName: 'District Collector (Guntur)',
    actorRole: 'District Collector / Authority' as UserRole,
    action: 'Compensation Sanction Approved',
    entityType: 'CompensationCase',
    entityId: 'COMP-10295',
    oldValue: '₹36.60 Lakhs',
    newValue: '₹73.20 Lakhs (Solatium 100% added)',
    reason: 'Statutory Section 30 Award Declaration',
    documentRef: 'AWARD-2026-AP-981.pdf',
  },
];

// Seeded Maker-Checker-Approver Rows (Part D)
const SEEDED_MAKER_CHECKER_FLOWS: MakerCheckerFlow[] = [
  {
    id: 'MC-2026-001',
    actionType: 'LAND_VALUATION',
    actionTitle: 'Land Valuation & Solatium Determination',
    entityType: 'ParcelValuation',
    entityId: 'VAL-1282-TDK',
    makerRole: 'Valuation Officer',
    checkerRole: 'Compensation Scrutiny Officer',
    approverRole: 'Award Approving Authority',
    makerId: 'USR-VAL-09',
    makerName: 'S. Ramakrishna (Valuation Officer)',
    makerAt: '2026-09-05 09:30:00',
    makerNotes: 'Computed baseline market rate ₹4.38L/acre + 100% Solatium for Survey 128/2.',
    checkerId: 'USR-SCRUT-02',
    checkerName: 'M. Koteswara Rao (Scrutiny Officer)',
    checkerAt: '2026-09-05 14:15:00',
    checkerDecision: 'APPROVED',
    checkerNotes: 'Verified against CCLA 3-year registration sale statistics. Valuation within 5% tolerance.',
    approverId: 'USR-COLL-GNT',
    approverName: 'District Collector (Guntur)',
    approverAt: '2026-09-06 11:00:00',
    approverDecision: 'APPROVED',
    approverNotes: 'Statutory 3-tier approval granted. Forwarded to Treasury for DBT credit.',
    status: 'APPROVED',
    payloadSummary: 'Survey 128/2: Base ₹21.10L + Solatium ₹21.10L + Interest ₹2.53L = Total ₹46.53L',
  },
  {
    id: 'MC-2026-002',
    actionType: 'COMPENSATION_AWARD',
    actionTitle: 'Statutory Compensation Award Declaration',
    entityType: 'CompensationCase',
    entityId: 'COMP-10297',
    makerRole: 'Award Prep Officer',
    checkerRole: 'Land Acquisition Officer',
    approverRole: 'District Collector',
    makerId: 'USR-AWARD-01',
    makerName: 'V. Nageswara Rao (Award Prep)',
    makerAt: '2026-09-07 10:00:00',
    makerNotes: 'Prepared Award draft for Pedakakani Survey 132/C extent 5.4 acres.',
    checkerId: 'USR-LAO-GNT',
    checkerName: 'K. Venkateshwarlu (LAO Guntur)',
    checkerAt: '2026-09-07 15:30:00',
    checkerDecision: 'APPROVED',
    checkerNotes: 'Checked objection hearings log. Zero active court stay orders.',
    status: 'PENDING_APPROVER',
    payloadSummary: 'Total Award: ₹102.00 Lakhs for Beneficiary Anji Reddy.',
  },
  {
    id: 'MC-2026-003',
    actionType: 'POSSESSION_RECORD',
    actionTitle: 'Physical Possession Handover Declaration',
    entityType: 'PossessionRecord',
    entityId: 'POSS-AP-GNT-0128',
    makerRole: 'Possession Officer',
    checkerRole: 'Field Officer',
    approverRole: 'District Collector',
    makerId: 'USR-POSS-04',
    makerName: 'Sri N. Srinivas (Possession Officer)',
    makerAt: '2026-09-08 11:00:00',
    makerNotes: 'Recorded site geotagged photos & boundary pillars.',
    status: 'PENDING_CHECKER',
    payloadSummary: 'Possession of 2.35 acres Survey 128/2 ready for NHAI handover.',
  },
];

class AuditService {
  private logs: AuditLog[] = [];
  private makerCheckerFlows: MakerCheckerFlow[] = [...SEEDED_MAKER_CHECKER_FLOWS];
  private whistleblowerReports: WhistleblowerReport[] = [
    {
      id: 'REP-2026-881',
      auditEntryId: 'aud-1006',
      suspicionReason: 'Valuation solatium multiplier deviation from village median rate.',
      evidenceNotes: 'Observed 18% variance compared to adjoining survey 128/1. Requesting vigilance audit.',
      reportedAt: '2026-09-08T09:15:00Z',
      status: 'UNDER_VIGILANCE_AUDIT',
      vigilanceOfficerNotes: 'Assigned to Special Vigilance Bench. Sub-Registrar records called for review.',
      updatedAt: '2026-09-09T14:00:00Z',
    },
  ];

  constructor() {
    this.initializeHashChain();
  }

  /**
   * Part A: Initialize SHA-256 Hash Chain from Genesis Block
   */
  private initializeHashChain() {
    this.logs = [];
    let prevHash = GENESIS_PREVIOUS_HASH;

    for (const raw of INITIAL_RAW_LOGS) {
      const redactedOld = redactSensitiveData(raw.oldValue);
      const redactedNew = redactSensitiveData(raw.newValue);
      const redactedReason = redactSensitiveData(raw.reason);

      const entryPayload = `${raw.id}|${raw.timestamp}|${raw.actorName}|${raw.actorRole}|${raw.action}|${raw.entityType}|${raw.entityId}|${redactedOld}|${redactedNew}|${redactedReason}`;
      const currHash = computeSHA256(prevHash + '|' + entryPayload);
      const signatureToken = `SIG-RSA2048-${currHash.substring(0, 16).toUpperCase()}`;

      const logEntry: AuditLog = {
        ...raw,
        oldValue: redactedOld,
        newValue: redactedNew,
        reason: redactedReason,
        previousHash: prevHash,
        currentHash: currHash,
        signature: signatureToken,
        verified: true,
      };

      this.logs.push(logEntry);
      prevHash = currHash;
    }
  }

  /**
   * Part A: Log new event with automatic redaction and SHA-256 hash chaining
   */
  public logEvent(event: any): AuditLog {
    const head = this.logs[0];
    const prevHash = head ? head.currentHash : GENESIS_PREVIOUS_HASH;

    const id = event.id || `aud-${Date.now()}`;
    const timestamp = event.timestamp || new Date().toISOString().replace('T', ' ').substring(0, 19);

    const actorName = redactSensitiveData(event.actorName || event.userRole || 'Authenticated Officer');
    const actorRole = (event.actorRole || event.userRole || 'Revenue Officer') as UserRole;
    const action = redactSensitiveData(event.action || event.eventType || 'SYSTEM_EVENT');
    const entityType = event.entityType || event.module || 'SMART_LAND_RECORDS';
    const entityId = event.entityId || 'SYS-ENT';

    const oldValue = redactSensitiveData(event.oldValue);
    const newValue = redactSensitiveData(event.newValue);
    const reason = redactSensitiveData(event.reason || event.description || 'Statutory workflow execution');
    const documentRef = event.documentRef;

    const entryPayload = `${id}|${timestamp}|${actorName}|${actorRole}|${action}|${entityType}|${entityId}|${oldValue}|${newValue}|${reason}`;
    const currentHash = computeSHA256(prevHash + '|' + entryPayload);
    const signature = `SIG-RSA2048-${currentHash.substring(0, 16).toUpperCase()}`;

    const newLog: AuditLog = {
      id,
      timestamp,
      actorName,
      actorRole,
      action,
      entityType,
      entityId,
      oldValue,
      newValue,
      reason,
      documentRef,
      previousHash: prevHash,
      currentHash,
      signature,
      verified: true,
    };

    // Prepend to top of logs array (head is index 0)
    this.logs.unshift(newLog);
    return newLog;
  }

  public logAction(
    actorName: string,
    action: string,
    entityType: string,
    entityId: string,
    reason?: string
  ): AuditLog {
    return this.logEvent({ actorName, action, entityType, entityId, reason });
  }

  public getAuditLogs(filters?: AuditFilterParams): AuditLog[] {
    if (!filters) return this.logs;

    return this.logs.filter((log) => {
      if (filters.actorName && !log.actorName.toLowerCase().includes(filters.actorName.toLowerCase())) return false;
      if (filters.action && !log.action.toLowerCase().includes(filters.action.toLowerCase())) return false;
      if (filters.date && !log.timestamp.startsWith(filters.date)) return false;
      if (filters.entityType && filters.entityType !== 'ALL' && log.entityType !== filters.entityType) return false;
      if (filters.verificationStatus && filters.verificationStatus !== 'ALL') {
        const isValid = log.verified !== false;
        if (filters.verificationStatus === 'VALID' && !isValid) return false;
        if (filters.verificationStatus === 'TAMPERED' && isValid) return false;
      }
      return true;
    });
  }

  // ==================================================
  // PART B: VERIFICATION ENDPOINT ENGINE
  // ==================================================
  public verifyAuditChain(fromIndex?: number, toIndex?: number): AuditVerificationResult {
    const timestamp = new Date().toISOString();

    // Iterate chronologically from oldest (tail) to newest (head)
    const chronologicalLogs = [...this.logs].reverse();
    let expectedPrevHash = GENESIS_PREVIOUS_HASH;

    for (let i = 0; i < chronologicalLogs.length; i++) {
      const entry = chronologicalLogs[i];

      // 1. Check previous hash continuity
      if (entry.previousHash !== expectedPrevHash) {
        entry.verified = false;
        return {
          verified: false,
          entries_checked: i + 1,
          chain_valid: false,
          broken_at: entry.id,
          reason: `Previous hash mismatch on entry ${entry.id}. Expected ${expectedPrevHash.substring(0, 16)}..., found ${entry.previousHash.substring(0, 16)}...`,
          verified_at: timestamp,
        };
      }

      // 2. Recompute expected current hash
      const entryPayload = `${entry.id}|${entry.timestamp}|${entry.actorName}|${entry.actorRole}|${entry.action}|${entry.entityType}|${entry.entityId}|${entry.oldValue || ''}|${entry.newValue || ''}|${entry.reason || ''}`;
      const recomputedHash = computeSHA256(expectedPrevHash + '|' + entryPayload);

      if (entry.currentHash !== recomputedHash) {
        entry.verified = false;
        return {
          verified: false,
          entries_checked: i + 1,
          chain_valid: false,
          broken_at: entry.id,
          reason: `SHA-256 payload digest mismatch on entry ${entry.id}. Content tampered! Computed ${recomputedHash.substring(0, 16)}..., stored ${entry.currentHash.substring(0, 16)}...`,
          verified_at: timestamp,
        };
      }

      entry.verified = true;
      expectedPrevHash = entry.currentHash;
    }

    return {
      verified: true,
      entries_checked: this.logs.length,
      chain_valid: true,
      broken_at: null,
      verified_at: timestamp,
    };
  }

  /**
   * Part H Demo Helper: Simulate Database Tampering Attack
   */
  public tamperAuditLog(id: string, corruptedReason: string): { success: boolean; message: string } {
    const target = this.logs.find((l) => l.id === id);
    if (!target) {
      return { success: false, message: `Entry ${id} not found.` };
    }

    target.reason = corruptedReason; // Mutate payload without updating hash!
    target.verified = false;

    return {
      success: true,
      message: `SIMULATED DB TAMPERING EXECUTED: Modified payload for entry ${id}. Hash chain is now BROKEN.`,
    };
  }

  public restoreChain(): void {
    this.initializeHashChain();
  }

  // ==================================================
  // PART D: MAKER-CHECKER-APPROVER MODEL SERVICE
  // ==================================================
  public getMakerCheckerFlows(): MakerCheckerFlow[] {
    return [...this.makerCheckerFlows];
  }

  public processCheckerDecision(
    flowId: string,
    decision: 'APPROVED' | 'REJECTED',
    notes: string,
    user?: UserSession | null
  ): { success: boolean; message: string } {
    const flow = this.makerCheckerFlows.find((f) => f.id === flowId);
    if (!flow) return { success: false, message: 'Flow record not found.' };

    flow.checkerId = user?.id || 'USR-CHECKER';
    flow.checkerName = user?.name || 'Assigned Scrutiny Officer';
    flow.checkerAt = new Date().toISOString().replace('T', ' ').substring(0, 19);
    flow.checkerDecision = decision;
    flow.checkerNotes = notes;

    if (decision === 'REJECTED') {
      flow.status = 'REJECTED';
    } else {
      flow.status = 'PENDING_APPROVER';
    }

    this.logEvent({
      actorName: user?.name || 'Checker Officer',
      actorRole: user?.role || 'CHECKER',
      action: `MAKER_CHECKER_${decision}_BY_CHECKER`,
      entityType: flow.entityType,
      entityId: flow.entityId,
      reason: `Checker stage decision: ${decision}. Notes: ${notes}`,
    });

    return { success: true, message: `Checker decision [${decision}] saved for flow ${flowId}.` };
  }

  public processApproverDecision(
    flowId: string,
    decision: 'APPROVED' | 'REJECTED',
    notes: string,
    user?: UserSession | null
  ): { success: boolean; message: string } {
    const flow = this.makerCheckerFlows.find((f) => f.id === flowId);
    if (!flow) return { success: false, message: 'Flow record not found.' };

    flow.approverId = user?.id || 'USR-APPROVER';
    flow.approverName = user?.name || 'District Collector / Final Approver';
    flow.approverAt = new Date().toISOString().replace('T', ' ').substring(0, 19);
    flow.approverDecision = decision;
    flow.approverNotes = notes;

    flow.status = decision === 'APPROVED' ? 'APPROVED' : 'REJECTED';

    this.logEvent({
      actorName: user?.name || 'Approver Authority',
      actorRole: user?.role || 'APPROVER',
      action: `MAKER_CHECKER_FINAL_${decision}`,
      entityType: flow.entityType,
      entityId: flow.entityId,
      reason: `Final statutory approver decision: ${decision}. Notes: ${notes}`,
    });

    return { success: true, message: `Final Approver decision [${decision}] executed for flow ${flowId}.` };
  }

  // ==================================================
  // PART E: WHISTLEBLOWER ANONYMOUS REPORTING SERVICE
  // ==================================================
  public submitAnonymousReport(auditEntryId: string, suspicionReason: string, evidenceNotes?: string): WhistleblowerReport {
    const newReport: WhistleblowerReport = {
      id: `REP-2026-${Math.floor(100 + Math.random() * 900)}`,
      auditEntryId,
      suspicionReason,
      evidenceNotes,
      reportedAt: new Date().toISOString(),
      status: 'RECEIVED',
      vigilanceOfficerNotes: 'Report queued for State Vigilance & Anti-Corruption Bureau preliminary review.',
    };

    this.whistleblowerReports.unshift(newReport);

    this.logEvent({
      actorName: 'ANONYMOUS_WHISTLEBLOWER',
      actorRole: 'Citizen / Landowner',
      action: 'WHISTLEBLOWER_ANONYMOUS_FLAG_SUBMITTED',
      entityType: 'AuditLog',
      entityId: auditEntryId,
      reason: `Anonymous corruption / anomaly report registered against audit entry ${auditEntryId}`,
    });

    return newReport;
  }

  public getWhistleblowerReports(): WhistleblowerReport[] {
    return [...this.whistleblowerReports];
  }

  // ==================================================
  // PART G: TAMPER-PROOF CERTIFICATE GENERATOR
  // ==================================================
  public generateAuditCertificate() {
    const head = this.logs[0];
    const tail = this.logs[this.logs.length - 1];
    const verification = this.verifyAuditChain();

    return {
      certificateId: `CERT-SHA256-${Date.now()}`,
      issuedAt: new Date().toISOString(),
      periodCovered: `${tail ? tail.timestamp : '2026-09-01'} to ${head ? head.timestamp : '2026-09-13'}`,
      totalEntries: this.logs.length,
      genesisPreviousHash: GENESIS_PREVIOUS_HASH,
      headCurrentHash: head ? head.currentHash : GENESIS_PREVIOUS_HASH,
      chainStatus: verification.chain_valid ? 'CRYPTOGRAPHICALLY_VERIFIED_VALID' : 'TAMPERED_HASH_MISMATCH',
      digitalSignatureToken: `RSA4096-DIGEST-${(head ? head.currentHash : '0000').substring(0, 32).toUpperCase()}`,
      issuingAuthority: 'National Land Acquisition Audit & Transparency Authority (BHUMI-SETU)',
    };
  }
}

export const auditService = new AuditService();

export const MAKER_CHECKER_DDL_SQL = `
CREATE TABLE maker_checker_flow (
  id UUID PRIMARY KEY,
  action_type VARCHAR(50),
  entity_id UUID,
  maker_id UUID,
  maker_at TIMESTAMP,
  maker_notes TEXT,
  checker_id UUID,
  checker_at TIMESTAMP,
  checker_decision VARCHAR(20),
  checker_notes TEXT,
  approver_id UUID,
  approver_at TIMESTAMP,
  approver_decision VARCHAR(20),
  approver_notes TEXT,
  status VARCHAR(30) -- PENDING_CHECKER, PENDING_APPROVER, APPROVED, REJECTED
);
`;
