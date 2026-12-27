import { DataSourceMetadata } from '../types/integrationTypes';
import { getRegistrySource } from './sourceRegistry';

export interface StateDilrmpTelemetry {
  stateCode: string;
  stateName: string;
  totalDistricts: number;
  totalVillages: number;
  rorComputerizedPct: number; // e.g. 99.4
  cadastralDigitizedPct: number; // e.g. 94.2
  ulpinSeededPct: number; // e.g. 88.6
  geoReferencingPct: number; // e.g. 91.0
  rorMapLinkagePct: number; // e.g. 89.4
  status: 'ACTIVE' | 'SYNCING' | 'MAINTENANCE';
}

export class DILRMPProvider {
  private metadata: DataSourceMetadata;
  private stateTelemetry: StateDilrmpTelemetry[] = [
    {
      stateCode: 'AP',
      stateName: 'Andhra Pradesh',
      totalDistricts: 26,
      totalVillages: 17398,
      rorComputerizedPct: 99.8,
      cadastralDigitizedPct: 96.4,
      ulpinSeededPct: 94.2,
      geoReferencingPct: 95.1,
      rorMapLinkagePct: 93.8,
      status: 'ACTIVE',
    },
    {
      stateCode: 'GJ',
      stateName: 'Gujarat',
      totalDistricts: 33,
      totalVillages: 18584,
      rorComputerizedPct: 100.0,
      cadastralDigitizedPct: 98.9,
      ulpinSeededPct: 96.5,
      geoReferencingPct: 97.4,
      rorMapLinkagePct: 96.1,
      status: 'ACTIVE',
    },
    {
      stateCode: 'MH',
      stateName: 'Maharashtra',
      totalDistricts: 36,
      totalVillages: 43665,
      rorComputerizedPct: 99.2,
      cadastralDigitizedPct: 93.8,
      ulpinSeededPct: 91.0,
      geoReferencingPct: 92.5,
      rorMapLinkagePct: 90.2,
      status: 'ACTIVE',
    },
    {
      stateCode: 'MP',
      stateName: 'Madhya Pradesh',
      totalDistricts: 55,
      totalVillages: 54903,
      rorComputerizedPct: 99.6,
      cadastralDigitizedPct: 95.2,
      ulpinSeededPct: 92.4,
      geoReferencingPct: 94.0,
      rorMapLinkagePct: 91.8,
      status: 'ACTIVE',
    },
    {
      stateCode: 'OR',
      stateName: 'Odisha',
      totalDistricts: 30,
      totalVillages: 51313,
      rorComputerizedPct: 98.4,
      cadastralDigitizedPct: 91.6,
      ulpinSeededPct: 86.8,
      geoReferencingPct: 89.2,
      rorMapLinkagePct: 87.5,
      status: 'ACTIVE',
    },
  ];

  constructor() {
    this.metadata = getRegistrySource('src-dilrmp-mord')!;
  }

  public getMetadata(): DataSourceMetadata {
    return this.metadata;
  }

  public getAllStateTelemetry(): StateDilrmpTelemetry[] {
    return this.stateTelemetry;
  }

  public getStateTelemetry(stateCode: string): StateDilrmpTelemetry | undefined {
    return this.stateTelemetry.find((s) => s.stateCode === stateCode || s.stateName.toLowerCase().includes(stateCode.toLowerCase()));
  }

  public getNationalSummary(): {
    totalStatesTracked: number;
    avgRorComputerized: number;
    avgCadastralDigitized: number;
    avgUlpinSeeded: number;
    totalVillagesCovered: number;
  } {
    const totalVillagesCovered = this.stateTelemetry.reduce((acc, s) => acc + s.totalVillages, 0);
    const avgRorComputerized = Number((this.stateTelemetry.reduce((acc, s) => acc + s.rorComputerizedPct, 0) / this.stateTelemetry.length).toFixed(1));
    const avgCadastralDigitized = Number((this.stateTelemetry.reduce((acc, s) => acc + s.cadastralDigitizedPct, 0) / this.stateTelemetry.length).toFixed(1));
    const avgUlpinSeeded = Number((this.stateTelemetry.reduce((acc, s) => acc + s.ulpinSeededPct, 0) / this.stateTelemetry.length).toFixed(1));

    return {
      totalStatesTracked: this.stateTelemetry.length,
      avgRorComputerized,
      avgCadastralDigitized,
      avgUlpinSeeded,
      totalVillagesCovered,
    };
  }
}

export const dilrmpProvider = new DILRMPProvider();
