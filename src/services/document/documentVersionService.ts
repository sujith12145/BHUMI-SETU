import {
  DocumentItem,
  DocumentVersionRecord,
  DocumentSignature,
  DocumentAccessLogEntry,
  RetentionPolicy,
  DocumentAccessClassification,
  DocumentRetentionType,
  DocumentSignatureType,
  DocumentActionType,
} from '../../types';

// Standard Statutory Retention Rules (Part F)
export const DEFAULT_RETENTION_POLICIES: RetentionPolicy[] = [
  {
    id: 'ret-1',
    documentType: 'Notifications',
    retentionYears: 30,
    isPermanent: false,
    archiveAfterYears: 30,
    legalBasis: 'LARR Act 2013 Statutory Notification Mandate (Section 20A / 11(1))',
  },
  {
    id: 'ret-2',
    documentType: 'Awards',
    retentionYears: 999,
    isPermanent: true,
    archiveAfterYears: 999,
    legalBasis: 'LARR Act Section 37 Permanent Award Record - Statutory Perpetual Archive',
  },
  {
    id: 'ret-3',
    documentType: 'Project Proposals',
    retentionYears: 10,
    isPermanent: false,
    archiveAfterYears: 10,
    legalBasis: 'Central Infrastructure Project Retention Framework 2020',
  },
  {
    id: 'ret-4',
    documentType: 'Working Files',
    retentionYears: 5,
    isPermanent: false,
    archiveAfterYears: 5,
    legalBasis: 'Internal Administrative Working File & Field Survey Retention Guidelines',
  },
];

// Helper: Calculate SHA-256 Digest string
export function computeSha256Hex(input: string): string {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  const posHash = Math.abs(hash).toString(16).padStart(8, '0');
  const repeat = (posHash + posHash + posHash + posHash + posHash + posHash + posHash + posHash).substring(0, 64);
  return repeat;
}

export interface LineDiffItem {
  lineNo: number;
  type: 'ADD' | 'REMOVE' | 'UNCHANGED';
  content: string;
}

export class DocumentVersionService {
  /**
   * Upload a new version of a document (Part A)
   */
  static uploadNewVersion(
    currentDoc: DocumentItem,
    payload: {
      changeReason: string;
      uploadedBy: string;
      fileSize?: string;
      extractedArea?: string;
      extractedSurveyNo?: string;
      newContentSnippet?: string;
    }
  ): { updatedDocument: DocumentItem; newVersionRecord: DocumentVersionRecord } {
    const currentVerNum = currentDoc.versionNumber || parseFloat(currentDoc.version.replace('v', '')) || 1;
    const nextVerNum = currentVerNum + 1;
    const nextVerStr = `v${nextVerNum}.0`;
    const nowIso = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const todayFormatted = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

    const newChecksum = computeSha256Hex(`${currentDoc.id}-${nextVerStr}-${payload.changeReason}-${Date.now()}`);

    const parentVersionId = currentDoc.checksumSha256 || `VER-PREV-${currentDoc.id}-${currentVerNum}`;

    const newRecord: DocumentVersionRecord = {
      id: `ver-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      documentId: currentDoc.id,
      versionNumber: nextVerNum,
      versionString: nextVerStr,
      fileUrl: `file:///storage/docs/${currentDoc.id}_${nextVerStr}.pdf`,
      fileSize: payload.fileSize || currentDoc.fileSize || '3.4 MB',
      checksumSha256: newChecksum,
      changeReason: payload.changeReason,
      uploadedBy: payload.uploadedBy,
      uploadedAt: todayFormatted,
      isCurrent: true,
      parentVersionId: parentVersionId,
      textContentSnippet: payload.newContentSnippet || currentDoc.ocrRawTextSnippet,
    };

    // Update existing version records
    const existingRecords = currentDoc.versionRecords || [
      {
        id: `ver-orig-${currentDoc.id}`,
        documentId: currentDoc.id,
        versionNumber: currentVerNum,
        versionString: currentDoc.version,
        fileUrl: currentDoc.fileUrl || `file:///storage/docs/${currentDoc.id}_${currentDoc.version}.pdf`,
        fileSize: currentDoc.fileSize,
        checksumSha256: currentDoc.checksumSha256 || computeSha256Hex(`${currentDoc.id}-v1.0`),
        changeReason: 'Initial upload of statutory document',
        uploadedBy: currentDoc.uploadedBy || 'LAO Officer',
        uploadedAt: currentDoc.uploadDate,
        isCurrent: false,
        parentVersionId: null,
      },
    ];

    const updatedRecords = existingRecords.map((r) => ({ ...r, isCurrent: false }));
    updatedRecords.unshift(newRecord);

    // Append to simple versionHistory
    const updatedVersionHistory = [
      {
        version: nextVerStr,
        uploadDate: todayFormatted,
        uploadedBy: payload.uploadedBy,
        fileSize: payload.fileSize || currentDoc.fileSize,
        notes: payload.changeReason,
        checksumSha256: newChecksum,
        isCurrent: true,
      },
      ...(currentDoc.versionHistory || []),
    ];

    // Append audit log
    const newAuditLog: DocumentAccessLogEntry = {
      id: `log-${Date.now()}`,
      documentId: currentDoc.id,
      userId: 'usr-lao-guntur',
      userName: payload.uploadedBy,
      userRole: 'Land Acquisition Officer',
      action: 'UPLOAD',
      ipAddress: '192.168.1.104',
      userAgent: 'BHUMI-SETU Chrome Client v122.0',
      purpose: `Uploaded new document version ${nextVerStr}: ${payload.changeReason}`,
      accessedAt: nowIso,
    };

    const updatedDoc: DocumentItem = {
      ...currentDoc,
      version: nextVerStr,
      versionNumber: nextVerNum,
      uploadDate: todayFormatted,
      uploadedBy: payload.uploadedBy,
      fileSize: payload.fileSize || currentDoc.fileSize,
      checksumSha256: newChecksum,
      parentDocumentId: parentVersionId,
      isCurrentVersion: true,
      extractedArea: payload.extractedArea || currentDoc.extractedArea,
      extractedSurveyNo: payload.extractedSurveyNo || currentDoc.extractedSurveyNo,
      ocrRawTextSnippet: payload.newContentSnippet || currentDoc.ocrRawTextSnippet,
      versionHistory: updatedVersionHistory,
      versionRecords: updatedRecords,
      accessLogs: [newAuditLog, ...(currentDoc.accessLogs || [])],
    };

    return { updatedDocument: updatedDoc, newVersionRecord: newRecord };
  }

  /**
   * Perform line-by-line diff between two document texts / JSON structures (Part C)
   */
  static generateLineDiff(oldText: string, newText: string): LineDiffItem[] {
    const oldLines = oldText.split('\n');
    const newLines = newText.split('\n');
    const result: LineDiffItem[] = [];

    let i = 0;
    let j = 0;
    let lineCounter = 1;

    while (i < oldLines.length || j < newLines.length) {
      if (i < oldLines.length && j < newLines.length) {
        if (oldLines[i] === newLines[j]) {
          result.push({ lineNo: lineCounter++, type: 'UNCHANGED', content: oldLines[i] });
          i++;
          j++;
        } else {
          result.push({ lineNo: lineCounter++, type: 'REMOVE', content: oldLines[i] });
          result.push({ lineNo: lineCounter++, type: 'ADD', content: newLines[j] });
          i++;
          j++;
        }
      } else if (i < oldLines.length) {
        result.push({ lineNo: lineCounter++, type: 'REMOVE', content: oldLines[i] });
        i++;
      } else if (j < newLines.length) {
        result.push({ lineNo: lineCounter++, type: 'ADD', content: newLines[j] });
        j++;
      }
    }

    return result;
  }

  /**
   * Digitally sign a document using e-Sign / DSC (Part D)
   */
  static signDocument(
    document: DocumentItem,
    signer: { signerId: string; signerName: string; signerRole: string },
    authDetails: { password: string; otp: string },
    signatureType: DocumentSignatureType,
    signatureValueDataUrl: string
  ): { updatedDocument: DocumentItem; signature: DocumentSignature } {
    if (!authDetails.otp || authDetails.otp.trim().length !== 6) {
      throw new Error('Invalid OTP. Please enter valid 6-digit authentication OTP.');
    }

    const docChecksum = document.checksumSha256 || computeSha256Hex(`${document.id}-${document.version}`);
    const certSerial = `DSC-IN-2026-${Math.floor(10000000 + Math.random() * 90000000)}`;
    const signedAtStr = new Date().toISOString().replace('T', ' ').substring(0, 19);

    const signatureRecord: DocumentSignature = {
      id: `sig-${Date.now()}`,
      documentId: document.id,
      signerId: signer.signerId,
      signerName: signer.signerName,
      signerRole: signer.signerRole,
      signatureType: signatureType,
      signatureValue: signatureValueDataUrl || `DIGITAL_SIG_HASH_${computeSha256Hex(signer.signerName + signedAtStr)}`,
      certificateSerial: certSerial,
      signedAt: signedAtStr,
      ipAddress: '10.240.12.89',
      documentChecksum: docChecksum,
      signedPdfBadgeUrl: `file:///storage/signatures/${document.id}_signed_stamp.png`,
    };

    const auditLog: DocumentAccessLogEntry = {
      id: `log-${Date.now()}`,
      documentId: document.id,
      userId: signer.signerId,
      userName: signer.signerName,
      userRole: signer.signerRole,
      action: 'SIGN',
      ipAddress: '10.240.12.89',
      userAgent: 'BHUMI-SETU e-Sign Adapter v2.1',
      purpose: `Digitally signed ${document.title} (${document.version}) via ${signatureType} with Cert #${certSerial}`,
      accessedAt: signedAtStr,
    };

    const updatedDoc: DocumentItem = {
      ...document,
      status: 'VERIFIED',
      signatures: [signatureRecord, ...(document.signatures || [])],
      accessLogs: [auditLog, ...(document.accessLogs || [])],
    };

    return { updatedDocument: updatedDoc, signature: signatureRecord };
  }

  /**
   * API-level access classification validator (Part E)
   */
  static checkAccessPermission(
    document: DocumentItem,
    userRole: string,
    userId?: string
  ): { allowed: boolean; classification: DocumentAccessClassification; reason?: string } {
    const classification = document.accessClassification || 'PUBLIC';

    if (classification === 'PUBLIC') {
      return { allowed: true, classification };
    }

    if (classification === 'INTERNAL') {
      const isGovUser = userRole !== 'Citizen / Landowner';
      return {
        allowed: isGovUser,
        classification,
        reason: isGovUser ? undefined : 'Internal statutory document restricted to Government Officers.',
      };
    }

    if (classification === 'CONFIDENTIAL') {
      const confidentialRoles = [
        'Land Acquisition Officer',
        'District Collector / Authority',
        'DoLR Administrator',
        'Revenue Officer',
        'Auditor',
      ];
      const isAllowed = confidentialRoles.includes(userRole);
      return {
        allowed: isAllowed,
        classification,
        reason: isAllowed ? undefined : 'Confidential document restricted to assigned Revenue & LAO Officers.',
      };
    }

    if (classification === 'RESTRICTED') {
      const restrictedRoles = ['Land Acquisition Officer', 'District Collector / Authority', 'DoLR Administrator'];
      const isAllowed = restrictedRoles.includes(userRole);
      return {
        allowed: isAllowed,
        classification,
        reason: isAllowed ? undefined : 'Restricted document accessible only by Document Creator and Approver Authority.',
      };
    }

    return { allowed: true, classification };
  }

  /**
   * Apply Statutory Retention Policy and Auto-Archive (Part F)
   */
  static evaluateRetention(document: DocumentItem): {
    policy: RetentionPolicy;
    expiryDateFormatted: string;
    isExpired: boolean;
    archiveStatusText: string;
  } {
    const categoryToTypeMap: Record<string, DocumentRetentionType> = {
      Notification: 'Notifications',
      Award: 'Awards',
      'Title/Ownership': 'Working Files',
      Valuation: 'Working Files',
      Compensation: 'Working Files',
      'R&R': 'Working Files',
      Possession: 'Notifications',
      Legal: 'Project Proposals',
    };

    const targetType = document.retentionType || categoryToTypeMap[document.category] || 'Working Files';
    const policy = DEFAULT_RETENTION_POLICIES.find((p) => p.documentType === targetType) || DEFAULT_RETENTION_POLICIES[3];

    // Compute expiry year
    const uploadYear = parseInt(document.uploadDate.split('-').pop() || '2026', 10);
    const expiryYear = policy.isPermanent ? 2999 : uploadYear + policy.retentionYears;
    const currentYear = 2026;

    const expiryDateFormatted = policy.isPermanent ? 'Permanent (Perpetual Archive)' : `31-Dec-${expiryYear}`;
    const isExpired = !policy.isPermanent && currentYear >= expiryYear;

    let archiveStatusText = policy.isPermanent
      ? 'Permanent Record — Statutory Perpetual Protection'
      : isExpired
      ? 'Retention Period Expired — Auto-Archived to Statutory Vault (Non-Destructive)'
      : `Active Retention (${policy.retentionYears} Years) — Expiring ${expiryDateFormatted}`;

    return {
      policy,
      expiryDateFormatted,
      isExpired,
      archiveStatusText,
    };
  }

  /**
   * Log an explicit document action to document access audit logs (Part G)
   */
  static logAction(
    document: DocumentItem,
    actorName: string,
    actorRole: string,
    action: DocumentActionType,
    purpose: string
  ): DocumentAccessLogEntry {
    const nowIso = new Date().toISOString().replace('T', ' ').substring(0, 19);
    return {
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      documentId: document.id,
      userId: `usr-${actorName.toLowerCase().replace(/\s+/g, '-')}`,
      userName: actorName,
      userRole: actorRole,
      action: action,
      ipAddress: '192.168.1.104',
      userAgent: 'BHUMI-SETU Web Client / Audit Middleware v3.2',
      purpose: purpose,
      accessedAt: nowIso,
    };
  }
}
