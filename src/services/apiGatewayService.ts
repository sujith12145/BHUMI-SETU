export interface ApiEndpoint {
  id: string;
  name: string;
  stateOrOrg: string;
  protocol: 'REST / JSON' | 'SOAP / XML' | 'ISRO WMS/WMTS' | 'DBT / PFMS REST';
  endpointUrl: string;
  status: 'ACTIVE' | 'DEGRADED' | 'SYNCING' | 'MAINTENANCE';
  latencyMs: number;
  uptime24h: number; // e.g. 99.98
  dailyCalls: number;
  lastSyncTimestamp: string;
  schemaStandard: string;
  samplePayload: Record<string, any> | string;
}

export interface ApiGatewayMetrics {
  totalEndpoints: number;
  activeCount: number;
  avgLatencyMs: number;
  systemUptimePercentage: number;
  totalDailyVolume: number;
  lastGlobalSync: string;
}

export interface ApiSyncLog {
  id: string;
  timestamp: string;
  endpointId: string;
  endpointName: string;
  action: string;
  status: 'SUCCESS' | 'WARNING' | 'FAILED';
  recordsSynced: number;
  executionTimeMs: number;
}

class ApiGatewayService {
  private endpoints: ApiEndpoint[] = [
    {
      id: 'ep-ap-meebhoomi',
      name: 'AP Meebhoomi Land Records API',
      stateOrOrg: 'Andhra Pradesh',
      protocol: 'REST / JSON',
      endpointUrl: 'https://api.meebhoomi.ap.gov.in/v2/parcels/query',
      status: 'ACTIVE',
      latencyMs: 18,
      uptime24h: 99.96,
      dailyCalls: 342500,
      lastSyncTimestamp: new Date(Date.now() - 3 * 60000).toISOString(),
      schemaStandard: 'AP-15-FIELD-BHULEKH-STD-v2.1',
      samplePayload: {
        status: "SUCCESS",
        ulpin: "AP-GNT-10293-8821",
        surveyNumber: "142/2B",
        khasraNumber: "KH-402",
        khataNumber: "KT-8891",
        ownerName: "Venkateswara Rao",
        areaHectares: 1.45,
        encumbranceStatus: "CLEAR",
        mutationDate: "2024-03-12",
        district: "Guntur",
        village: "Tadepalle"
      }
    },
    {
      id: 'ep-gj-anyroor',
      name: 'Gujarat AnyRoOR Revenue Gateway',
      stateOrOrg: 'Gujarat',
      protocol: 'REST / JSON',
      endpointUrl: 'https://anyroor.gujarat.gov.in/api/v1/712-extract',
      status: 'ACTIVE',
      latencyMs: 24,
      uptime24h: 99.98,
      dailyCalls: 410200,
      lastSyncTimestamp: new Date(Date.now() - 8 * 60000).toISOString(),
      schemaStandard: 'GJ-7-12-RECORD-STD-v3.0',
      samplePayload: {
        status: "SUCCESS",
        ulpin: "GJ-AMD-90112-4410",
        surveyNumber: "88/1A",
        ownerName: "Patel Rajeshkumar",
        areaHectares: 2.10,
        irrigationType: "CANAL",
        district: "Ahmedabad",
        village: "Sanand"
      }
    },
    {
      id: 'ep-mh-mahabhulekh',
      name: 'MahaBhulekh 7/12 SOAP Sync API',
      stateOrOrg: 'Maharashtra',
      protocol: 'SOAP / XML',
      endpointUrl: 'https://mahabhulekh.maharashtra.gov.in/services/LandRecordService',
      status: 'ACTIVE',
      latencyMs: 35,
      uptime24h: 99.89,
      dailyCalls: 298400,
      lastSyncTimestamp: new Date(Date.now() - 12 * 60000).toISOString(),
      schemaStandard: 'MH-712-SOAP-ENVELOPE-v1.4',
      samplePayload: `<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/">
  <soapenv:Body>
    <LandRecordResponse>
      <ULPIN>MH-PUN-30491-1192</ULPIN>
      <GatNumber>204</GatNumber>
      <LandholderName>Pawar Sambhaji</LandholderName>
      <AreaHectare>0.98</AreaHectare>
      <EncumbranceFlag>0</EncumbranceFlag>
    </LandRecordResponse>
  </soapenv:Body>
</soapenv:Envelope>`
    },
    {
      id: 'ep-mp-bhulekh',
      name: 'MP Bhulekh Revenue Portal API',
      stateOrOrg: 'Madhya Pradesh',
      protocol: 'REST / JSON',
      endpointUrl: 'https://mpbhulekh.gov.in/api/khasra-detail',
      status: 'ACTIVE',
      latencyMs: 19,
      uptime24h: 99.95,
      dailyCalls: 185000,
      lastSyncTimestamp: new Date(Date.now() - 5 * 60000).toISOString(),
      schemaStandard: 'MP-KHASRA-STD-v2.0',
      samplePayload: {
        status: "SUCCESS",
        ulpin: "MP-IND-50192-3310",
        khasraNo: "112/4",
        ownerName: "Sharma Ramesh Chandra",
        areaHectares: 1.80,
        landUse: "AGRICULTURAL"
      }
    },
    {
      id: 'ep-isro-bhuvan',
      name: 'ISRO Bhuvan Spatial Geo-Server WMS',
      stateOrOrg: 'ISRO / National',
      protocol: 'ISRO WMS/WMTS',
      endpointUrl: 'https://bhuvan-vec1.nrsc.gov.in/bhuvan/wms',
      status: 'ACTIVE',
      latencyMs: 42,
      uptime24h: 99.99,
      dailyCalls: 512000,
      lastSyncTimestamp: new Date(Date.now() - 1 * 60000).toISOString(),
      schemaStandard: 'OGC-WMS-1.3.0-BHUVAN-CADASTRA',
      samplePayload: {
        service: "WMS",
        version: "1.3.0",
        layer: "bhuvan_cadastral_land_acquisition",
        bbox: "80.412,16.512,80.445,16.545",
        srs: "EPSG:4326",
        format: "image/png"
      }
    },
    {
      id: 'ep-dilrmp-gateway',
      name: 'DILRMP Central Standardization Gateway',
      stateOrOrg: 'Ministry of Rural Dev',
      protocol: 'REST / JSON',
      endpointUrl: 'https://dilrmp.nic.in/api/v1/national-ulpin-registry',
      status: 'ACTIVE',
      latencyMs: 14,
      uptime24h: 99.97,
      dailyCalls: 620000,
      lastSyncTimestamp: new Date(Date.now() - 2 * 60000).toISOString(),
      schemaStandard: 'NATIONAL-ULPIN-STD-v4.0',
      samplePayload: {
        status: "VALIDATED",
        ulpinCount: 1420931,
        nationalConsistencyScore: 98.4,
        activeStatesConnected: 28
      }
    },
    {
      id: 'ep-ecourts-injunction',
      name: 'High Court eCourts Injunction Registry',
      stateOrOrg: 'Ministry of Law & Justice',
      protocol: 'REST / JSON',
      endpointUrl: 'https://ecourts.gov.in/api/land-disputes/active-stays',
      status: 'ACTIVE',
      latencyMs: 58,
      uptime24h: 99.75,
      dailyCalls: 94000,
      lastSyncTimestamp: new Date(Date.now() - 15 * 60000).toISOString(),
      schemaStandard: 'ECOURTS-INJUNCTION-STD-v1.2',
      samplePayload: {
        status: "STAY_FOUND",
        caseNumber: "WP-4019/2025",
        courtName: "Andhra Pradesh High Court",
        stayParcels: ["AP-GNT-10293-8821"],
        nextHearingDate: "2026-09-24"
      }
    },
    {
      id: 'ep-pfms-dbt',
      name: 'PFMS Direct Benefit Transfer Gateway',
      stateOrOrg: 'Ministry of Finance',
      protocol: 'DBT / PFMS REST',
      endpointUrl: 'https://pfms.nic.in/api/dbt/compensation-disburse',
      status: 'ACTIVE',
      latencyMs: 28,
      uptime24h: 99.98,
      dailyCalls: 310000,
      lastSyncTimestamp: new Date(Date.now() - 4 * 60000).toISOString(),
      schemaStandard: 'PFMS-DBT-DISBURSE-v3.1',
      samplePayload: {
        txnStatus: "ACKNOWLEDGED",
        batchId: "PFMS-BATCH-89012",
        disbursedAmountINR: 42800000,
        beneficiaryCount: 42,
        bankAckRate: 100.0
      }
    }
  ];

  private logs: ApiSyncLog[] = [
    {
      id: 'log-101',
      timestamp: new Date(Date.now() - 3 * 60000).toISOString(),
      endpointId: 'ep-ap-meebhoomi',
      endpointName: 'AP Meebhoomi Land Records API',
      action: 'INCREMENTAL_PARCEL_SYNC',
      status: 'SUCCESS',
      recordsSynced: 1240,
      executionTimeMs: 412
    },
    {
      id: 'log-102',
      timestamp: new Date(Date.now() - 8 * 60000).toISOString(),
      endpointId: 'ep-gj-anyroor',
      endpointName: 'Gujarat AnyRoOR Revenue Gateway',
      action: 'TITLE_VERIFICATION_CHECK',
      status: 'SUCCESS',
      recordsSynced: 850,
      executionTimeMs: 318
    },
    {
      id: 'log-103',
      timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
      endpointId: 'ep-ecourts-injunction',
      endpointName: 'High Court eCourts Injunction Registry',
      action: 'INJUNCTION_STAY_SWEEP',
      status: 'WARNING',
      recordsSynced: 14,
      executionTimeMs: 890
    }
  ];

  public getEndpoints(): ApiEndpoint[] {
    return this.endpoints;
  }

  public getMetrics(): ApiGatewayMetrics {
    const totalDailyVolume = this.endpoints.reduce((acc, ep) => acc + ep.dailyCalls, 0);
    const avgLatencyMs = Math.round(
      this.endpoints.reduce((acc, ep) => acc + ep.latencyMs, 0) / this.endpoints.length
    );
    const systemUptimePercentage = Number(
      (
        this.endpoints.reduce((acc, ep) => acc + ep.uptime24h, 0) / this.endpoints.length
      ).toFixed(2)
    );

    return {
      totalEndpoints: this.endpoints.length,
      activeCount: this.endpoints.filter((ep) => ep.status === 'ACTIVE').length,
      avgLatencyMs,
      systemUptimePercentage,
      totalDailyVolume,
      lastGlobalSync: new Date().toISOString(),
    };
  }

  public getSyncLogs(): ApiSyncLog[] {
    return this.logs;
  }

  public syncAllEndpoints(): ApiSyncLog[] {
    const timestamp = new Date().toISOString();
    const newLogs: ApiSyncLog[] = this.endpoints.map((ep, idx) => {
      ep.lastSyncTimestamp = timestamp;
      ep.latencyMs = Math.max(12, Math.floor(ep.latencyMs + (Math.random() * 6 - 3)));
      return {
        id: `log-${Date.now()}-${idx}`,
        timestamp,
        endpointId: ep.id,
        endpointName: ep.name,
        action: 'FORCE_GLOBAL_SYNC',
        status: 'SUCCESS',
        recordsSynced: Math.floor(Math.random() * 500) + 100,
        executionTimeMs: Math.floor(Math.random() * 300) + 150,
      };
    });

    this.logs = [...newLogs, ...this.logs].slice(0, 20);
    return newLogs;
  }
}

export const apiGatewayService = new ApiGatewayService();
