import { LandParcel } from '../types';
import { PARCELS_DATA } from '../data/mockData';

export const parcelRepository = {
  getParcels: async (): Promise<LandParcel[]> => {
    return PARCELS_DATA;
  },

  getParcelById: async (id: string): Promise<LandParcel | undefined> => {
    return PARCELS_DATA.find((p) => p.id === id);
  },

  getParcelsByProject: async (projectId: string): Promise<LandParcel[]> => {
    return PARCELS_DATA.filter((p) => p.projectId === projectId);
  },
};
