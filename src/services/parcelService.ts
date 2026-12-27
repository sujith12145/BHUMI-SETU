import { LandParcel } from '../types';
import { PARCELS_DATA } from '../data/mockData';

class ParcelService {
  private parcels: LandParcel[] = [...PARCELS_DATA];

  public getAllParcels(): LandParcel[] {
    return this.parcels;
  }

  public getParcelById(id: string): LandParcel | undefined {
    return this.parcels.find((p) => p.id === id);
  }

  public getParcelsByProject(projectId: string): LandParcel[] {
    return this.parcels.filter((p) => p.projectId === projectId);
  }

  public searchParcels(query: string): LandParcel[] {
    const q = query.toLowerCase();
    return this.parcels.filter(
      (p) =>
        p.surveyNo.toLowerCase().includes(q) ||
        p.ulpin.toLowerCase().includes(q) ||
        p.village.toLowerCase().includes(q) ||
        p.owners.some((o) => o.name.toLowerCase().includes(q))
    );
  }

  public getDisputedParcels(): LandParcel[] {
    return this.parcels.filter((p) => p.riskLevel === 'HIGH' || p.disputeReason);
  }
}

export const parcelService = new ParcelService();
