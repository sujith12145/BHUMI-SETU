import { Project, RiskPrediction } from '../types';
import { PROJECTS_DATA } from '../data/mockData';

export const projectRepository = {
  getProjects: async (): Promise<Project[]> => {
    return PROJECTS_DATA;
  },

  getProjectById: async (id: string): Promise<Project | undefined> => {
    return PROJECTS_DATA.find((p) => p.id === id);
  },

  getRiskPrediction: async (projectId: string): Promise<RiskPrediction | undefined> => {
    const project = PROJECTS_DATA.find((p) => p.id === projectId);
    return project?.riskPrediction;
  },
};
