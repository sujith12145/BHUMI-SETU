/**
 * BHUMI-SETU — Central Government API Adapter Registry & Health Manager
 */

import { BaseGovAdapter } from './baseAdapter';
import { lrmsAdapter } from './lrmsAdapter';
import { dilrmpAdapter } from './dilrmpAdapter';
import { cadastralAdapter } from './cadastralAdapter';
import { treasuryAdapter } from './treasuryAdapter';
import { courtAdapter } from './courtAdapter';
import { aadhaarAdapter } from './aadhaarAdapter';
import { smsAdapter } from './smsAdapter';
import { AdapterHealth, AdapterCallLog, AdapterResponse } from './adapterTypes';

class AdapterRegistryService {
  private adapters: Map<string, BaseGovAdapter> = new Map();
  private callLogs: AdapterCallLog[] = [];
  private maxLogEntries = 100;

  constructor() {
    this.register(lrmsAdapter);
    this.register(dilrmpAdapter);
    this.register(cadastralAdapter);
    this.register(treasuryAdapter);
    this.register(courtAdapter);
    this.register(aadhaarAdapter);
    this.register(smsAdapter);

    // Setup global hook for BaseGovAdapter logging
    (globalThis as any).__BHUMI_ADAPTER_LOGGER__ = (log: AdapterCallLog) => {
      this.callLogs.unshift(log);
      if (this.callLogs.length > this.maxLogEntries) {
        this.callLogs = this.callLogs.slice(0, this.maxLogEntries);
      }
    };

    // Pre-populate some initial sample logs for demo dashboard
    this.seedInitialCallLogs();
  }

  private register(adapter: BaseGovAdapter): void {
    this.adapters.set(adapter.adapterId, adapter);
  }

  public getAdapter(adapterId: string): BaseGovAdapter | undefined {
    return this.adapters.get(adapterId);
  }

  public getAllAdapters(): BaseGovAdapter[] {
    return Array.from(this.adapters.values());
  }

  public getAllHealth(): AdapterHealth[] {
    return this.getAllAdapters().map((adapter) => adapter.getHealth());
  }

  public getCallLogs(): AdapterCallLog[] {
    return [...this.callLogs];
  }

  public clearCallLogs(): void {
    this.callLogs = [];
  }

  public toggleFailureSimulation(adapterId: string, fail: boolean): AdapterHealth | null {
    const adapter = this.adapters.get(adapterId);
    if (!adapter) return null;
    adapter.setForcedFailure(fail);
    return adapter.getHealth();
  }

  /**
   * Run live endpoint test for sandbox modal
   */
  public async testEndpoint(adapterId: string, params: Record<string, any> = {}): Promise<AdapterResponse> {
    switch (adapterId) {
      case 'lrms-adapter':
        return lrmsAdapter.getOwner(params.survey_no || '128/2A', params.village || 'Thullur');
      case 'dilrmp-adapter':
        return dilrmpAdapter.getULPIN(params.parcel_id || 'AP-GNT-0128');
      case 'cadastral-adapter':
        return cadastralAdapter.getParcelGeometry(params.survey_no || '128/2A', params.village || 'Thullur');
      case 'treasury-adapter':
        return treasuryAdapter.getPaymentStatus(params.comp_id || 'COMP-001');
      case 'court-adapter':
        return courtAdapter.getCaseStatus(params.parcel_id || 'AP-GNT-0128');
      case 'aadhaar-adapter':
        return aadhaarAdapter.verifyAadhaar({
          aadhaar_number: params.aadhaar_number || '999988887777',
          purpose: 'Sandbox Health Check Test',
        });
      case 'sms-adapter':
        return smsAdapter.sendSMS({
          recipient_phone: params.recipient_phone || '+91 94401 92831',
          template_id: 'DLT-11029381',
          message_text: 'BHUMI-SETU: Verification test message for Government API Gateway integration.',
          language: 'EN',
        });
      default:
        throw new Error(`Unknown adapter ID: ${adapterId}`);
    }
  }

  private seedInitialCallLogs(): void {
    const sampleEndpoints = [
      { id: 'lrms-adapter', name: 'LRMS Land Records Portal', ep: '/api/adapters/lrms/owner' },
      { id: 'dilrmp-adapter', name: 'DILRMP Bhu-Aadhaar Portal', ep: '/api/adapters/dilrmp/ulpin' },
      { id: 'cadastral-adapter', name: 'BhuNaksha Cadastral Portal', ep: '/api/adapters/cadastral/parcel' },
      { id: 'treasury-adapter', name: 'PFMS Treasury Portal', ep: '/api/adapters/treasury/payment' },
      { id: 'court-adapter', name: 'eCourts Information System', ep: '/api/adapters/court/case' },
    ];

    sampleEndpoints.forEach((item, idx) => {
      this.callLogs.push({
        id: `call-init-${idx + 1}`,
        adapterId: item.id,
        adapterName: item.name,
        endpoint: item.ep,
        requestMethod: 'GET',
        requestParams: { survey_no: '128/2A', village: 'Thullur' },
        responseStatus: 200,
        latencyMs: 180 + idx * 25,
        timestamp: new Date(Date.now() - (idx + 1) * 120000).toISOString(),
        isSuccess: true,
      });
    });
  }
}

export const adapterRegistry = new AdapterRegistryService();
