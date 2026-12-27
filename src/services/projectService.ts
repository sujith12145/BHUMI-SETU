import { Project } from '../types';
import { PROJECTS_DATA } from '../data/mockData';
import { calculateExplainableRisk } from '../domain/explainableRiskEngine';

class ProjectService {
  private projects: Project[] = [...PROJECTS_DATA];

  public getAllProjects(): Project[] {
    return this.projects;
  }

  public getProjectById(id: string): Project | undefined {
    return this.projects.find((p) => p.id === id);
  }

  public getProjectsByState(state: string): Project[] {
    return this.projects.filter((p) => p.state.toLowerCase() === state.toLowerCase());
  }

  public getHighRiskProjects(): Project[] {
    return this.projects.filter((p) => p.riskPrediction.riskBand === 'HIGH' || p.riskPrediction.riskBand === 'CRITICAL');
  }

  public simulateRecovery(projectId: string, extraOfficers: number, compTargetCases: number): {
    simulatedDelayDays: number;
    daysSaved: number;
  } {
    const proj = this.getProjectById(projectId);
    const baseDelay = proj ? proj.riskPrediction.predictedDelayDays : 71;

    const officerSavings = (extraOfficers - 2) * 6;
    const compSavings = Math.floor((183 - compTargetCases) / 10);
    const totalDaysSaved = Math.max(0, officerSavings + compSavings);
    const simulatedDelayDays = Math.max(10, baseDelay - totalDaysSaved);

    return {
      simulatedDelayDays,
      daysSaved: totalDaysSaved,
    };
  }
}

export const projectService = new ProjectService();
