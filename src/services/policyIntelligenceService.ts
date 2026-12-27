import {
  PolicyResearchItem,
  PolicySimulationInput,
  PolicySimulationResult,
  Project,
} from '../types';

export interface AISearchResult {
  query: string;
  matchedPapers: PolicyResearchItem[];
  matchedProjects: Project[];
  summaryInsight: string;
  keyStatistics: Array<{ label: string; value: string; trend?: string }>;
}

export class PolicyIntelligenceService {
  /**
   * AI Intelligent Search: Matches user natural language query over research repository & project metadata
   */
  performAISearch(
    query: string,
    allPapers: PolicyResearchItem[],
    allProjects: Project[]
  ): AISearchResult {
    const qLower = query.toLowerCase();

    const matchedPapers = allPapers.filter(
      (p) =>
        p.title.toLowerCase().includes(qLower) ||
        p.abstractSnippet.toLowerCase().includes(qLower) ||
        p.tags.some((t) => t.toLowerCase().includes(qLower)) ||
        (p.state && p.state.toLowerCase().includes(qLower)) ||
        p.topic.toLowerCase().includes(qLower)
    );

    const matchedProjects = allProjects.filter(
      (proj) =>
        proj.name.toLowerCase().includes(qLower) ||
        proj.state.toLowerCase().includes(qLower) ||
        proj.district.toLowerCase().includes(qLower) ||
        proj.sector.toLowerCase().includes(qLower)
    );

    let summaryInsight = `Found ${matchedPapers.length} policy research studies and ${matchedProjects.length} matching acquisition projects.`;

    if (qLower.includes('andhra') || qLower.includes('guntur')) {
      summaryInsight =
        'Analysis indicates 34% of acquisition delays in Guntur Sector stem from Land Tribunal partition disputes. Solatium DBT automation in Tadikonda Mandal reduced disbursement SLA by 14 days.';
    } else if (qLower.includes('compensation') || qLower.includes('dbt')) {
      summaryInsight =
        'National studies demonstrate that direct-to-bank (PFMS DBT) compensation disbursement cuts median payment lag from 42 days to 8 days, reducing interest liability by ₹18.4 Cr per state.';
    }

    return {
      query,
      matchedPapers: matchedPapers.length > 0 ? matchedPapers : allPapers.slice(0, 3),
      matchedProjects: matchedProjects.length > 0 ? matchedProjects : allProjects.slice(0, 2),
      summaryInsight,
      keyStatistics: [
        { label: 'Avg Compensation Lag', value: '14.2 Days', trend: '-22% vs 2024' },
        { label: 'Title Dispute Resolution', value: '41.5 Days', trend: 'Tribunal Bench' },
        { label: 'R&R Entitlement Settlement', value: '78.4%', trend: 'State Benchmark' },
      ],
    };
  }

  /**
   * Recommendation Engine: Cross-references project blockers with academic policy evidence
   */
  getRelatedPolicyEvidence(
    projectId: string,
    allPapers: PolicyResearchItem[]
  ): {
    headline: string;
    relevantPapers: PolicyResearchItem[];
    recommendationSummary: string;
  } {
    // Return papers linked to this project or general high-impact compensation/dispute papers
    const relevant = allPapers.filter(
      (p) => p.relatedProjectIds.includes(projectId) || p.topic === 'COMPENSATION_DELAYS' || p.topic === 'TITLE_DISPUTES'
    );

    return {
      headline: `${relevant.length} policy research studies relevant to project compensation & legal dispute bottlenecks`,
      relevantPapers: relevant.slice(0, 3),
      recommendationSummary:
        'Evidence from DoLR Policy Paper (2025) suggests setting up a Special Revenue Bench to expedite partition disputes, saving an estimated 21–29 days in Section 20F Award Declaration.',
    };
  }

  /**
   * Policy What-If Simulator: Estimates policy change impact on delays, backlog, and interest costs
   */
  runPolicySimulation(input: PolicySimulationInput): PolicySimulationResult {
    const baseProcessingDays = 42;
    const baseProjectDelayDays = 47;

    const compEffect = (input.compProcessingTimeReductionPct / 100) * 14;
    const docEffect = (input.automatedDocVerificationPct / 100) * 8;
    const disputeEffect = (input.disputeResolutionCapacityIncreasePct / 100) * 15;
    const rrEffect = (input.rrApprovalSpeedIncreasePct / 100) * 6;

    const totalDaysSaved = Math.round(compEffect + docEffect + disputeEffect + rrEffect);
    const simulatedProcessingDays = Math.max(12, baseProcessingDays - totalDaysSaved);
    const simulatedDelayDays = Math.max(8, baseProjectDelayDays - totalDaysSaved);

    const backlogCleared = Math.round((totalDaysSaved / 47) * 18);
    const familiesBenefited = Math.round((totalDaysSaved / 47) * 140);
    const interestSavingsCr = Number(((totalDaysSaved * 0.38)).toFixed(1));

    return {
      baseProcessingDays,
      simulatedProcessingDays,
      daysSaved: totalDaysSaved,
      baseProjectDelayDays,
      simulatedProjectDelayDays: simulatedDelayDays,
      delayDaysReduced: totalDaysSaved,
      backlogParcelsCleared: backlogCleared,
      affectedFamiliesBenefited: familiesBenefited,
      interestSavingsCr,
      disclaimer: 'SIMULATION / ESTIMATE — Decision Support Model (Non-Guaranteed Policy Forecast)',
    };
  }

  /**
   * Policy Dashboard Comparative Indicators
   */
  getPolicyIndicators(scopeState: string = 'National') {
    return {
      scopeState,
      acquisitionDelayRatePct: scopeState === 'Andhra Pradesh' ? 24.5 : 18.2,
      compProcessingDays: scopeState === 'Andhra Pradesh' ? 16.4 : 14.8,
      disputeRatePct: scopeState === 'Andhra Pradesh' ? 12.8 : 8.4,
      rrCompletionPct: scopeState === 'Andhra Pradesh' ? 78.4 : 81.5,
      projectCompletionIndex: scopeState === 'Andhra Pradesh' ? 82.1 : 86.4,
    };
  }
}

export const policyIntelligenceService = new PolicyIntelligenceService();
