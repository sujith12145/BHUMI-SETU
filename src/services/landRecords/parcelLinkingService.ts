import { ExtractedLandRecord } from '../../types/landRecordTypes';

export interface GISParcelLink {
  parcelId: string;
  ulpin: string;
  surveyNumber: string;
  village: string;
  tehsil: string;
  district: string;
  gisPolygonAreaAcres: number;
  documentAreaAcres: number;
  areaDiscrepancyAcres: number;
  discrepancyPct: number;
  matchStatus: 'EXACT_MATCH' | 'MINOR_DISCREPANCY' | 'MAJOR_DISCREPANCY' | 'UNLINKED';
  linkedAt: string;
  linkedBy: string;
}

export class ParcelLinkingService {
  private linkedParcels: Map<string, GISParcelLink> = new Map();

  constructor() {
    // Seed initial link for DOC-GNT-1242A
    this.linkedParcels.set('EXTRACT-DOC-GNT-1242A', {
      parcelId: 'PARCEL-AP-GNT-1242A',
      ulpin: 'AP-GNT-001245',
      surveyNumber: '124/2A',
      village: 'Tadikonda',
      tehsil: 'Guntur Rural',
      district: 'Guntur',
      gisPolygonAreaAcres: 2.71,
      documentAreaAcres: 2.35,
      areaDiscrepancyAcres: 0.36,
      discrepancyPct: 13.28,
      matchStatus: 'MAJOR_DISCREPANCY',
      linkedAt: '08 Sep 2026, 04:15 IST',
      linkedBy: 'LAO Guntur Division',
    });
  }

  public getParcelLink(recordId: string): GISParcelLink | undefined {
    return this.linkedParcels.get(recordId);
  }

  public linkRecordToParcel(
    record: ExtractedLandRecord,
    gisPolygonArea: number,
    officerName: string
  ): GISParcelLink {
    const docArea = typeof record.area.value === 'number' ? record.area.value : parseFloat(String(record.area.value)) || 0;
    const diff = Math.abs(docArea - gisPolygonArea);
    const pct = gisPolygonArea > 0 ? (diff / gisPolygonArea) * 100 : 0;

    let matchStatus: GISParcelLink['matchStatus'] = 'EXACT_MATCH';
    if (pct > 5) {
      matchStatus = 'MAJOR_DISCREPANCY';
    } else if (pct > 2) {
      matchStatus = 'MINOR_DISCREPANCY';
    }

    const link: GISParcelLink = {
      parcelId: `PARCEL-AP-GNT-${record.surveyNumber.value.replace(/[^A-Z0-9]/gi, '')}`,
      ulpin: `AP-GNT-${Math.floor(100000 + Math.random() * 900000)}`,
      surveyNumber: String(record.surveyNumber.value),
      village: String(record.village.value),
      tehsil: String(record.tehsil.value),
      district: String(record.district.value),
      gisPolygonAreaAcres: gisPolygonArea,
      documentAreaAcres: docArea,
      areaDiscrepancyAcres: parseFloat(diff.toFixed(2)),
      discrepancyPct: parseFloat(pct.toFixed(2)),
      matchStatus,
      linkedAt: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' IST',
      linkedBy: officerName,
    };

    this.linkedParcels.set(record.id, link);
    return link;
  }
}

export const parcelLinkingService = new ParcelLinkingService();
