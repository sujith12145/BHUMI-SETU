/**
 * BHUMI-SETU — Performance Gamification Engine & Leaderboards Service
 */

import {
  DistrictScoreRecord,
  OfficerScoreRecord,
  AchievementBadge,
  OfficerMotivationProfile,
} from './gamificationTypes';

export const SEEDED_ACHIEVEMENT_BADGES: AchievementBadge[] = [
  {
    badgeCode: 'BADGE_FASTEST_APPROVAL',
    badgeName: 'Fastest Approval',
    iconEmoji: '🏆',
    category: 'SPEED',
    description: 'Awarded for processing statutory Section 19 approvals in under 15 days SLA.',
    thresholdCriteria: 'Avg SLA Resolution < 15 days across > 25 cases',
    rareBadge: true,
    totalAwardedCount: 14,
  },
  {
    badgeCode: 'BADGE_ZERO_DISPUTES',
    badgeName: 'Zero Disputes',
    iconEmoji: '🎯',
    category: 'DISPUTE',
    description: 'Zero parcel boundary or ownership dispute objections raised during 60-day window.',
    thresholdCriteria: '0 objections filed on project sector',
    rareBadge: true,
    totalAwardedCount: 8,
  },
  {
    badgeCode: 'BADGE_BEST_QUALITY',
    badgeName: 'Best Data Quality',
    iconEmoji: '📊',
    category: 'QUALITY',
    description: '100% accurate AI OCR extraction and zero 15-field land record validation errors.',
    thresholdCriteria: 'Data Quality Index > 95%',
    rareBadge: false,
    totalAwardedCount: 42,
  },
  {
    badgeCode: 'BADGE_QUICK_COMPENSATION',
    badgeName: 'Quick Compensation',
    iconEmoji: '⚡',
    category: 'COMPENSATION',
    description: '100% DBT award disbursement to affected landowners within 7 days of Award declaration.',
    thresholdCriteria: 'Compensation Disbursement SLA < 7 days',
    rareBadge: false,
    totalAwardedCount: 31,
  },
  {
    badgeCode: 'BADGE_BEST_RR',
    badgeName: 'Best R&R Implementation',
    iconEmoji: '🤝',
    category: 'RR',
    description: '100% family resettlement housing allotment & Gram Sabha certification completed ahead of timeline.',
    thresholdCriteria: 'R&R Entitlement Compliance = 100%',
    rareBadge: false,
    totalAwardedCount: 19,
  },
  {
    badgeCode: 'BADGE_ZERO_LITIGATION',
    badgeName: 'Zero Litigation',
    iconEmoji: '🛡️',
    category: 'LEGAL',
    description: 'Zero court stays or writ petitions filed against project acquisition corridor.',
    thresholdCriteria: '0 High Court stay orders on corridor',
    rareBadge: true,
    totalAwardedCount: 6,
  },
  {
    badgeCode: 'BADGE_FIELD_CHAMPION',
    badgeName: 'Mobile Field Champion',
    iconEmoji: '📱',
    category: 'FIELD',
    description: 'Over 100 offline field parcel inspections verified with GPS & photos on PWA.',
    thresholdCriteria: '> 100 PWA offline survey submissions',
    rareBadge: false,
    totalAwardedCount: 56,
  },
];

export const SEEDED_DISTRICT_LEADERBOARD: DistrictScoreRecord[] = [
  {
    id: 'dist-01',
    districtCode: 'GNT',
    districtName: 'Guntur',
    stateName: 'Andhra Pradesh',
    overallScore: 92.4,
    speedScore: 88.0,
    qualityScore: 95.5,
    compensationScore: 90.0,
    rrScore: 89.5,
    citizenScore: 95.0,
    rankPosition: 1,
    previousRank: 2,
    trendDirection: 'UP',
    totalProjects: 14,
    totalParcelsAcquired: 1482,
    calculatedAt: '2026-09-12T10:00:00Z',
  },
  {
    id: 'dist-02',
    districtCode: 'KRS',
    districtName: 'Krishna',
    stateName: 'Andhra Pradesh',
    overallScore: 88.1,
    speedScore: 85.0,
    qualityScore: 90.0,
    compensationScore: 88.5,
    rrScore: 85.0,
    citizenScore: 90.0,
    rankPosition: 2,
    previousRank: 1,
    trendDirection: 'DOWN',
    totalProjects: 11,
    totalParcelsAcquired: 1190,
    calculatedAt: '2026-09-12T10:00:00Z',
  },
  {
    id: 'dist-03',
    districtCode: 'PNE',
    districtName: 'Pune',
    stateName: 'Maharashtra',
    overallScore: 85.6,
    speedScore: 82.5,
    qualityScore: 88.0,
    compensationScore: 85.0,
    rrScore: 82.0,
    citizenScore: 88.0,
    rankPosition: 3,
    previousRank: 3,
    trendDirection: 'STABLE',
    totalProjects: 18,
    totalParcelsAcquired: 2040,
    calculatedAt: '2026-09-12T10:00:00Z',
  },
  {
    id: 'dist-04',
    districtCode: 'THN',
    districtName: 'Thane',
    stateName: 'Maharashtra',
    overallScore: 83.2,
    speedScore: 80.0,
    qualityScore: 86.0,
    compensationScore: 82.0,
    rrScore: 81.0,
    citizenScore: 86.5,
    rankPosition: 4,
    previousRank: 5,
    trendDirection: 'UP',
    totalProjects: 16,
    totalParcelsAcquired: 1820,
    calculatedAt: '2026-09-12T10:00:00Z',
  },
  {
    id: 'dist-05',
    districtCode: 'VZG',
    districtName: 'Visakhapatnam',
    stateName: 'Andhra Pradesh',
    overallScore: 81.9,
    speedScore: 78.5,
    qualityScore: 84.0,
    compensationScore: 83.0,
    rrScore: 80.0,
    citizenScore: 85.0,
    rankPosition: 5,
    previousRank: 4,
    trendDirection: 'DOWN',
    totalProjects: 12,
    totalParcelsAcquired: 1350,
    calculatedAt: '2026-09-12T10:00:00Z',
  },
  {
    id: 'dist-06',
    districtCode: 'BLRU',
    districtName: 'Bengaluru Urban',
    stateName: 'Karnataka',
    overallScore: 79.5,
    speedScore: 76.0,
    qualityScore: 82.0,
    compensationScore: 80.0,
    rrScore: 78.0,
    citizenScore: 83.0,
    rankPosition: 6,
    previousRank: 6,
    trendDirection: 'STABLE',
    totalProjects: 22,
    totalParcelsAcquired: 2410,
    calculatedAt: '2026-09-12T10:00:00Z',
  },
];

export const SEEDED_OFFICER_LEADERBOARD: OfficerScoreRecord[] = [
  {
    id: 'off-01',
    officerId: 'USR-LAO-001',
    officerName: 'K. V. Subba Rao',
    designation: 'Special Land Acquisition Officer (SLAO)',
    districtName: 'Guntur',
    stateName: 'Andhra Pradesh',
    casesHandled: 142,
    avgResolutionDays: 12.4,
    slaCompliancePct: 98.2,
    dataQualityPct: 96.5,
    citizenRating: 4.9,
    overallScore: 96.8,
    districtRank: 1,
    stateRank: 1,
    nationalRank: 1,
    badges: ['BADGE_FASTEST_APPROVAL', 'BADGE_BEST_QUALITY', 'BADGE_QUICK_COMPENSATION'],
    calculatedAt: '2026-09-12T10:00:00Z',
  },
  {
    id: 'off-02',
    officerId: 'USR-LAO-002',
    officerName: 'Dr. Ramesh Naidu',
    designation: 'Additional District Magistrate & Collector',
    districtName: 'Guntur',
    stateName: 'Andhra Pradesh',
    casesHandled: 118,
    avgResolutionDays: 14.1,
    slaCompliancePct: 95.8,
    dataQualityPct: 94.0,
    citizenRating: 4.8,
    overallScore: 94.2,
    districtRank: 2,
    stateRank: 2,
    nationalRank: 2,
    badges: ['BADGE_ZERO_DISPUTES', 'BADGE_ZERO_LITIGATION'],
    calculatedAt: '2026-09-12T10:00:00Z',
  },
  {
    id: 'off-03',
    officerId: 'USR-LAO-003',
    officerName: 'Anil Kumar Deshmukh',
    designation: 'Deputy Collector (Acquisition)',
    districtName: 'Pune',
    stateName: 'Maharashtra',
    casesHandled: 135,
    avgResolutionDays: 15.2,
    slaCompliancePct: 93.5,
    dataQualityPct: 92.8,
    citizenRating: 4.7,
    overallScore: 92.1,
    districtRank: 1,
    stateRank: 1,
    nationalRank: 3,
    badges: ['BADGE_BEST_RR', 'BADGE_FIELD_CHAMPION'],
    calculatedAt: '2026-09-12T10:00:00Z',
  },
  {
    id: 'off-04',
    officerId: 'USR-LAO-004',
    officerName: 'P. Sunitha Reddy',
    designation: 'Competent Authority for Land Acquisition (CALA)',
    districtName: 'Krishna',
    stateName: 'Andhra Pradesh',
    casesHandled: 98,
    avgResolutionDays: 16.0,
    slaCompliancePct: 92.0,
    dataQualityPct: 91.5,
    citizenRating: 4.6,
    overallScore: 90.5,
    districtRank: 1,
    stateRank: 3,
    nationalRank: 4,
    badges: ['BADGE_QUICK_COMPENSATION'],
    calculatedAt: '2026-09-12T10:00:00Z',
  },
  {
    id: 'off-05',
    officerId: 'USR-LAO-005',
    officerName: 'Sanjay Patil',
    designation: 'Special Revenue Officer',
    districtName: 'Thane',
    stateName: 'Maharashtra',
    casesHandled: 110,
    avgResolutionDays: 17.5,
    slaCompliancePct: 89.5,
    dataQualityPct: 88.0,
    citizenRating: 4.5,
    overallScore: 88.2,
    districtRank: 1,
    stateRank: 2,
    nationalRank: 5,
    badges: ['BADGE_FIELD_CHAMPION'],
    calculatedAt: '2026-09-12T10:00:00Z',
  },
];

class GamificationService {
  /**
   * Calculate Weighted District Score (0-100)
   * Formula: Speed (30%) + Quality (20%) + Compensation (20%) + R&R (20%) + Citizen (10%)
   */
  public calculateWeightedDistrictScore(
    speed: number,
    quality: number,
    compensation: number,
    rr: number,
    citizen: number
  ): number {
    const score = speed * 0.3 + quality * 0.2 + compensation * 0.2 + rr * 0.2 + citizen * 0.1;
    return Math.round(score * 10) / 10;
  }

  /**
   * Get District Leaderboard (with optional state filter)
   */
  public getDistrictLeaderboard(stateFilter?: string): DistrictScoreRecord[] {
    let list = [...SEEDED_DISTRICT_LEADERBOARD];
    if (stateFilter && stateFilter !== 'ALL') {
      list = list.filter((d) => d.stateName.toLowerCase() === stateFilter.toLowerCase());
    }
    // Sort descending by overallScore
    return list.sort((a, b) => b.overallScore - a.overallScore);
  }

  /**
   * Get Officer Leaderboard filterable by scope ('DISTRICT' | 'STATE' | 'NATIONAL')
   */
  public getOfficerLeaderboard(
    scope: 'DISTRICT' | 'STATE' | 'NATIONAL' = 'NATIONAL',
    filterValue?: string
  ): OfficerScoreRecord[] {
    let list = [...SEEDED_OFFICER_LEADERBOARD];

    if (scope === 'DISTRICT' && filterValue) {
      list = list.filter((o) => o.districtName.toLowerCase() === filterValue.toLowerCase());
    } else if (scope === 'STATE' && filterValue) {
      list = list.filter((o) => o.stateName.toLowerCase() === filterValue.toLowerCase());
    }

    return list.sort((a, b) => b.overallScore - a.overallScore);
  }

  /**
   * Get all Achievement Badges metadata
   */
  public getAchievementBadges(): AchievementBadge[] {
    return SEEDED_ACHIEVEMENT_BADGES;
  }

  /**
   * Get Motivation Profile for Logged-In Officer
   */
  public getOfficerMotivationProfile(officerId: string = 'USR-LAO-002'): OfficerMotivationProfile {
    const officer =
      SEEDED_OFFICER_LEADERBOARD.find((o) => o.officerId === officerId) || SEEDED_OFFICER_LEADERBOARD[1];

    const nextOfficer = SEEDED_OFFICER_LEADERBOARD[0]; // #1 officer
    const gap = Math.round((nextOfficer.overallScore - officer.overallScore) * 10) / 10;

    return {
      officer,
      pointsGapToNextRank: gap > 0 ? gap : 0,
      nextRankTargetOfficer: nextOfficer.officerName,
      recentAchievements: [
        {
          id: 'ach-01',
          badgeCode: 'BADGE_ZERO_DISPUTES',
          badgeName: 'Zero Disputes',
          iconEmoji: '🎯',
          awardedAt: '2026-08-28T14:30:00Z',
          reason: 'Cleared Sector 4 of NH-48 Corridor with 0 dispute objections raised during 60-day notice period.',
        },
        {
          id: 'ach-02',
          badgeCode: 'BADGE_ZERO_LITIGATION',
          badgeName: 'Zero Litigation',
          iconEmoji: '🛡️',
          awardedAt: '2026-07-15T09:15:00Z',
          reason: 'Maintained zero High Court stay order injunctions across Guntur Sector acquisition.',
        },
      ],
      seniorCommendations: [
        {
          id: 'com-01',
          authorName: 'Shri Vikram Malhotra, IAS',
          authorRole: 'Joint Secretary (Land Acquisition), Ministry of Road Transport & Highways',
          date: '2026-09-02',
          message:
            'Commendable execution speed in Guntur district. Expediting Section 19 declaration while maintaining high citizen satisfaction sets a national benchmark.',
          projectName: 'NH-48 Corridor Expansion',
        },
        {
          id: 'com-02',
          authorName: 'District Collector Guntur',
          authorRole: 'Chairman, District Land Acquisition Authority',
          date: '2026-08-20',
          message:
            'Outstanding achievement in achieving 95.8% SLA compliance for compensation disbursement.',
          projectName: 'Guntur Ring Road Acquisition',
        },
      ],
    };
  }
}

export const gamificationService = new GamificationService();
