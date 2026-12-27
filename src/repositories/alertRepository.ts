import { AlertItem } from '../types';

export const alertRepository = {
  getAlerts: async (): Promise<AlertItem[]> => {
    return [
      {
        id: 'alt-001',
        severity: 'CRITICAL',
        title: 'NH-48 Guntur Expansion SLA Breach',
        description: '18 ownership title dispute parcels overdue for Section 20F Award declaration.',
        projectId: 'proj-nh48',
        parcelId: 'p-10293',
        timestamp: '10 mins ago',
        actionLabel: 'Resolve Disputes',
        actionTargetTab: 'project-twin',
      },
      {
        id: 'alt-002',
        severity: 'WARNING',
        title: 'Cadastral OCR Area Mismatch',
        description: 'Document states 5.18 acres, Revenue DB states 4.82 acres. Difference: 0.36a.',
        projectId: 'proj-nh48',
        parcelId: 'p-10293',
        timestamp: '25 mins ago',
        actionLabel: 'Inspect OCR Diff',
        actionTargetTab: 'documents',
      },
      {
        id: 'alt-003',
        severity: 'CRITICAL',
        title: 'High Court Injunction Stay',
        description: 'Bhogapuram Airport Phase I project facing stay order on 12 parcels.',
        projectId: 'proj-airport-bhogapuram',
        timestamp: '1 hour ago',
        actionLabel: 'Open Action Center',
        actionTargetTab: 'action-center',
      },
    ];
  },
};
