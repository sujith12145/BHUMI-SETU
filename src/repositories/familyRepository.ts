import { AffectedFamily } from '../types';
import { FAMILIES_DATA } from '../data/mockData';

export const familyRepository = {
  getAffectedFamilies: async (): Promise<AffectedFamily[]> => {
    return FAMILIES_DATA;
  },

  getFamiliesByProject: async (projectId: string): Promise<AffectedFamily[]> => {
    return FAMILIES_DATA.filter((f) => f.projectId === projectId);
  },
};
