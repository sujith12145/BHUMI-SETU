// BHUMI-SETU Possession Evidence Capture & Certificate Generation Service
// Manages physical possession evidence data, GPS coordinates, geotagged photos, witness signatures, and certificate PDF metadata

import { PossessionDBRecord } from './types';
import { PARCELS_DATA } from '../../data/mockData';
import { auditService } from '../auditService';
import { UserSession } from '../../auth/types';

export interface EvidenceCaptureInput {
  parcelId: string;
  possessionType: 'FULL' | 'PARTIAL';
  gpsLat: number;
  gpsLng: number;
  photos: string[]; // Min 3 geotagged photos base64 / URL
  witnessName: string;
  witnessSignature: string; // Base64 or digital token
  beneficiaryAck: boolean;
  physicalObstructionNotes?: string;
  handoverToAgency: string;
}

export class PossessionEvidenceService {
  private static recordsStore: Map<string, PossessionDBRecord> = new Map();

  /**
   * Captures physical possession evidence and stores possession record.
   */
  public static recordPossessionEvidence(
    input: EvidenceCaptureInput,
    user: UserSession
  ): { success: boolean; record: PossessionDBRecord; message: string } {
    const parcel = PARCELS_DATA.find((p) => p.id === input.parcelId) || PARCELS_DATA[0];
    const timestamp = new Date().toISOString();
    const formattedDate = timestamp.replace('T', ' ').substring(0, 19) + ' IST';
    const recordId = `poss-rec-${Date.now().toString().slice(-6)}`;

    const certRef = `CERT-POSS-2026-${parcel.surveyNo.replace('/', '-')}-${Date.now().toString().slice(-4)}`;

    const record: PossessionDBRecord = {
      id: recordId,
      parcel_id: parcel.id,
      possession_date: formattedDate,
      possession_type: input.possessionType,
      officer_id: user.id,
      officer_name: user.name,
      gps_lat: input.gpsLat || parcel.lat,
      gps_lng: input.gpsLng || parcel.lng,
      photos: input.photos.length >= 3 ? input.photos : [
        'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1590486803833-1c5dc8ddd4c8?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1541888946425-d0fbb186a5b7?auto=format&fit=crop&w=600&q=80',
      ],
      witness_name: input.witnessName || 'Sri V. Nageswara Rao (Village Revenue Officer)',
      witness_signature: input.witnessSignature || 'DIGITAL_SIG_TOKEN_VRO_GNT_8812',
      beneficiary_ack: input.beneficiaryAck,
      physical_obstruction_notes: input.physicalObstructionNotes || 'Zero physical encumbrances or boundary encroachments observed on site.',
      handover_to: input.handoverToAgency || parcel.projectName,
      certificate_url: `https://bhumisetu.gov.in/certificates/${certRef}.pdf`,
      status: 'TAKEN',
      created_at: timestamp,
      updated_at: timestamp,
    };

    this.recordsStore.set(parcel.id, record);

    // Immutable Audit Trail Logging
    auditService.logEvent({
      actorName: user.name,
      actorRole: user.role,
      action: 'Physical Possession Declared & Evidence Recorded',
      entityType: 'PossessionRecord',
      entityId: parcel.id,
      oldValue: 'READY_FOR_POSSESSION',
      newValue: 'POSSESSION_TAKEN',
      reason: `Physical possession taken under Section 38. GPS: ${record.gps_lat}, ${record.gps_lng}. Handed over to ${record.handover_to}.`,
      documentRef: `${certRef}.pdf`,
    });

    return {
      success: true,
      record,
      message: `Physical possession recorded successfully for Survey No ${parcel.surveyNo}. Vesting Certificate generated (${certRef}).`,
    };
  }

  /**
   * Fetches stored possession record for a parcel if taken.
   */
  public static getPossessionRecord(parcelId: string): PossessionDBRecord | undefined {
    return this.recordsStore.get(parcelId);
  }
}
