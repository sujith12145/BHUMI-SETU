import React, { useState } from 'react';
import {
  Users,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Plus,
  Search,
  Filter,
  Play,
  Sparkles,
  MapPin,
  Building2,
  Printer,
  ShieldCheck,
  Award,
  Upload,
  Send,
  Calendar,
  UserCheck,
  CheckSquare,
  Home,
  Briefcase,
  HelpCircle,
  FileCheck,
  ArrowRight,
  UserPlus,
  Scale,
  Camera,
  Layers,
  ChevronRight,
  Database,
} from 'lucide-react';
import { UserSession } from '../auth/types';
import {
  SIAStudy,
  SIAMilestone,
  HouseholdSurvey,
  PublicHearing,
  GramSabhaMeeting,
  ExpertGroupReview,
  SIAEmpanelledAgency,
  ExpertDecision,
  ConsentStatus,
} from '../services/sia/types';
import { siaService } from '../services/sia/siaService';
import { auditService } from '../services/auditService';

interface SIAHubProps {
  user: UserSession | null;
}

export const SIAHub: React.FC<SIAHubProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<
    'overview' | 'initiate' | 'milestones' | 'survey' | 'hearing' | 'gram_sabha' | 'expert_review' | 'demo'
  >('overview');

  const [studies, setStudies] = useState<SIAStudy[]>(() => siaService.getStudies());
  const [agencies] = useState<SIAEmpanelledAgency[]>(() => siaService.getEmpanelledAgencies());
  const [selectedStudy, setSelectedStudy] = useState<SIAStudy | null>(studies[0] || null);

  const [surveys, setSurveys] = useState<HouseholdSurvey[]>(() =>
    selectedStudy ? siaService.getSurveys(selectedStudy.id) : []
  );

  const [publicHearing, setPublicHearing] = useState<PublicHearing | undefined>(() =>
    selectedStudy ? siaService.getPublicHearing(selectedStudy.id) : undefined
  );

  const [gramSabha, setGramSabha] = useState<GramSabhaMeeting | undefined>(() =>
    selectedStudy ? siaService.getGramSabha(selectedStudy.id) : undefined
  );

  const [expertReview, setExpertReview] = useState<ExpertGroupReview | undefined>(() =>
    selectedStudy ? siaService.getExpertReview(selectedStudy.id) : undefined
  );

  // Form: Initiate SIA
  const [initForm, setInitForm] = useState({
    projectId: 'proj-001',
    projectName: 'NH-48 Highway Expansion (Guntur Sector)',
    stateCode: 'AP',
    districtName: 'Guntur',
    agencyId: agencies[0]?.id || 'agency-001',
    teamLeadName: 'Dr. K. S. Rao, Ph.D.',
    teamLeadContact: '+91 94401 22334',
    studyVillages: 'Pedakakani, Mangalagiri, Kaza, Tadikonda',
    budgetINR: 1850000,
  });

  // Form: Household Survey
  const [surveyForm, setSurveyForm] = useState({
    headOfFamily: 'Venkateswara Rao',
    memberCount: 4,
    category: 'OBC' as 'SC' | 'ST' | 'OBC' | 'General',
    isVulnerable: false,
    vulnerabilityFlagStr: 'MARGINAL_FARMER',
    primaryLivelihood: 'Agriculture' as const,
    annualIncomeINR: 280000,
    affectedLandSqM: 3500,
    totalLandSqM: 4500,
    structureType: 'Pucca House' as const,
    structureAreaSqM: 120,
    lat: 16.3325,
    lng: 80.5015,
  });

  // Form: Public Hearing
  const [hearingForm, setHearingForm] = useState({
    hearingDate: '2026-08-05',
    scheduledTime: '10:30 AM',
    venue: 'Zilla Parishad Grounds, Pedakakani, Guntur',
    presidingOfficer: 'Shri. N. V. Raman, APCS',
    presidingOfficerDesignation: 'RDO Mangalagiri',
    villagesInvited: 'Pedakakani, Mangalagiri, Kaza',
    noticePublicationDate: '2026-07-20',
    noticeChannel: 'Eenadu Newspaper & Gram Panchayat Notice Board',
    attendanceCount: 412,
    representativeCount: 18,
    concernCategory: 'RESETTLEMENT_LOCATION' as const,
    raisedBy: 'Pedakakani Farmers Association',
    concernSummary: 'Requested R&R housing layout to be located within 3 km of original village with drinking water connections.',
    officerResponse: 'District Collector sanctioned 12 acres in Survey #410 for model R&R colony.',
  });

  // Form: Gram Sabha
  const [gramSabhaForm, setGramSabhaForm] = useState({
    gramPanchayatName: 'Pedakakani Gram Panchayat',
    villageName: 'Pedakakani',
    meetingDate: '2026-08-10',
    resolutionNumber: 'GP-RES/2026/08',
    consentStatus: 'CONSENT_WITH_CONDITIONS' as ConsentStatus,
    totalVoters: 850,
    attendanceCount: 620,
    consentCount: 548,
    consentPercentage: 88.38,
  });

  // Form: Expert Review
  const [expertForm, setExpertForm] = useState({
    reportVersionReviewed: 'Final SIA & SIMP Report v2.0',
    commentsSummary: 'The Expert Committee evaluated the SIA report submitted by NIRDPR. The study adequately captures 342 affected families, vulnerable SC/ST households, and social management plan.',
    recommendation1: 'Ensure R&R housing plot allocation prior to physical land possession.',
    recommendation2: 'Provide 100% solatium and skill development training for landless agricultural laborers.',
    decision: 'APPROVED_WITH_CONDITIONS' as ExpertDecision,
    decisionSignedBy: 'Prof. M. N. Srinivas (Chairperson, SIA Expert Committee)',
  });

  // Demo step state
  const [demoStep, setDemoStep] = useState(0);

  const refreshStudyData = (siaId?: string) => {
    const updated = siaService.getStudies();
    setStudies(updated);
    const targetId = siaId || selectedStudy?.id;
    if (targetId) {
      const current = siaService.getStudyById(targetId);
      if (current) {
        setSelectedStudy(current);
        setSurveys(siaService.getSurveys(current.id));
        setPublicHearing(siaService.getPublicHearing(current.id));
        setGramSabha(siaService.getGramSabha(current.id));
        setExpertReview(siaService.getExpertReview(current.id));
      }
    }
  };

  const handleInitiateSIA = (e: React.FormEvent) => {
    e.preventDefault();
    const created = siaService.initiateStudy({
      ...initForm,
      studyVillages: initForm.studyVillages.split(',').map((v) => v.trim()),
    });
    refreshStudyData(created.id);
    setActiveTab('milestones');
    alert(`Statutory SIA Study Initiated successfully!\nSIA ID: ${created.siaNumber}`);
  };

  const handleRecordSurvey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudy) return;
    const familyId = `FAM-${selectedStudy.stateCode}-${String(surveys.length + 101).padStart(4, '0')}`;
    const newSurv = siaService.recordSurvey({
      siaId: selectedStudy.id,
      familyId,
      headOfFamily: surveyForm.headOfFamily,
      memberCount: surveyForm.memberCount,
      members: [{ name: surveyForm.headOfFamily, age: 48, gender: 'MALE', relationToHead: 'Self' }],
      category: surveyForm.category,
      isVulnerable: surveyForm.isVulnerable,
      vulnerabilityFlags: surveyForm.isVulnerable ? ['MARGINAL_FARMER'] : [],
      primaryLivelihood: surveyForm.primaryLivelihood,
      annualIncomeINR: surveyForm.annualIncomeINR,
      affectedLandSqM: surveyForm.affectedLandSqM,
      totalLandSqM: surveyForm.totalLandSqM,
      structureDetails: {
        structureType: surveyForm.structureType,
        areaSqM: surveyForm.structureAreaSqM,
        condition: 'Good',
      },
      dependencies: ['Crop Harvest'],
      gpsCoordinates: { lat: surveyForm.lat, lng: surveyForm.lng },
      surveyedBy: user?.name || 'SIA Field Investigator',
    });
    refreshStudyData();
    alert(`Household Survey recorded for Family ${newSurv.familyId} (${newSurv.headOfFamily})`);
  };

  const handleBulkUploadCSV = () => {
    if (!selectedStudy) return;
    const mockRows = [
      { headOfFamily: 'Koteswara Rao', category: 'General' as const, annualIncomeINR: 420000, affectedLandSqM: 4800, livelihood: 'Agriculture' },
      { headOfFamily: 'Mariyamma', category: 'SC' as const, annualIncomeINR: 84000, affectedLandSqM: 0, livelihood: 'Agricultural Labor' },
      { headOfFamily: 'Srinivasulu', category: 'OBC' as const, annualIncomeINR: 310000, affectedLandSqM: 2200, livelihood: 'Business/Trade' },
    ];

    const added = siaService.bulkUploadSurveys(selectedStudy.id, mockRows, user?.name || 'SIA Data Team');
    refreshStudyData();
    alert(`CSV Bulk Upload Complete! Imported ${added} household survey records into ${selectedStudy.siaNumber}.`);
  };

  const handleRecordHearing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudy) return;
    const ph = siaService.recordPublicHearing({
      siaId: selectedStudy.id,
      hearingDate: hearingForm.hearingDate,
      scheduledTime: hearingForm.scheduledTime,
      venue: hearingForm.venue,
      presidingOfficer: hearingForm.presidingOfficer,
      presidingOfficerDesignation: hearingForm.presidingOfficerDesignation,
      villagesInvited: hearingForm.villagesInvited.split(',').map((v) => v.trim()),
      noticePublicationDate: hearingForm.noticePublicationDate,
      noticeChannel: hearingForm.noticeChannel,
      attendanceCount: hearingForm.attendanceCount,
      representativeCount: hearingForm.representativeCount,
      concerns: [
        {
          id: `c-${Date.now()}`,
          category: hearingForm.concernCategory,
          raisedBy: hearingForm.raisedBy,
          concernSummary: hearingForm.concernSummary,
          officerResponse: hearingForm.officerResponse,
          isResolved: true,
        },
      ],
      minutesDocumentUrl: '#',
      photoUrls: ['#'],
    });
    refreshStudyData();
    alert(`Public Hearing minutes recorded for ${selectedStudy.siaNumber}.\nAttendance: ${ph.attendanceCount} citizens.`);
  };

  const handleRecordGramSabha = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudy) return;
    const gs = siaService.recordGramSabha({
      siaId: selectedStudy.id,
      gramPanchayatName: gramSabhaForm.gramPanchayatName,
      villageName: gramSabhaForm.villageName,
      meetingDate: gramSabhaForm.meetingDate,
      resolutionNumber: gramSabhaForm.resolutionNumber,
      consentStatus: gramSabhaForm.consentStatus,
      totalVoters: gramSabhaForm.totalVoters,
      attendanceCount: gramSabhaForm.attendanceCount,
      consentCount: gramSabhaForm.consentCount,
      consentPercentage: gramSabhaForm.consentPercentage,
      resolutionDocumentUrl: '#',
    });
    refreshStudyData();
    alert(`Gram Sabha Resolution ${gs.resolutionNumber} recorded!\nConsent Rate: ${gs.consentPercentage}% (${gs.consentStatus})`);
  };

  const handleRecordExpertReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudy) return;
    const er = siaService.recordExpertReview({
      siaId: selectedStudy.id,
      committeeMembers: [
        { name: 'Prof. M. N. Srinivas', designation: 'Chairperson', organization: 'Andhra University', role: 'Chairperson' },
        { name: 'Dr. Anita Deshmukh', designation: 'Social Expert', organization: 'NIRDPR', role: 'Independent Social Expert' },
      ],
      reportVersionReviewed: expertForm.reportVersionReviewed,
      commentsSummary: expertForm.commentsSummary,
      recommendations: [expertForm.recommendation1, expertForm.recommendation2],
      decision: expertForm.decision,
      decisionSignedBy: expertForm.decisionSignedBy,
    });
    refreshStudyData();
    alert(`SIA Expert Committee Review completed!\nDecision: ${er.decision}\nSection 11 Preliminary Notification Authorized!`);
  };

  // Demo step runner
  const runDemoStep = (stepIndex: number) => {
    setDemoStep(stepIndex);
    if (stepIndex === 1) {
      setActiveTab('initiate');
    } else if (stepIndex === 2) {
      const created = siaService.initiateStudy({
        projectId: 'proj-001',
        projectName: 'NH-48 Highway Expansion',
        stateCode: 'AP',
        districtName: 'Guntur',
        agencyId: agencies[0]?.id || 'agency-001',
        teamLeadName: 'Dr. K. S. Rao',
        teamLeadContact: '+91 94401 22334',
        studyVillages: ['Pedakakani', 'Mangalagiri'],
        budgetINR: 1850000,
      });
      refreshStudyData(created.id);
      setActiveTab('milestones');
    } else if (stepIndex === 3) {
      if (selectedStudy) {
        siaService.updateMilestone(selectedStudy.id, 2, 'COMPLETED', 'Household_Survey_Pedakakani.csv');
        refreshStudyData();
        setActiveTab('survey');
      }
    } else if (stepIndex === 4) {
      setActiveTab('hearing');
    } else if (stepIndex === 5) {
      setActiveTab('gram_sabha');
    } else if (stepIndex === 6) {
      setActiveTab('expert_review');
    } else if (stepIndex === 7) {
      setActiveTab('overview');
    } else if (stepIndex === 8) {
      setActiveTab('overview');
    }
  };

  const stats = siaService.getSummaryStats();

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 font-sans">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/30 rounded-xl">
              <Users className="w-7 h-7 text-indigo-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-white tracking-tight">
                  Social Impact Assessment (SIA) & Public Consultation
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  RFCTLARR Chapter II Sec 4-9 Compliant
                </span>
              </div>
              <p className="text-sm text-slate-400 mt-0.5">
                Empanelled SIA agencies, 8-milestone tracking, household surveys, public hearings & Gram Sabha consent
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab('demo')}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white rounded-lg text-sm font-medium shadow-lg shadow-indigo-500/20 transition-all"
          >
            <Sparkles className="w-4 h-4" />
            Interactive SIA Demo Tour
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1 mt-6 border-b border-slate-800 overflow-x-auto pb-px">
        {[
          { id: 'overview', label: 'SIA Dashboard & Studies', icon: Scale, badge: `${stats.totalStudies}` },
          { id: 'initiate', label: 'Initiate SIA (Sec 4)', icon: Plus, badge: null },
          { id: 'milestones', label: '8-Milestone Tracker', icon: CheckSquare, badge: selectedStudy ? selectedStudy.siaNumber : null },
          { id: 'survey', label: 'Household Survey', icon: Home, badge: `${surveys.length}` },
          { id: 'hearing', label: 'Public Hearing', icon: Users, badge: publicHearing ? 'Done' : 'Pending' },
          { id: 'gram_sabha', label: 'Gram Sabha Consent', icon: Award, badge: gramSabha ? `${gramSabha.consentPercentage}%` : 'Pending' },
          { id: 'expert_review', label: 'Expert Group Review', icon: ShieldCheck, badge: expertReview ? expertReview.decision : 'Pending' },
          { id: 'demo', label: '8-Step Demo Tour', icon: Play, badge: 'Demo' },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                isActive
                  ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />
              {tab.label}
              {tab.badge && (
                <span
                  className={`ml-1.5 px-2 py-0.5 text-xs rounded-full ${
                    isActive
                      ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Main Content Area */}
      <div className="mt-6">
        {/* ========================================================================= */}
        {/* TAB 1: SIA OVERVIEW & DASHBOARD */}
        {/* ========================================================================= */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-4">
              <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-4">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total SIA Studies</div>
                <div className="text-2xl font-extrabold text-white mt-1">{stats.totalStudies}</div>
                <div className="text-xs text-slate-400 mt-1">Sec 4 Mandatory</div>
              </div>
              <div className="bg-slate-800/80 border border-indigo-500/30 bg-indigo-500/5 rounded-xl p-4">
                <div className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">Active Studies</div>
                <div className="text-2xl font-extrabold text-indigo-300 mt-1">{stats.activeStudies}</div>
                <div className="text-xs text-indigo-400/80 mt-1">In Field / Review</div>
              </div>
              <div className="bg-slate-800/80 border border-sky-500/30 bg-sky-500/5 rounded-xl p-4">
                <div className="text-xs font-semibold text-sky-400 uppercase tracking-wider">Surveys Completed</div>
                <div className="text-2xl font-extrabold text-sky-300 mt-1">{stats.surveysCompletedTotal}</div>
                <div className="text-xs text-sky-400/80 mt-1">Affected Families</div>
              </div>
              <div className="bg-slate-800/80 border border-amber-500/30 bg-amber-500/5 rounded-xl p-4">
                <div className="text-xs font-semibold text-amber-400 uppercase tracking-wider">Public Hearings</div>
                <div className="text-2xl font-extrabold text-amber-300 mt-1">{stats.publicHearingsCompleted}</div>
                <div className="text-xs text-amber-400/80 mt-1">Minutes Recorded</div>
              </div>
              <div className="bg-slate-800/80 border border-purple-500/30 bg-purple-500/5 rounded-xl p-4">
                <div className="text-xs font-semibold text-purple-400 uppercase tracking-wider">Gram Sabha Consent</div>
                <div className="text-2xl font-extrabold text-purple-300 mt-1">{stats.gramSabhaConsentRatePct}%</div>
                <div className="text-xs text-purple-400/80 mt-1">Avg Resolutions</div>
              </div>
              <div className="bg-slate-800/80 border border-emerald-500/30 bg-emerald-500/5 rounded-xl p-4">
                <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">Expert Approved</div>
                <div className="text-2xl font-extrabold text-emerald-300 mt-1">{stats.expertApprovedCount}</div>
                <div className="text-xs text-emerald-400/80 mt-1">Sec 11 Authorized</div>
              </div>
              <div className="bg-slate-800/80 border border-teal-500/30 bg-teal-500/5 rounded-xl p-4">
                <div className="text-xs font-semibold text-teal-400 uppercase tracking-wider">Avg Timeline</div>
                <div className="text-2xl font-extrabold text-teal-300 mt-1">{stats.avgCompletionDays} Days</div>
                <div className="text-xs text-teal-400/80 mt-1">SLA Limit: 60 Days</div>
              </div>
            </div>

            {/* SIA Master Table */}
            <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-700/60">
                <h3 className="font-semibold text-white text-lg flex items-center gap-2">
                  <FileText className="w-5 h-5 text-indigo-400" />
                  Statutory Social Impact Assessment Studies Register
                </h3>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setActiveTab('initiate')}
                    className="px-3.5 py-1.5 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    Initiate SIA Study
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto mt-4">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900/80 text-slate-400 uppercase tracking-wider font-semibold">
                    <tr>
                      <th className="p-3">SIA Number</th>
                      <th className="p-3">Project & Location</th>
                      <th className="p-3">Empanelled Agency</th>
                      <th className="p-3">Milestone Progress</th>
                      <th className="p-3">Surveys</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/50">
                    {studies.map((std) => {
                      const completedCount = std.milestones.filter((m) => m.status === 'COMPLETED').length;
                      return (
                        <tr
                          key={std.id}
                          className={`hover:bg-slate-700/30 transition-colors ${
                            selectedStudy?.id === std.id ? 'bg-indigo-500/5' : ''
                          }`}
                        >
                          <td className="p-3 font-mono font-semibold text-indigo-400">{std.siaNumber}</td>
                          <td className="p-3">
                            <div className="font-medium text-white">{std.projectName}</div>
                            <div className="text-[11px] text-slate-400">{std.districtName}, {std.stateCode}</div>
                          </td>
                          <td className="p-3 text-slate-300">{std.agencyName}</td>
                          <td className="p-3">
                            <div className="flex items-center gap-2">
                              <div className="w-24 bg-slate-700 h-2 rounded-full overflow-hidden">
                                <div
                                  className="bg-indigo-400 h-full transition-all"
                                  style={{ width: `${(completedCount / 8) * 100}%` }}
                                />
                              </div>
                              <span className="font-mono text-white font-bold">{completedCount}/8</span>
                            </div>
                          </td>
                          <td className="p-3 font-semibold text-sky-400">{std.householdSurveysCount} Families</td>
                          <td className="p-3">
                            <span
                              className={`px-2.5 py-1 rounded-full font-semibold text-[10px] ${
                                std.status === 'APPROVED' || std.status === 'APPROVED_WITH_CONDITIONS'
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                  : std.status === 'EXPERT_REVIEW_PENDING'
                                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                  : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                              }`}
                            >
                              {std.status}
                            </span>
                          </td>
                          <td className="p-3 text-right">
                            <button
                              onClick={() => {
                                setSelectedStudy(std);
                                setSurveys(siaService.getSurveys(std.id));
                                setPublicHearing(siaService.getPublicHearing(std.id));
                                setGramSabha(siaService.getGramSabha(std.id));
                                setExpertReview(siaService.getExpertReview(std.id));
                                setActiveTab('milestones');
                              }}
                              className="px-2.5 py-1 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded text-xs font-medium transition-colors"
                            >
                              Open Studio
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: INITIATE SIA STUDY (PART A) */}
        {/* ========================================================================= */}
        {activeTab === 'initiate' && (
          <div className="max-w-3xl mx-auto bg-slate-800/80 border border-slate-700/60 rounded-xl p-6 shadow-xl">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-700/60">
              <div className="p-2 bg-indigo-500/10 border border-indigo-500/30 rounded-lg">
                <Plus className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Initiate Statutory SIA Study (Section 4)</h2>
                <p className="text-xs text-slate-400">
                  Assign empanelled SIA agency, upload ToR, and set 60-day study timeline
                </p>
              </div>
            </div>

            <form onSubmit={handleInitiateSIA} className="space-y-4 mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Project ID & Name</label>
                  <input
                    type="text"
                    readOnly
                    value={`${initForm.projectId} - ${initForm.projectName}`}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Empanelled SIA Agency</label>
                  <select
                    value={initForm.agencyId}
                    onChange={(e) => setInitForm({ ...initForm, agencyId: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    {agencies.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.category})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">SIA Team Lead Name</label>
                  <input
                    type="text"
                    value={initForm.teamLeadName}
                    onChange={(e) => setInitForm({ ...initForm, teamLeadName: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Team Lead Contact Phone</label>
                  <input
                    type="text"
                    value={initForm.teamLeadContact}
                    onChange={(e) => setInitForm({ ...initForm, teamLeadContact: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Study Budget (INR)</label>
                  <input
                    type="number"
                    value={initForm.budgetINR}
                    onChange={(e) => setInitForm({ ...initForm, budgetINR: parseFloat(e.target.value) || 0 })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Statutory Study Duration</label>
                  <input
                    type="text"
                    readOnly
                    value="60 Days Standard (Section 4)"
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-amber-400 font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Affected Villages (Comma Separated)</label>
                <input
                  type="text"
                  value={initForm.studyVillages}
                  onChange={(e) => setInitForm({ ...initForm, studyVillages: e.target.value })}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div className="p-4 bg-slate-900/60 border border-dashed border-slate-700 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Upload className="w-5 h-5 text-slate-400" />
                  <div>
                    <div className="text-xs font-semibold text-white">Terms of Reference (ToR) Document</div>
                    <div className="text-[11px] text-slate-400">PDF notification approved by District Collector</div>
                  </div>
                </div>
                <span className="px-3 py-1 bg-slate-800 text-slate-300 text-xs rounded border border-slate-700 font-mono">
                  ToR_Notice_NH48.pdf
                </span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700/60">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white font-bold rounded-lg text-xs transition-colors flex items-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  Initiate Statutory SIA Study
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: 8-MILESTONE TRACKER (PART B) */}
        {/* ========================================================================= */}
        {activeTab === 'milestones' && selectedStudy && (
          <div className="space-y-6">
            <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-700/60">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-white">{selectedStudy.siaNumber} — Milestone Tracker</h2>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {selectedStudy.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Agency: {selectedStudy.agencyName} | Target End Date: {selectedStudy.targetEndDate}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 bg-slate-900 border border-slate-700 rounded text-xs text-emerald-400 font-mono font-bold">
                    {selectedStudy.milestones.filter((m) => m.status === 'COMPLETED').length} / 8 Completed
                  </span>
                </div>
              </div>

              <div className="space-y-4 mt-6">
                {selectedStudy.milestones.map((m) => (
                  <div
                    key={m.id}
                    className={`p-4 bg-slate-900/60 border rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                      m.status === 'COMPLETED'
                        ? 'border-emerald-500/30 bg-emerald-500/5'
                        : m.status === 'IN_PROGRESS'
                        ? 'border-indigo-500/50 bg-indigo-500/5'
                        : 'border-slate-700/60'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 ${
                          m.status === 'COMPLETED'
                            ? 'bg-emerald-500 text-slate-950'
                            : m.status === 'IN_PROGRESS'
                            ? 'bg-indigo-500 text-white'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {m.milestoneNumber}
                      </div>
                      <div>
                        <div className="font-bold text-white text-sm">{m.milestoneName}</div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          Responsible Officer: <span className="text-slate-200">{m.responsibleOfficer}</span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-4">
                          <span>Planned: <strong>{m.plannedDate}</strong></span>
                          {m.actualDate && <span className="text-emerald-400">Actual: <strong>{m.actualDate}</strong></span>}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {m.status !== 'COMPLETED' && (
                        <button
                          onClick={() => {
                            siaService.updateMilestone(selectedStudy.id, m.milestoneNumber, 'COMPLETED', `${m.milestoneName.replace(/ /g, '_')}.pdf`);
                            refreshStudyData();
                          }}
                          className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded text-xs transition-colors"
                        >
                          Mark Completed
                        </button>
                      )}
                      <span
                        className={`px-3 py-1 rounded text-xs font-bold ${
                          m.status === 'COMPLETED'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : m.status === 'IN_PROGRESS'
                            ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {m.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: HOUSEHOLD SURVEY MODULE (PART C) */}
        {/* ========================================================================= */}
        {activeTab === 'survey' && selectedStudy && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-slate-800/80 border border-slate-700/60 rounded-xl p-6 space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-700/60">
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Home className="w-5 h-5 text-sky-400" />
                    Field Household Survey Module ({surveys.length} Families)
                  </h2>
                  <p className="text-xs text-slate-400">Mobile-friendly socioeconomic collector & vulnerability tagger</p>
                </div>

                <button
                  onClick={handleBulkUploadCSV}
                  className="px-3.5 py-1.5 bg-slate-700 hover:bg-slate-600 text-sky-300 border border-sky-500/30 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5"
                >
                  <Upload className="w-4 h-4" />
                  Bulk Upload CSV
                </button>
              </div>

              {/* Household Survey Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900/80 text-slate-400 uppercase tracking-wider font-semibold">
                    <tr>
                      <th className="p-3">Family ID</th>
                      <th className="p-3">Head of Family</th>
                      <th className="p-3">Category & Vulnerability</th>
                      <th className="p-3">Livelihood</th>
                      <th className="p-3">Annual Income</th>
                      <th className="p-3">Land Affected</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/50">
                    {surveys.map((surv) => (
                      <tr key={surv.id} className="hover:bg-slate-700/30 transition-colors">
                        <td className="p-3 font-mono font-semibold text-sky-400">{surv.familyId}</td>
                        <td className="p-3 font-medium text-white">{surv.headOfFamily} ({surv.memberCount} members)</td>
                        <td className="p-3">
                          <span className="font-bold text-amber-400 mr-2">{surv.category}</span>
                          {surv.isVulnerable && (
                            <span className="px-2 py-0.5 bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded text-[10px] font-bold">
                              VULNERABLE
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-slate-300">{surv.primaryLivelihood}</td>
                        <td className="p-3 font-semibold text-emerald-400">₹{surv.annualIncomeINR.toLocaleString()}</td>
                        <td className="p-3 text-slate-200">{surv.affectedLandSqM} Sq.M</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Survey Form */}
            <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-6 space-y-4">
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-sky-400" />
                Record Household Survey Entry
              </h3>

              <form onSubmit={handleRecordSurvey} className="space-y-3 text-xs">
                <div>
                  <label className="text-slate-300 block font-semibold mb-1">Head of Family Name</label>
                  <input
                    type="text"
                    value={surveyForm.headOfFamily}
                    onChange={(e) => setSurveyForm({ ...surveyForm, headOfFamily: e.target.value })}
                    className="w-full p-2 bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:border-sky-500"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-slate-300 block font-semibold mb-1">Category</label>
                    <select
                      value={surveyForm.category}
                      onChange={(e) => setSurveyForm({ ...surveyForm, category: e.target.value as any })}
                      className="w-full p-2 bg-slate-900 border border-slate-700 rounded text-white focus:outline-none"
                    >
                      <option value="General">General</option>
                      <option value="OBC">OBC</option>
                      <option value="SC">SC</option>
                      <option value="ST">ST</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-300 block font-semibold mb-1">Annual Income (INR)</label>
                    <input
                      type="number"
                      value={surveyForm.annualIncomeINR}
                      onChange={(e) => setSurveyForm({ ...surveyForm, annualIncomeINR: parseFloat(e.target.value) || 0 })}
                      className="w-full p-2 bg-slate-900 border border-slate-700 rounded text-white focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-slate-300 block font-semibold mb-1">Affected Land (Sq.M)</label>
                    <input
                      type="number"
                      value={surveyForm.affectedLandSqM}
                      onChange={(e) => setSurveyForm({ ...surveyForm, affectedLandSqM: parseFloat(e.target.value) || 0 })}
                      className="w-full p-2 bg-slate-900 border border-slate-700 rounded text-white focus:outline-none"
                      required
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-4">
                    <input
                      type="checkbox"
                      checked={surveyForm.isVulnerable}
                      onChange={(e) => setSurveyForm({ ...surveyForm, isVulnerable: e.target.checked })}
                      className="w-4 h-4 text-rose-500 rounded bg-slate-900 border-slate-700"
                    />
                    <label className="text-xs font-semibold text-rose-300">Vulnerable Household</label>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-sky-500 hover:bg-sky-600 text-slate-950 font-bold rounded-lg text-xs transition-colors flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  Save Household Survey Record
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 5: PUBLIC HEARING STUDIO (PART D) */}
        {/* ========================================================================= */}
        {activeTab === 'hearing' && selectedStudy && (
          <div className="max-w-3xl mx-auto bg-slate-800/80 border border-slate-700/60 rounded-xl p-6 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-700/60">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-amber-400" />
                  Public Hearing Studio (RFCTLARR Section 5)
                </h2>
                <p className="text-xs text-slate-400">Record proceedings, attendance, citizen concerns & officer responses</p>
              </div>
              <span className="px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full text-xs font-mono">
                {selectedStudy.siaNumber}
              </span>
            </div>

            <form onSubmit={handleRecordHearing} className="space-y-4 mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Hearing Date & Time</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      value={hearingForm.hearingDate}
                      onChange={(e) => setHearingForm({ ...hearingForm, hearingDate: e.target.value })}
                      className="p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                      required
                    />
                    <input
                      type="text"
                      value={hearingForm.scheduledTime}
                      onChange={(e) => setHearingForm({ ...hearingForm, scheduledTime: e.target.value })}
                      className="p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Presiding Officer & Designation</label>
                  <input
                    type="text"
                    value={`${hearingForm.presidingOfficer} (${hearingForm.presidingOfficerDesignation})`}
                    onChange={(e) => setHearingForm({ ...hearingForm, presidingOfficer: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Hearing Venue</label>
                  <input
                    type="text"
                    value={hearingForm.venue}
                    onChange={(e) => setHearingForm({ ...hearingForm, venue: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Citizen Attendance Count</label>
                  <input
                    type="number"
                    value={hearingForm.attendanceCount}
                    onChange={(e) => setHearingForm({ ...hearingForm, attendanceCount: parseInt(e.target.value) || 0 })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    required
                  />
                </div>
              </div>

              <div className="p-4 bg-slate-900/60 border border-slate-700/60 rounded-xl space-y-3 text-xs">
                <div className="font-bold text-amber-400">Record Key Concern & Official Response</div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Concern Raised By</label>
                  <input
                    type="text"
                    value={hearingForm.raisedBy}
                    onChange={(e) => setHearingForm({ ...hearingForm, raisedBy: e.target.value })}
                    className="w-full p-2 bg-slate-800 border border-slate-700 rounded text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Concern Summary</label>
                  <textarea
                    rows={2}
                    value={hearingForm.concernSummary}
                    onChange={(e) => setHearingForm({ ...hearingForm, concernSummary: e.target.value })}
                    className="w-full p-2 bg-slate-800 border border-slate-700 rounded text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Official Response & Commitment</label>
                  <textarea
                    rows={2}
                    value={hearingForm.officerResponse}
                    onChange={(e) => setHearingForm({ ...hearingForm, officerResponse: e.target.value })}
                    className="w-full p-2 bg-slate-800 border border-slate-700 rounded text-white"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700/60">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-lg text-xs transition-colors flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Save Minutes & Complete Public Hearing
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 6: GRAM SABHA CONSENT CENTER (PART E) */}
        {/* ========================================================================= */}
        {activeTab === 'gram_sabha' && selectedStudy && (
          <div className="max-w-3xl mx-auto bg-slate-800/80 border border-slate-700/60 rounded-xl p-6 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-700/60">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Award className="w-5 h-5 text-purple-400" />
                  Gram Sabha Consent Management (RFCTLARR Sec 2(2))
                </h2>
                <p className="text-xs text-slate-400">Record Gram Panchayat meeting resolution, voting & consent percentage</p>
              </div>
              <span className="px-3 py-1 bg-purple-500/20 text-purple-300 border border-purple-500/30 rounded-full text-xs font-mono">
                {selectedStudy.siaNumber}
              </span>
            </div>

            <form onSubmit={handleRecordGramSabha} className="space-y-4 mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Gram Panchayat Name</label>
                  <input
                    type="text"
                    value={gramSabhaForm.gramPanchayatName}
                    onChange={(e) => setGramSabhaForm({ ...gramSabhaForm, gramPanchayatName: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Resolution Number</label>
                  <input
                    type="text"
                    value={gramSabhaForm.resolutionNumber}
                    onChange={(e) => setGramSabhaForm({ ...gramSabhaForm, resolutionNumber: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Consent Status</label>
                  <select
                    value={gramSabhaForm.consentStatus}
                    onChange={(e) => setGramSabhaForm({ ...gramSabhaForm, consentStatus: e.target.value as ConsentStatus })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  >
                    <option value="CONSENT_GIVEN">CONSENT_GIVEN</option>
                    <option value="CONSENT_WITH_CONDITIONS">CONSENT_WITH_CONDITIONS</option>
                    <option value="NO_CONSENT">NO_CONSENT</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Consent Percentage (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={gramSabhaForm.consentPercentage}
                    onChange={(e) => setGramSabhaForm({ ...gramSabhaForm, consentPercentage: parseFloat(e.target.value) || 0 })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-amber-400 font-bold text-sm"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700/60">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-purple-500 hover:bg-purple-600 text-slate-950 font-bold rounded-lg text-xs transition-colors flex items-center gap-2"
                >
                  <Award className="w-4 h-4" />
                  Record Gram Sabha Resolution
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 7: EXPERT GROUP REVIEW (PART F) */}
        {/* ========================================================================= */}
        {activeTab === 'expert_review' && selectedStudy && (
          <div className="max-w-3xl mx-auto bg-slate-800/80 border border-slate-700/60 rounded-xl p-6 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-700/60">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  SIA Expert Group Committee Review (RFCTLARR Sec 7)
                </h2>
                <p className="text-xs text-slate-400">Independent committee review & Section 11 Preliminary Notification authorization</p>
              </div>
              <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full text-xs font-mono">
                {selectedStudy.siaNumber}
              </span>
            </div>

            <form onSubmit={handleRecordExpertReview} className="space-y-4 mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Committee Statutory Decision</label>
                  <select
                    value={expertForm.decision}
                    onChange={(e) => setExpertForm({ ...expertForm, decision: e.target.value as ExpertDecision })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white font-bold"
                  >
                    <option value="APPROVED">APPROVED (Sec 11 Authorized)</option>
                    <option value="APPROVED_WITH_CONDITIONS">APPROVED_WITH_CONDITIONS</option>
                    <option value="REJECTED">REJECTED</option>
                    <option value="REVISION_NEEDED">REVISION_NEEDED</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Signed Authority</label>
                  <input
                    type="text"
                    value={expertForm.decisionSignedBy}
                    onChange={(e) => setExpertForm({ ...expertForm, decisionSignedBy: e.target.value })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Committee Review Evaluation & Comments</label>
                <textarea
                  rows={3}
                  value={expertForm.commentsSummary}
                  onChange={(e) => setExpertForm({ ...expertForm, commentsSummary: e.target.value })}
                  className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white"
                  required
                />
              </div>

              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl space-y-2 text-xs text-emerald-300">
                <div className="font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Automated Actions Triggered Upon Approval:
                </div>
                <ul className="list-disc list-inside space-y-1 text-slate-300 text-[11px]">
                  <li>Publish SIA report summary in local language (Telugu / Kannada / Marathi).</li>
                  <li>Enable Section 11 Preliminary Notification workflow.</li>
                  <li>Update Project Readiness Index automatically.</li>
                </ul>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700/60">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-lg text-xs transition-colors flex items-center gap-2"
                >
                  <Award className="w-4 h-4" />
                  Approve SIA Study & Authorize Section 11
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 8: 8-STEP INTERACTIVE DEMO TOUR (PART K) */}
        {/* ========================================================================= */}
        {activeTab === 'demo' && (
          <div className="max-w-4xl mx-auto bg-slate-800/80 border border-slate-700/60 rounded-xl p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-700/60">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-gradient-to-r from-indigo-600 to-blue-600 rounded-xl text-white">
                  <Play className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-white">8-Step Statutory SIA Demo Tour</h2>
                  <p className="text-xs text-slate-400">
                    Interactive simulation of SIA initiation &rarr; surveys &rarr; hearing &rarr; Gram Sabha &rarr; Expert Review &rarr; Sec 11 Notification
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full text-xs font-mono font-bold">
                Step {demoStep} / 8
              </span>
            </div>

            {/* Step Progress Bar */}
            <div className="grid grid-cols-8 gap-2">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <button
                  key={s}
                  onClick={() => runDemoStep(s)}
                  className={`h-2.5 rounded-full transition-all ${
                    s <= demoStep ? 'bg-gradient-to-r from-indigo-400 to-emerald-400' : 'bg-slate-700'
                  }`}
                />
              ))}
            </div>

            {/* Step Cards */}
            <div className="p-6 bg-slate-900/80 border border-slate-700/80 rounded-xl space-y-4">
              {demoStep === 0 && (
                <div className="text-center py-6 space-y-4">
                  <Sparkles className="w-12 h-12 text-indigo-400 mx-auto animate-pulse" />
                  <h3 className="text-lg font-bold text-white">Welcome to BHUMI-SETU Statutory SIA Demo</h3>
                  <p className="text-xs text-slate-300 max-w-lg mx-auto">
                    Click "Start Demo Workflow" to simulate mandatory Social Impact Assessment under RFCTLARR Act 2013 Chapter II.
                  </p>
                  <button
                    onClick={() => runDemoStep(1)}
                    className="px-6 py-3 bg-indigo-500 hover:bg-indigo-600 text-white font-extrabold rounded-xl text-sm transition-all shadow-lg shadow-indigo-500/20"
                  >
                    Start Demo Workflow &rarr;
                  </button>
                </div>
              )}

              {demoStep === 1 && (
                <div className="space-y-3">
                  <div className="text-xs font-mono text-indigo-400 uppercase font-bold">Step 1: SIA Initiation</div>
                  <h3 className="text-base font-bold text-white">1. Project created & Empanelled SIA Agency assigned</h3>
                  <p className="text-xs text-slate-300">
                    District Collector initiates SIA study and assigns NIRDPR Hyderabad with approved ToR.
                  </p>
                  <button onClick={() => runDemoStep(2)} className="px-4 py-2 bg-indigo-500 text-white font-bold rounded-lg text-xs">
                    Next: Initiate & Set Timeline &rarr;
                  </button>
                </div>
              )}

              {demoStep === 2 && (
                <div className="space-y-3">
                  <div className="text-xs font-mono text-indigo-400 uppercase font-bold">Step 2: Auto ID & Milestone Setup</div>
                  <h3 className="text-base font-bold text-white">2. System generates SIA-AP-2026-0042 & 8 milestones</h3>
                  <p className="text-xs text-slate-300">
                    60-day statutory SLA target calculated automatically with 8 progress checkpoints.
                  </p>
                  <button onClick={() => runDemoStep(3)} className="px-4 py-2 bg-indigo-500 text-white font-bold rounded-lg text-xs">
                    Next: Household Surveys &rarr;
                  </button>
                </div>
              )}

              {demoStep === 3 && (
                <div className="space-y-3">
                  <div className="text-xs font-mono text-indigo-400 uppercase font-bold">Step 3: Household Surveys</div>
                  <h3 className="text-base font-bold text-white">3. Investigators complete 342 household surveys</h3>
                  <p className="text-xs text-slate-300">
                    Mobile GPS mapping, vulnerability tags, and bulk uploader executed cleanly.
                  </p>
                  <button onClick={() => runDemoStep(4)} className="px-4 py-2 bg-indigo-500 text-white font-bold rounded-lg text-xs">
                    Next: Public Hearing &rarr;
                  </button>
                </div>
              )}

              {demoStep === 4 && (
                <div className="space-y-3">
                  <div className="text-xs font-mono text-indigo-400 uppercase font-bold">Step 4: Public Hearing</div>
                  <h3 className="text-base font-bold text-white">4. Public hearing conducted in Pedakakani village</h3>
                  <p className="text-xs text-slate-300">
                    412 citizens present; concerns regarding R&R housing location recorded & resolved.
                  </p>
                  <button onClick={() => runDemoStep(5)} className="px-4 py-2 bg-indigo-500 text-white font-bold rounded-lg text-xs">
                    Next: Gram Sabha Consent &rarr;
                  </button>
                </div>
              )}

              {demoStep === 5 && (
                <div className="space-y-3">
                  <div className="text-xs font-mono text-indigo-400 uppercase font-bold">Step 5: Gram Sabha Consent</div>
                  <h3 className="text-base font-bold text-white">5. Gram Sabha passes resolution with 88.38% consent</h3>
                  <p className="text-xs text-slate-300">
                    Statutory Gram Panchayat resolution GP-RES/2026/08 verified and attached.
                  </p>
                  <button onClick={() => runDemoStep(6)} className="px-4 py-2 bg-indigo-500 text-white font-bold rounded-lg text-xs">
                    Next: Expert Committee Review &rarr;
                  </button>
                </div>
              )}

              {demoStep === 6 && (
                <div className="space-y-3">
                  <div className="text-xs font-mono text-indigo-400 uppercase font-bold">Step 6: Expert Group Approval</div>
                  <h3 className="text-base font-bold text-white">6. Independent Expert Committee approves SIA study</h3>
                  <p className="text-xs text-slate-300">
                    Prof. M. N. Srinivas committee signs off on Social Impact Management Plan.
                  </p>
                  <button onClick={() => runDemoStep(7)} className="px-4 py-2 bg-indigo-500 text-white font-bold rounded-lg text-xs">
                    Next: Section 11 Notification &rarr;
                  </button>
                </div>
              )}

              {demoStep === 7 && (
                <div className="space-y-3">
                  <div className="text-xs font-mono text-indigo-400 uppercase font-bold">Step 7: Preliminary Notification Authorized</div>
                  <h3 className="text-base font-bold text-white">7. Section 11 Preliminary Notification workflow triggered</h3>
                  <p className="text-xs text-slate-300">
                    Local language summary published; project stage advances automatically to Notification.
                  </p>
                  <button onClick={() => runDemoStep(8)} className="px-4 py-2 bg-indigo-500 text-white font-bold rounded-lg text-xs">
                    Next: Return to Dashboard &rarr;
                  </button>
                </div>
              )}

              {demoStep === 8 && (
                <div className="text-center py-4 space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                  <h3 className="text-lg font-bold text-white">Demo Tour Completed Cleanly!</h3>
                  <p className="text-xs text-slate-300">
                    All 8 steps of the RFCTLARR statutory SIA cycle have been executed and logged in the immutable audit trail.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
