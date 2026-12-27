/**
 * BHUMI-SETU — Performance Gamification & Leaderboards Data Types & DDL Schemas
 */

export const GAMIFICATION_SQL_DDL = `
-- BHUMI-SETU Gamification Engine DDL Schema

CREATE TABLE IF NOT EXISTS district_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  district_code VARCHAR(10) NOT NULL,
  district_name VARCHAR(100) NOT NULL,
  state_name VARCHAR(100) NOT NULL,
  score DECIMAL(5,2) NOT NULL,
  speed_score DECIMAL(5,2) NOT NULL,
  quality_score DECIMAL(5,2) NOT NULL,
  compensation_score DECIMAL(5,2) NOT NULL,
  rr_score DECIMAL(5,2) NOT NULL,
  citizen_score DECIMAL(5,2) NOT NULL,
  rank_position INTEGER NOT NULL,
  trend_direction VARCHAR(10) DEFAULT 'STABLE',
  calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS officer_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  officer_id VARCHAR(50) NOT NULL,
  officer_name VARCHAR(100) NOT NULL,
  designation VARCHAR(100) NOT NULL,
  district_name VARCHAR(100) NOT NULL,
  state_name VARCHAR(100) NOT NULL,
  cases_handled INTEGER NOT NULL,
  avg_resolution_days DECIMAL(5,1) NOT NULL,
  sla_compliance DECIMAL(5,2) NOT NULL,
  data_quality DECIMAL(5,2) NOT NULL,
  citizen_rating DECIMAL(3,2) NOT NULL,
  overall_score DECIMAL(5,2) NOT NULL,
  district_rank INTEGER NOT NULL,
  state_rank INTEGER NOT NULL,
  national_rank INTEGER NOT NULL,
  calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  officer_id VARCHAR(50),
  district_code VARCHAR(10),
  badge_code VARCHAR(50) NOT NULL,
  badge_name VARCHAR(100) NOT NULL,
  icon_emoji VARCHAR(10) NOT NULL,
  category VARCHAR(50) NOT NULL,
  awarded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  criteria JSONB NOT NULL
);
`;

export interface DistrictScoreRecord {
  id: string;
  districtCode: string;
  districtName: string;
  stateName: string;
  overallScore: number; // weighted total (0-100)
  speedScore: number; // 30% weight
  qualityScore: number; // 20% weight
  compensationScore: number; // 20% weight
  rrScore: number; // 20% weight
  citizenScore: number; // 10% weight
  rankPosition: number;
  previousRank: number;
  trendDirection: 'UP' | 'DOWN' | 'STABLE';
  totalProjects: number;
  totalParcelsAcquired: number;
  calculatedAt: string;
}

export interface OfficerScoreRecord {
  id: string;
  officerId: string;
  officerName: string;
  designation: string;
  avatarUrl?: string;
  districtName: string;
  stateName: string;
  casesHandled: number;
  avgResolutionDays: number;
  slaCompliancePct: number;
  dataQualityPct: number;
  citizenRating: number; // 0.0 - 5.0
  overallScore: number;
  districtRank: number;
  stateRank: number;
  nationalRank: number;
  badges: string[]; // badge codes
  calculatedAt: string;
}

export type BadgeCategory = 'SPEED' | 'DISPUTE' | 'QUALITY' | 'COMPENSATION' | 'RR' | 'LEGAL' | 'FIELD';

export interface AchievementBadge {
  badgeCode: string;
  badgeName: string;
  iconEmoji: string;
  category: BadgeCategory;
  description: string;
  thresholdCriteria: string;
  rareBadge: boolean;
  totalAwardedCount: number;
}

export interface OfficerMotivationProfile {
  officer: OfficerScoreRecord;
  pointsGapToNextRank: number;
  nextRankTargetOfficer: string;
  recentAchievements: {
    id: string;
    badgeCode: string;
    badgeName: string;
    iconEmoji: string;
    awardedAt: string;
    reason: string;
  }[];
  seniorCommendations: {
    id: string;
    authorName: string;
    authorRole: string;
    date: string;
    message: string;
    projectName: string;
  }[];
}
