/**
 * BHUMI-SETU — Performance Gamification & Leaderboards Studio
 * Screen: /leaderboard
 */

import React, { useState } from 'react';
import type { ScreenTab } from '../Sidebar';
import {
  Trophy,
  Award,
  Medal,
  TrendingUp,
  TrendingDown,
  Minus,
  Star,
  Users,
  Building2,
  Zap,
  CheckCircle2,
  ShieldCheck,
  BarChart3,
  Filter,
  Search,
  Sparkles,
  ChevronRight,
  Database,
  FileCode,
  X,
  Target,
  Smartphone,
  Heart,
  Clock,
  ThumbsUp,
} from 'lucide-react';
import { gamificationService } from '../../services/gamification/gamificationService';
import {
  DistrictScoreRecord,
  OfficerScoreRecord,
  AchievementBadge,
  GAMIFICATION_SQL_DDL,
} from '../../services/gamification/gamificationTypes';
import { UserSession } from '../../auth/types';

interface GamificationCenterProps {
  user?: UserSession | null;
  onNavigateTab?: (tab: ScreenTab) => void;
}

export type LeaderboardTab = 'DISTRICTS' | 'OFFICERS' | 'BADGES' | 'MOTIVATION';

export const GamificationCenter: React.FC<GamificationCenterProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<LeaderboardTab>('DISTRICTS');
  const [stateFilter, setStateFilter] = useState<string>('ALL');
  const [officerScope, setOfficerScope] = useState<'DISTRICT' | 'STATE' | 'NATIONAL'>('NATIONAL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showSqlModal, setShowSqlModal] = useState<boolean>(false);

  const districtList = gamificationService.getDistrictLeaderboard(stateFilter);
  const officerList = gamificationService.getOfficerLeaderboard(officerScope);
  const badgesList = gamificationService.getAchievementBadges();
  const motivationProfile = gamificationService.getOfficerMotivationProfile(user?.id || 'USR-LAO-002');

  const filteredDistricts = districtList.filter(
    (d) =>
      d.districtName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.stateName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredOfficers = officerList.filter(
    (o) =>
      o.officerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.districtName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.designation.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500 font-mono font-bold text-xs shadow-md">
          🥇 1
        </span>
      );
    }
    if (rank === 2) {
      return (
        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-400/20 text-slate-300 border border-slate-400 font-mono font-bold text-xs">
          🥈 2
        </span>
      );
    }
    if (rank === 3) {
      return (
        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-amber-700/20 text-amber-500 border border-amber-700 font-mono font-bold text-xs">
          🥉 3
        </span>
      );
    }
    return (
      <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-800 text-slate-400 font-mono font-bold text-xs">
        #{rank}
      </span>
    );
  };

  const getTrendIcon = (dir: 'UP' | 'DOWN' | 'STABLE') => {
    if (dir === 'UP') return <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />;
    if (dir === 'DOWN') return <TrendingDown className="w-3.5 h-3.5 text-red-400" />;
    return <Minus className="w-3.5 h-3.5 text-slate-500" />;
  };

  return (
    <div className="space-y-6 pb-12 font-sans text-slate-100">
      {/* Top Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-amber-500/20 border border-amber-500/40 rounded-xl text-amber-400 shadow-inner">
              <Trophy className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black tracking-tight text-white uppercase">
                  BHUMI-SETU GAMIFICATION & LEADERBOARDS
                </h1>
                <span className="bg-amber-950/80 text-amber-300 text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-amber-700">
                  NATIONAL INDEX
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                District Performance Index &bull; Officer SLA Recognition &bull; 7 Statutory Achievement Badges &bull; RFCTLARR Motivation Metrics
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => setShowSqlModal(true)}
              className="flex items-center space-x-2 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg border border-slate-700 transition-all shadow-sm"
            >
              <Database className="w-3.5 h-3.5 text-amber-400" />
              <span>SQL DDL Schema</span>
            </button>
          </div>
        </div>

        {/* 4 Overview KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-800/80">
          <div className="bg-slate-950/60 border border-slate-800/80 p-3.5 rounded-xl flex items-center space-x-3">
            <Trophy className="w-5 h-5 text-amber-400" />
            <div>
              <div className="text-[11px] text-slate-400 font-medium">#1 Ranked District</div>
              <div className="text-sm font-black text-amber-300 font-mono">Guntur (92.4 pts)</div>
            </div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800/80 p-3.5 rounded-xl flex items-center space-x-3">
            <Medal className="w-5 h-5 text-indigo-400" />
            <div>
              <div className="text-[11px] text-slate-400 font-medium">National #1 Officer</div>
              <div className="text-sm font-black text-indigo-300 font-mono">K. V. Subba Rao (SLAO)</div>
            </div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800/80 p-3.5 rounded-xl flex items-center space-x-3">
            <Award className="w-5 h-5 text-emerald-400" />
            <div>
              <div className="text-[11px] text-slate-400 font-medium">Statutory Badges</div>
              <div className="text-sm font-black text-emerald-400 font-mono">178 Awarded</div>
            </div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800/80 p-3.5 rounded-xl flex items-center space-x-3">
            <Sparkles className="w-5 h-5 text-blue-400" />
            <div>
              <div className="text-[11px] text-slate-400 font-medium">Current Officer Rank</div>
              <div className="text-sm font-black text-blue-300 font-mono">State Rank #2 (Guntur)</div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs Bar */}
      <div className="flex border-b border-slate-800 space-x-2 bg-slate-900/60 p-1.5 rounded-xl">
        <button
          onClick={() => setActiveTab('DISTRICTS')}
          className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
            activeTab === 'DISTRICTS'
              ? 'bg-amber-500 text-slate-950 shadow-md font-black'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>District Leaderboard</span>
        </button>

        <button
          onClick={() => setActiveTab('OFFICERS')}
          className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
            activeTab === 'OFFICERS'
              ? 'bg-amber-500 text-slate-950 shadow-md font-black'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Officer Performance</span>
        </button>

        <button
          onClick={() => setActiveTab('BADGES')}
          className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
            activeTab === 'BADGES'
              ? 'bg-amber-500 text-slate-950 shadow-md font-black'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Achievement Badges (7)</span>
        </button>

        <button
          onClick={() => setActiveTab('MOTIVATION')}
          className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
            activeTab === 'MOTIVATION'
              ? 'bg-amber-500 text-slate-950 shadow-md font-black'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>My Motivation Profile</span>
        </button>
      </div>

      {/* TAB 1: DISTRICT LEADERBOARD */}
      {activeTab === 'DISTRICTS' && (
        <div className="space-y-4">
          {/* Criteria Weighting Explanation Banner */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-amber-400" />
                <span>Statutory Weighted Scoring Criteria Breakdown</span>
              </div>
              <div className="flex items-center space-x-2">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <select
                  value={stateFilter}
                  onChange={(e) => setStateFilter(e.target.value)}
                  className="bg-slate-950 text-xs border border-slate-800 rounded-lg px-2.5 py-1 text-slate-200 focus:outline-none"
                >
                  <option value="ALL">All States</option>
                  <option value="Andhra Pradesh">Andhra Pradesh</option>
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Karnataka">Karnataka</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs">
              <div className="bg-slate-950 p-2 rounded-xl border border-amber-900/40">
                <div className="text-amber-400 font-black text-sm">30%</div>
                <div className="text-[10px] text-slate-400">Acquisition Speed</div>
              </div>
              <div className="bg-slate-950 p-2 rounded-xl border border-indigo-900/40">
                <div className="text-indigo-400 font-black text-sm">20%</div>
                <div className="text-[10px] text-slate-400">Data Quality</div>
              </div>
              <div className="bg-slate-950 p-2 rounded-xl border border-emerald-900/40">
                <div className="text-emerald-400 font-black text-sm">20%</div>
                <div className="text-[10px] text-slate-400">Compensation Timeliness</div>
              </div>
              <div className="bg-slate-950 p-2 rounded-xl border border-blue-900/40">
                <div className="text-blue-400 font-black text-sm">20%</div>
                <div className="text-[10px] text-slate-400">R&R Completion</div>
              </div>
              <div className="bg-slate-950 p-2 rounded-xl border border-purple-900/40">
                <div className="text-purple-400 font-black text-sm">10%</div>
                <div className="text-[10px] text-slate-400">Citizen Satisfaction</div>
              </div>
            </div>
          </div>

          {/* District Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-3.5">Rank</th>
                  <th className="py-3 px-3.5">District / State</th>
                  <th className="py-3 px-3.5 text-center">Overall Score</th>
                  <th className="py-3 px-3.5 text-center">Speed (30%)</th>
                  <th className="py-3 px-3.5 text-center">Quality (20%)</th>
                  <th className="py-3 px-3.5 text-center">Comp (20%)</th>
                  <th className="py-3 px-3.5 text-center">R&R (20%)</th>
                  <th className="py-3 px-3.5 text-center">Citizen (10%)</th>
                  <th className="py-3 px-3.5 text-right">Trend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 bg-slate-900/60 font-sans">
                {filteredDistricts.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="py-3 px-3.5 whitespace-nowrap">{getRankBadge(item.rankPosition)}</td>

                    <td className="py-3 px-3.5 whitespace-nowrap">
                      <div className="font-bold text-white text-xs">{item.districtName}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{item.stateName} &bull; {item.totalParcelsAcquired} Parcels</div>
                    </td>

                    <td className="py-3 px-3.5 whitespace-nowrap text-center">
                      <div className="inline-block bg-amber-950/80 text-amber-300 font-mono font-black text-sm px-2.5 py-1 rounded-lg border border-amber-800">
                        {item.overallScore}
                      </div>
                    </td>

                    <td className="py-3 px-3.5 whitespace-nowrap text-center font-mono text-slate-300">
                      {item.speedScore}
                    </td>

                    <td className="py-3 px-3.5 whitespace-nowrap text-center font-mono text-indigo-300">
                      {item.qualityScore}
                    </td>

                    <td className="py-3 px-3.5 whitespace-nowrap text-center font-mono text-emerald-300">
                      {item.compensationScore}
                    </td>

                    <td className="py-3 px-3.5 whitespace-nowrap text-center font-mono text-blue-300">
                      {item.rrScore}
                    </td>

                    <td className="py-3 px-3.5 whitespace-nowrap text-center font-mono text-purple-300">
                      {item.citizenScore}
                    </td>

                    <td className="py-3 px-3.5 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end space-x-1 font-mono text-[11px]">
                        {getTrendIcon(item.trendDirection)}
                        <span className="text-slate-400">{item.trendDirection}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: OFFICER PERFORMANCE MATRIX */}
      {activeTab === 'OFFICERS' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-400" />
              <span>Officer Performance Ranking Matrix</span>
            </div>

            <div className="flex items-center space-x-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
              <button
                onClick={() => setOfficerScope('DISTRICT')}
                className={`px-3 py-1 rounded font-bold transition-all ${
                  officerScope === 'DISTRICT' ? 'bg-amber-500 text-slate-950 font-black' : 'text-slate-400 hover:text-white'
                }`}
              >
                District Scope
              </button>
              <button
                onClick={() => setOfficerScope('STATE')}
                className={`px-3 py-1 rounded font-bold transition-all ${
                  officerScope === 'STATE' ? 'bg-amber-500 text-slate-950 font-black' : 'text-slate-400 hover:text-white'
                }`}
              >
                State Scope
              </button>
              <button
                onClick={() => setOfficerScope('NATIONAL')}
                className={`px-3 py-1 rounded font-bold transition-all ${
                  officerScope === 'NATIONAL' ? 'bg-amber-500 text-slate-950 font-black' : 'text-slate-400 hover:text-white'
                }`}
              >
                National Scope
              </button>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-3.5">Rank</th>
                  <th className="py-3 px-3.5">Officer Name / Designation</th>
                  <th className="py-3 px-3.5">District / State</th>
                  <th className="py-3 px-3.5 text-center">Cases Handled</th>
                  <th className="py-3 px-3.5 text-center">Avg Resolution</th>
                  <th className="py-3 px-3.5 text-center">SLA Compliance</th>
                  <th className="py-3 px-3.5 text-center">Citizen Rating</th>
                  <th className="py-3 px-3.5 text-center">Overall Score</th>
                  <th className="py-3 px-3.5 text-right">Badges Unlocked</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 bg-slate-900/60 font-sans">
                {filteredOfficers.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="py-3 px-3.5 whitespace-nowrap">{getRankBadge(item.nationalRank)}</td>

                    <td className="py-3 px-3.5 whitespace-nowrap">
                      <div className="font-bold text-white text-xs">{item.officerName}</div>
                      <div className="text-[10px] text-slate-400">{item.designation}</div>
                    </td>

                    <td className="py-3 px-3.5 whitespace-nowrap">
                      <div className="font-semibold text-slate-300 text-xs">{item.districtName}</div>
                      <div className="text-[10px] text-slate-500">{item.stateName}</div>
                    </td>

                    <td className="py-3 px-3.5 whitespace-nowrap text-center font-mono font-bold text-slate-200">
                      {item.casesHandled}
                    </td>

                    <td className="py-3 px-3.5 whitespace-nowrap text-center font-mono text-amber-300">
                      {item.avgResolutionDays} days
                    </td>

                    <td className="py-3 px-3.5 whitespace-nowrap text-center">
                      <span className="font-mono font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                        {item.slaCompliancePct}%
                      </span>
                    </td>

                    <td className="py-3 px-3.5 whitespace-nowrap text-center">
                      <div className="flex items-center justify-center space-x-1 text-amber-400 font-mono font-bold">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        <span>{item.citizenRating}</span>
                      </div>
                    </td>

                    <td className="py-3 px-3.5 whitespace-nowrap text-center">
                      <div className="font-mono font-black text-indigo-300 text-sm">
                        {item.overallScore}
                      </div>
                    </td>

                    <td className="py-3 px-3.5 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end space-x-1">
                        {item.badges.map((b) => {
                          const meta = badgesList.find((x) => x.badgeCode === b);
                          return (
                            <span
                              key={b}
                              title={meta?.badgeName}
                              className="text-base p-1 bg-slate-950 rounded-lg border border-slate-800"
                            >
                              {meta?.iconEmoji || '🏆'}
                            </span>
                          );
                        })}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: ACHIEVEMENT BADGES SHOWCASE */}
      {activeTab === 'BADGES' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {badgesList.map((badge) => (
            <div
              key={badge.badgeCode}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3 relative overflow-hidden hover:border-amber-500/50 transition-all"
            >
              {badge.rareBadge && (
                <span className="absolute top-3 right-3 bg-amber-500/20 text-amber-300 text-[9px] font-mono font-bold px-2 py-0.5 rounded border border-amber-500">
                  RARE BADGE
                </span>
              )}

              <div className="flex items-center space-x-3">
                <div className="text-4xl p-3 bg-slate-950 border border-slate-800 rounded-2xl shadow-inner">
                  {badge.iconEmoji}
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">{badge.badgeName}</h3>
                  <p className="text-[10px] text-amber-400 font-mono uppercase font-bold">{badge.category} CATEGORY</p>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">{badge.description}</p>

              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 space-y-1 text-[11px]">
                <div className="text-slate-400 font-medium">Award Threshold Criteria:</div>
                <div className="font-mono text-indigo-300 font-bold text-[10px]">{badge.thresholdCriteria}</div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800">
                <span>Officers Awarded:</span>
                <span className="font-mono font-bold text-white">{badge.totalAwardedCount} Officers</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: MY MOTIVATION & RECOGNITION PROFILE */}
      {activeTab === 'MOTIVATION' && (
        <div className="space-y-6">
          {/* Officer Score & Gap Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div className="flex items-center space-x-4">
                <div className="w-14 h-14 rounded-2xl bg-indigo-600 flex items-center justify-center text-white text-xl font-bold shadow-lg">
                  {motivationProfile.officer.officerName.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-black text-white">{motivationProfile.officer.officerName}</h2>
                    <span className="bg-emerald-950 text-emerald-300 text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-emerald-800">
                      SLA COMPLIANT 95.8%
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{motivationProfile.officer.designation} &bull; {motivationProfile.officer.districtName}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3 bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs">
                <div>
                  <div className="text-[10px] text-slate-400 font-medium">State Rank</div>
                  <div className="text-lg font-black text-amber-400 font-mono">#{motivationProfile.officer.stateRank}</div>
                </div>
                <div className="w-px h-8 bg-slate-800"></div>
                <div>
                  <div className="text-[10px] text-slate-400 font-medium">National Rank</div>
                  <div className="text-lg font-black text-indigo-300 font-mono">#{motivationProfile.officer.nationalRank}</div>
                </div>
              </div>
            </div>

            {/* Target & Rank Gap Widget */}
            <div className="bg-slate-950 border border-indigo-900/60 p-4 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center space-x-3">
                <Target className="w-6 h-6 text-amber-400 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-white">Next Target: Rank #1 National Position</div>
                  <div className="text-[11px] text-slate-400">Target Officer: {motivationProfile.nextRankTargetOfficer}</div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-[10px] text-slate-400 uppercase font-mono">Points Gap to #1</div>
                <div className="text-base font-black text-emerald-400 font-mono">
                  +{motivationProfile.pointsGapToNextRank} Points Needed
                </div>
              </div>
            </div>

            {/* Senior Commendations Feed */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <ThumbsUp className="w-4 h-4 text-emerald-400" />
                <span>Senior Official Commendations & Recognition</span>
              </h3>

              <div className="space-y-2.5">
                {motivationProfile.seniorCommendations.map((item) => (
                  <div key={item.id} className="bg-slate-950/80 border border-slate-800 p-4 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="font-bold text-xs text-amber-300">{item.authorName}</div>
                      <div className="text-[10px] font-mono text-slate-500">{item.date}</div>
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono">{item.authorRole}</div>
                    <p className="text-xs text-slate-200 italic leading-relaxed bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
                      "{item.message}"
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SQL DDL Schema Modal */}
      {showSqlModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 relative">
            <button
              onClick={() => setShowSqlModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 border-b border-slate-800 pb-3">
              <Database className="w-6 h-6 text-amber-400" />
              <div>
                <h3 className="text-base font-black text-white uppercase tracking-tight">
                  GAMIFICATION DATABASE DDL SCHEMA
                </h3>
                <p className="text-xs text-slate-400">district_scores, officer_scores, achievements tables</p>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 max-h-80 overflow-y-auto">
              <pre className="font-mono text-[11px] text-amber-300 whitespace-pre-wrap leading-relaxed">
                {GAMIFICATION_SQL_DDL}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GamificationCenter;
