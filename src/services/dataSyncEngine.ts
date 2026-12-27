import { DataSyncJob, DataConflict, DataSourceMetadata } from '../types/integrationTypes';
import { OFFICIAL_SOURCE_REGISTRY } from '../integrations/sourceRegistry';

class DataSyncEngine {
  private syncJobs: DataSyncJob[] = [
    {
      id: 'job-901',
      providerId: 'src-dilrmp-mord',
      providerName: 'DILRMP Central National Registry',
      startedAt: new Date(Date.now() - 30 * 60000).toISOString(),
      completedAt: new Date(Date.now() - 28 * 60000).toISOString(),
      recordsRead: 14820,
      recordsInserted: 120,
      recordsUpdated: 412,
      recordsRejected: 4,
      errors: ['Minor ULPIN checksum format warning on 4 records'],
      status: 'SUCCESS',
    },
    {
      id: 'job-902',
      providerId: 'src-ap-meebhoomi',
      providerName: 'AP Mee Bhoomi Land Record Portal',
      startedAt: new Date(Date.now() - 60 * 60000).toISOString(),
      completedAt: new Date(Date.now() - 57 * 60000).toISOString(),
      recordsRead: 3420,
      recordsInserted: 14,
      recordsUpdated: 88,
      recordsRejected: 2,
      errors: [],
      status: 'SUCCESS',
    },
    {
      id: 'job-903',
      providerId: 'src-ecourts-disputes',
      providerName: 'High Court eCourts Injunction Registry',
      startedAt: new Date(Date.now() - 120 * 60000).toISOString(),
      completedAt: new Date(Date.now() - 118 * 60000).toISOString(),
      recordsRead: 940,
      recordsInserted: 2,
      recordsUpdated: 14,
      recordsRejected: 0,
      errors: ['14 court stay injunctions flagged for executive review'],
      status: 'SUCCESS',
    },
  ];

  private conflicts: DataConflict[] = [
    {
      id: 'cnf-101',
      parcelId: 'p-10293',
      ULPIN: 'AP-GNT-10293-8821',
      surveyNumber: '142/2B',
      village: 'Tadepalle',
      fieldName: 'areaAcres',
      sourceAVal: 1.45,
      sourceAInfo: {
        system: 'Internal SLA Survey & Physical Handover Measurement',
        lastUpdated: '2026-09-07 14:20 IST',
      },
      sourceBVal: 1.81,
      sourceBInfo: {
        system: 'External AP Mee Bhoomi Public Adangal Register (1994)',
        lastUpdated: '2026-03-12 10:30 IST',
      },
      difference: '0.36 Acres Discrepancy (24.8% Variance)',
      status: 'CONFLICT_REQUIRES_VERIFICATION',
      assignedOfficer: 'M. Subba Rao (Tahsildar)',
    },
    {
      id: 'cnf-102',
      parcelId: 'p-10298',
      ULPIN: 'AP-GNT-10298-8826',
      surveyNumber: '145/1',
      village: 'Kantheru',
      fieldName: 'ownerName',
      sourceAVal: 'K. Rama Krishna & Bros',
      sourceAInfo: {
        system: 'Land Acquisition Award Gazette Notice (Sec 23)',
        lastUpdated: '2026-08-15 11:00 IST',
      },
      sourceBVal: 'K. Rama Krishna (Individual Title)',
      sourceBInfo: {
        system: 'DigiLocker Cryptographic Title Deed Extract',
        lastUpdated: '2026-01-10 16:45 IST',
      },
      difference: 'Joint Titleholder Partition Discrepancy',
      status: 'CONFLICT_REQUIRES_VERIFICATION',
      assignedOfficer: 'S. Lakshmi Narayana (LAO)',
    },
  ];

  public getSyncJobs(): DataSyncJob[] {
    return this.syncJobs;
  }

  public getConflicts(): DataConflict[] {
    return this.conflicts;
  }

  public triggerSyncJob(providerId: string): DataSyncJob {
    const registrySource = OFFICIAL_SOURCE_REGISTRY.find((s) => s.sourceId === providerId);
    const providerName = registrySource ? registrySource.sourceName : 'External Government Provider';

    const startedAt = new Date().toISOString();
    const recordsRead = Math.floor(Math.random() * 2000) + 500;
    const recordsInserted = Math.floor(Math.random() * 50);
    const recordsUpdated = Math.floor(Math.random() * 200) + 10;

    const newJob: DataSyncJob = {
      id: `job-${Date.now()}`,
      providerId,
      providerName,
      startedAt,
      completedAt: new Date(Date.now() + 1500).toISOString(),
      recordsRead,
      recordsInserted,
      recordsUpdated,
      recordsRejected: 0,
      errors: [],
      status: 'SUCCESS',
    };

    if (registrySource) {
      registrySource.retrievedAt = new Date().toISOString();
      registrySource.lastUpdated = new Date().toISOString();
    }

    this.syncJobs.unshift(newJob);
    return newJob;
  }

  public resolveConflict(
    conflictId: string,
    chosenVal: string | number,
    officerNote: string,
    officerName: string = 'Revenue Officer'
  ): DataConflict | undefined {
    const cnf = this.conflicts.find((c) => c.id === conflictId);
    if (cnf) {
      cnf.status = 'RESOLVED';
      cnf.resolvedValue = chosenVal;
      cnf.resolutionNote = officerNote;
      cnf.resolvedAt = new Date().toISOString();
      cnf.assignedOfficer = officerName;
    }
    return cnf;
  }
}

export const dataSyncEngine = new DataSyncEngine();
