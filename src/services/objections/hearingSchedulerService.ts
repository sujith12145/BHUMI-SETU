import { HearingRecord, ObjectionRecord } from './types';
import { objectionService } from './objectionService';
import { auditService } from '../auditService';

export interface HearingSlot {
  date: string;
  time: string;
  officerId: string;
  venue: string;
}

export interface HearingNoticeTemplate {
  noticeNumber: string;
  objectionNumber: string;
  objectorName: string;
  parcelSurveyNumber: string;
  villageName: string;
  hearingOfficerName: string;
  hearingOfficerDesignation: string;
  scheduledDate: string;
  scheduledTime: string;
  venue: string;
  requiredDocuments: string[];
  issuedDate: string;
  noticeText: string;
}

class HearingSchedulerService {
  private officers = [
    {
      id: 'lao-001',
      name: 'Shri. N. V. Raman, APCS',
      designation: 'Land Acquisition Officer, Guntur',
      district: 'Guntur',
    },
    {
      id: 'lao-002',
      name: 'Smt. Lakshmi Devi, KAS',
      designation: 'Special Land Acquisition Officer',
      district: 'Ramanagara',
    },
    {
      id: 'lao-003',
      name: 'Shri. Rajesh Patil, IAS',
      designation: 'Additional District Collector',
      district: 'Pune',
    },
  ];

  private venues = [
    'Collectorate Conference Room #1, Guntur',
    'Revenue Divisional Office, Mangalagiri',
    'LAO Court Hall #2, Mini Vidhana Soudha, Ramanagara',
    'Collectorate Chamber, Council Hall, Pune',
  ];

  /**
   * Get list of available hearing officers
   */
  getHearingOfficers() {
    return this.officers;
  }

  /**
   * Get available venues
   */
  getVenues() {
    return this.venues;
  }

  /**
   * Check if a proposed officer hearing time slot has a scheduling conflict
   */
  detectConflict(
    officerId: string,
    scheduledDate: string,
    scheduledTime: string,
    excludeHearingId?: string
  ): { hasConflict: boolean; conflictingHearing?: HearingRecord } {
    const existingHearings = objectionService.getHearings();

    const conflict = existingHearings.find(
      (h) =>
        h.id !== excludeHearingId &&
        h.status === 'SCHEDULED' &&
        h.hearingOfficerId === officerId &&
        h.scheduledDate === scheduledDate &&
        h.scheduledTime === scheduledTime
    );

    return {
      hasConflict: !!conflict,
      conflictingHearing: conflict,
    };
  }

  /**
   * Auto-schedule a hearing based on 30-day statutory SLA from objection creation
   */
  autoScheduleHearing(
    objectionId: string,
    officerId?: string,
    venue?: string
  ): HearingRecord {
    const obj = objectionService.getObjectionById(objectionId);
    if (!obj) throw new Error(`Objection ${objectionId} not found.`);

    // Choose default officer matching district or first available
    const officer =
      this.officers.find((o) => o.id === officerId) ||
      this.officers.find((o) => o.district.toLowerCase() === obj.districtName.toLowerCase()) ||
      this.officers[0];

    // Pick venue
    const selectedVenue = venue || this.venues[0];

    // Calculate SLA target date (e.g. 14 days from today or before 30-day SLA due date)
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + 10); // Schedule within next 10 days
    const dateStr = targetDate.toISOString().split('T')[0];
    const timeStr = '11:00 AM';

    // Conflict check
    const conflictCheck = this.detectConflict(officer.id, dateStr, timeStr);
    if (conflictCheck.hasConflict) {
      // Shift to next day 02:30 PM if conflict
      targetDate.setDate(targetDate.getDate() + 1);
    }

    const finalDateStr = targetDate.toISOString().split('T')[0];
    const year = new Date().getFullYear();
    const existingHearings = objectionService.getHearings();
    const seq = String(existingHearings.length + 45).padStart(4, '0');
    const state = obj.stateCode || 'AP';
    const hearingNumber = `HRG-${state}-${year}-${seq}`;

    const newHearing: HearingRecord = {
      id: `hrg-${Date.now()}`,
      hearingNumber,
      objectionId: obj.id,
      objectionNumber: obj.objectionNumber,
      projectId: obj.projectId,
      parcelId: obj.parcelId,
      hearingOfficerId: officer.id,
      hearingOfficerName: officer.name,
      hearingOfficerDesignation: officer.designation,
      scheduledDate: finalDateStr,
      scheduledTime: timeStr,
      venue: selectedVenue,
      status: 'SCHEDULED',
      objectorPresent: false,
      documentsPresented: [],
      interpreterRequired: false,
      createdAt: new Date().toISOString(),
    };

    // Attach to existing hearings list & update objection status
    existingHearings.unshift(newHearing);
    obj.status = 'SCHEDULED';
    obj.hearingId = newHearing.id;

    auditService.logAction(
      officer.name,
      'SCHEDULE_HEARING',
      'hearings',
      newHearing.id,
      `Auto-scheduled hearing ${newHearing.hearingNumber} for Objection ${obj.objectionNumber} on ${finalDateStr} at ${selectedVenue}`
    );

    return newHearing;
  }

  /**
   * Generate official Hearing Notice document template
   */
  generateHearingNotice(hearingId: string): HearingNoticeTemplate {
    const hearings = objectionService.getHearings();
    const hearing = hearings.find((h) => h.id === hearingId);
    if (!hearing) throw new Error(`Hearing ${hearingId} not found.`);

    const obj = objectionService.getObjectionById(hearing.objectionId);
    const objectorName = obj?.objectorName || 'Claimant / Objector';
    const surveyNo = obj?.parcelSurveyNumber || 'N/A';
    const village = obj?.villageName || 'N/A';

    const year = new Date().getFullYear();
    const noticeNumber = `NOTICE-${hearing.hearingNumber.replace('HRG-', '')}`;

    const noticeText = `
OFFICE OF THE LAND ACQUISITION OFFICER & COMPETENT AUTHORITY
RFCTLARR ACT 2013 — SECTION 15 HEARING NOTICE

Notice is hereby given to Sri/Smt ${objectorName} regarding Objection Ref: ${hearing.objectionNumber} submitted against land acquisition in Survey No. ${surveyNo}, Village ${village}.

You are requested to appear in person or through an authorized legal representative for statutory hearing before ${hearing.hearingOfficerName} (${hearing.hearingOfficerDesignation}) on ${hearing.scheduledDate} at ${hearing.scheduledTime} at ${hearing.venue}.

Please bring original ownership documents, revenue extracts (Pahani/7-12), Aadhaar identification, and proof of claim.
    `.trim();

    return {
      noticeNumber,
      objectionNumber: hearing.objectionNumber,
      objectorName,
      parcelSurveyNumber: surveyNo,
      villageName: village,
      hearingOfficerName: hearing.hearingOfficerName,
      hearingOfficerDesignation: hearing.hearingOfficerDesignation,
      scheduledDate: hearing.scheduledDate,
      scheduledTime: hearing.scheduledTime,
      venue: hearing.venue,
      requiredDocuments: [
        'Original Title Deed / Sale Deed / Patta',
        'Updated Revenue Records (Pahani / 7-12 / Record of Rights)',
        'Government Photo ID (Aadhaar / Voter ID)',
        'Survey Map / Field Measurement Extract',
      ],
      issuedDate: new Date().toISOString().split('T')[0],
      noticeText,
    };
  }
}

export const hearingSchedulerService = new HearingSchedulerService();
