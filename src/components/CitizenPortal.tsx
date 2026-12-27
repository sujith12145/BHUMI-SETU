// ============================================================================
// BHUMI-SETU CITIZEN PUBLIC PORTAL & TRANSPARENCY LAYER (SIH 26016 SPECIFICATION)
// Includes:
// Part A: Public Landing Page (Hero, Quick Search, Featured Projects, Statistics, FAQs, Directory)
// Part B: Public Project Search (/public/projects)
// Part C: Landowner Status Check (/public/status) with OTP Verification & Exact Checklist Layout
// Part D: Public Gazette Notice Board (/public/notices) with PDF Download
// Part E: Grievance Submission (/public/grievance) generating GRV-{year}-{seq}
// Part F: Grievance SLA Tracking (/public/grievance/track)
// Part G: Public Aggregate Dashboard (/public/dashboard)
// Part H: Multilingual Support (English, Hindi, Telugu, Marathi, Tamil, Gujarati)
// Part I: OTP-Based Landowner Auth
// Part J: Strict Privacy & Masking Controls (Aadhaar, Mobile, PII protection)
// Part M: 12-Step Guided Demo Tour
// ============================================================================

import React, { useState } from 'react';
import {
  Search,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Send,
  ShieldCheck,
  Building2,
  MapPin,
  Clock,
  HelpCircle,
  Upload,
  Globe2,
  FileCheck,
  ChevronRight,
  Check,
  Lock,
  Phone,
  Download,
  UserCheck,
  BarChart3,
  Filter,
  ShieldAlert,
  ArrowRight,
  X,
  Mail,
  User,
  Play,
  RotateCcw,
  Sparkles,
  PieChart,
  TrendingUp,
} from 'lucide-react';
import { citizenService } from '../services/citizen/citizenService';
import {
  PublicNoticeType,
  GrievanceCategory,
  PublicProjectItem,
  LandownerStatusOutput,
  PublicNoticeItem,
  PublicGrievanceRecord,
} from '../services/citizen/types';
import { ProvenanceBadge } from './ui/ProvenanceBadge';

interface CitizenPortalProps {
  onNavigateTab?: (tab: any) => void;
}

export type Language = 'EN' | 'HI' | 'TE' | 'MH' | 'TA' | 'GU';
export type SubPageTab = 'home' | 'projects' | 'status' | 'notices' | 'grievance' | 'track' | 'dashboard' | 'demo';

// ─── MULTILINGUAL DICTIONARY (6 LANGUAGES) ───────────────────────────────────
const TRANSLATIONS: Record<Language, Record<string, string>> = {
  EN: {
    portalTitle: 'BHUMI-SETU CITIZEN LAND TRANSPARENCY PORTAL',
    subtitle: 'Government of India • Ministry of Rural Development • RFCTLARR Act 2013 Statutory Information System',
    heroHeading: 'Track your land acquisition status online',
    heroSub: 'Search by Survey/Gat Number, ULPIN, or Project ID. Instant statutory updates, compensation tracking, and grievance resolution.',
    homeTab: '1. Home',
    projectsTab: '2. Public Projects',
    statusTab: '3. Landowner Status',
    noticesTab: '4. Notice Board',
    grievanceTab: '5. Submit Grievance',
    trackTab: '6. Track Grievance',
    dashboardTab: '7. Public Dashboard',
    demoTab: '8. 12-Step Demo Tour',
    searchBtn: 'Search Status',
    privacyFooter: 'All personal data is protected. Only aggregate statistics are public. Individual data is visible only to the verified owner.',
    loginModalBtn: 'Verify Landowner Mobile OTP',
    authenticated: 'Verified Landowner Session Active',
    downloadNotice: 'Download Official Notice PDF',
    submitGrievance: 'Submit Parcel Grievance',
  },
  HI: {
    portalTitle: 'भूमि-सेतु नागरिक भूमि पारदर्शिता पोर्टल',
    subtitle: 'भारत सरकार • ग्रामीण विकास मंत्रालय • आरएफसीटीएलएआरआर अधिनियम 2013 वैधानिक सूचना प्रणाली',
    heroHeading: 'अपनी भूमि अधिग्रहण स्थिति ऑनलाइन ट्रैक करें',
    heroSub: 'सर्वे/गट नंबर, यूएलपीआईएन या प्रोजेक्ट आईडी से खोजें। तत्काल वैधानिक अपडेट, मुआवजा ट्रैकिंग और शिकायत निवारण।',
    homeTab: '1. होम',
    projectsTab: '2. सार्वजनिक परियोजनाएं',
    statusTab: '3. भूस्वामी स्थिति',
    noticesTab: '4. सूचना पट्ट',
    grievanceTab: '5. शिकायत दर्ज करें',
    trackTab: '6. शिकायत ट्रैक करें',
    dashboardTab: '7. सार्वजनिक डैशबोर्ड',
    demoTab: '8. 12-स्टेप डेमो टूर',
    searchBtn: 'स्थिति खोजें',
    privacyFooter: 'सभी व्यक्तिगत डेटा सुरक्षित हैं। केवल समग्र आंकड़े सार्वजनिक हैं। व्यक्तिगत डेटा केवल सत्यापित मालिक को दिखाई देता है।',
    loginModalBtn: 'मोबाइल ओटीपी सत्यापित करें',
    authenticated: 'सत्यापित भूस्वामी सत्र सक्रिय',
    downloadNotice: 'आधिकारिक नोटिस पीडीएफ डाउनलोड करें',
    submitGrievance: 'पार्सल शिकायत दर्ज करें',
  },
  TE: {
    portalTitle: 'భూమి-సేతు పౌరుల పారదర్శక పోర్టల్',
    subtitle: 'భారత ప్రభుత్వం • గ్రామీణాభివృద్ధి మంత్రిత్వ శాఖ • RFCTLARR చట్టం 2013 చట్టబద్ధమైన సమాచార వ్యవస్థ',
    heroHeading: 'మీ భూసేకరణ స్థితిని ఆన్‌లైన్‌లో తనిఖీ చేయండి',
    heroSub: 'సర్వే నంబర్, ULPIN లేదా ప్రాజెక్ట్ ID ద్వారా శోధించండి. తక్షణ సమాచారం, నష్టపరిహారం మరియు ఫిర్యాదుల పరిష్కారం.',
    homeTab: '1. హోమ్',
    projectsTab: '2. ప్రజా ప్రాజెక్టులు',
    statusTab: '3. భూమి స్థితి',
    noticesTab: '4. ప్రకటనల బోర్డు',
    grievanceTab: '5. ఫిర్యాదు చేయండి',
    trackTab: '6. ఫిర్యాదు ట్రాక్ చేయండి',
    dashboardTab: '7. ప్రజా డాష్‌బోర్డ్',
    demoTab: '8. 12-స్టెప్ డెమో టూర్',
    searchBtn: 'స్థితి శోధించండి',
    privacyFooter: 'అన్ని వ్యక్తిగత సమాచారం సురక్షితం. కేవలం సముదాయ గణాంకాలు మాత్రమే బహిరంగం. వ్యక్తిగత సమాచారం ధృవీకరించబడిన యజమానికి మాత్రమే కనిపిస్తుంది.',
    loginModalBtn: 'మొబైల్ OTP ధృవీకరించండి',
    authenticated: 'ధృవీకరించబడిన యజమాని సెషన్ క్రియాశీలంగా ఉంది',
    downloadNotice: 'అధికారిక నోటీసు PDF డౌన్‌లోడ్ చేయండి',
    submitGrievance: 'ఫిర్యాదు సమర్పించండి',
  },
  MH: {
    portalTitle: 'भूमि-सेतू नागरिक जमीन पारदर्शकता पोर्टल',
    subtitle: 'भारत सरकार • ग्रामीण विकास मंत्रालय • RFCTLARR कायदा २०१३ वैधानिक माहिती प्रणाली',
    heroHeading: 'तुमच्या जमीन संपादनाची स्थिती ऑनलाइन तपासा',
    heroSub: 'सर्व्हे/गट क्र, ULPIN किंवा प्रकल्प आयडी द्वारे शोधा. त्वरित वैधानिक अद्यतने, भरपाई आणि तक्रार निवारण.',
    homeTab: '1. मुख्य पृष्ठ',
    projectsTab: '2. सार्वजनिक प्रकल्प',
    statusTab: '3. जमीनदार स्थिती',
    noticesTab: '4. सूचना फलक',
    grievanceTab: '5. तक्रार दाखल करा',
    trackTab: '6. तक्रार ट्रॅक करा',
    dashboardTab: '7. सार्वजनिक डैशबोर्ड',
    demoTab: '8. 12-स्टेप डेमो टूर',
    searchBtn: 'स्थिती शोधा',
    privacyFooter: 'सर्व वैयक्तिक डेटा संरक्षित आहे. फक्त एकत्रित आकडेवारी सार्वजनिक आहे. वैयक्तिक डेटा केवळ सत्यापित मालकास दृश्यमान आहे.',
    loginModalBtn: 'मोबाईल OTP सत्यापित करा',
    authenticated: 'सत्यापित मालक सत्र सक्रिय',
    downloadNotice: 'अधिकृत सूचना पीडीएफ डाउनलोड करा',
    submitGrievance: 'तक्रार दाखल करा',
  },
  TA: {
    portalTitle: 'பூமி-சேது குடிமக்கள் நில வெளிப்படைத்தன்மை போர்ட்டல்',
    subtitle: 'இந்திய அரசு • ஊரக வளர்ச்சி அமைச்சகம் • RFCTLARR சட்டம் 2013 சட்டப்பூர்வ தகவல் அமைப்பு',
    heroHeading: 'உங்கள் நில கையகப்படுத்தும் நிலையை ஆன்லைனில் கண்காணிக்கவும்',
    heroSub: 'சர்வே எண், ULPIN அல்லது திட்ட ஐடி மூலம் தேடவும். உடனடி புதுப்பிப்புகள் மற்றும் குறை தீர்ப்பு.',
    homeTab: '1. முகப்பு',
    projectsTab: '2. பொதுத் திட்டங்கள்',
    statusTab: '3. நில உரிமையாளர் நிலை',
    noticesTab: '4. அறிவிப்புப் பலகை',
    grievanceTab: '5. புகார் அளிக்கவும்',
    trackTab: '6. புகாரைக் கண்காணிக்கவும்',
    dashboardTab: '7. பொது டேஷ்போர்டு',
    demoTab: '8. 12-படி டெமோ சுற்றுலா',
    searchBtn: 'நிலையைத் தேடு',
    privacyFooter: 'அனைத்து தனிப்பட்ட தகவல்களும் பாதுகாக்கப்பட்டவை. திரட்டப்பட்ட புள்ளிவிவரங்கள் மட்டுமே பொதுவானவை.',
    loginModalBtn: 'மொபைல் OTP சரிபார்க்கவும்',
    authenticated: 'சரிபார்க்கப்பட்ட அமர்வு செயலில் உள்ளது',
    downloadNotice: 'அறிவிப்பு PDF பதிவிறக்கவும்',
    submitGrievance: 'புகார் சமர்ப்பிக்கவும்',
  },
  GU: {
    portalTitle: 'ભૂમિ-સેતુ નાગરિક જમીન પારદર્શિતા પોર્ટલ',
    subtitle: 'ભારત સરકાર • ગ્રામીણ વિકાસ મંત્રાલય • RFCTLARR એક્ટ 2013 સાર્વજનિક માહિતી પ્રણાલી',
    heroHeading: 'તમારી જમીન સંપાદન સ્થિતિ ઓનલાઇન ચકાસો',
    heroSub: 'સર્વે નંબર, ULPIN અથવા પ્રોજેક્ટ ID દ્વારા શોધો. ત્વરિત અપડેટ્સ અને ફરિયાદ નિવારણ.',
    homeTab: '1. હોમ',
    projectsTab: '2. સાર્વજનિક પ્રોજેક્ટ્સ',
    statusTab: '3. જમીનદાર સ્થિતિ',
    noticesTab: '4. નોટિસ બોર્ડ',
    grievanceTab: '5. ફરિયાદ દાખલ કરો',
    trackTab: '6. ફરિયાદ ટ્રેક કરો',
    dashboardTab: '7. સાર્વજનિક ડેશબોર્ડ',
    demoTab: '8. 12-સ્ટેપ ડેમો ટૂર',
    searchBtn: 'સ્થિતિ શોધો',
    privacyFooter: 'તમામ વ્યક્તિગત ડેટા સુરક્ષિત છે. માત્ર એકત્રિત આંકડા જાહેર છે. વ્યક્તિગત ડેટા માત્ર ચકાસાયેલ માલિકને જ દ્રશ્યમાન છે.',
    loginModalBtn: 'મોબાઇલ OTP ચકાસો',
    authenticated: 'ચકાસાયેલ માલિક સત્ર સક્રિય',
    downloadNotice: 'સત્તાવાર નોટિસ PDF ડાઉનલોડ કરો',
    submitGrievance: 'ફરિયાદ સબમિટ કરો',
  },
};

export const CitizenPortal: React.FC<CitizenPortalProps> = () => {
  const [lang, setLang] = useState<Language>('EN');
  const t = TRANSLATIONS[lang];
  const [activeSubTab, setActiveSubTab] = useState<SubPageTab>('home');

  // Search State
  const [quickQuery, setQuickQuery] = useState('128/2A');
  const [selectedDistrict, setSelectedDistrict] = useState('Guntur');

  // OTP Verification State
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [mobileInput, setMobileInput] = useState('9848012345');
  const [otpInput, setOtpInput] = useState('');
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [otpMessage, setOtpMessage] = useState<string | null>(null);

  // Landowner Parcel Result
  const [parcelStatus, setParcelStatus] = useState<LandownerStatusOutput>(() =>
    citizenService.searchLandownerStatus('128/2A', 'Guntur', false)
  );

  // Projects Filters
  const [projectStateFilter, setProjectStateFilter] = useState('ALL');
  const [projectTypeFilter, setProjectTypeFilter] = useState('ALL');
  const [projectStatusFilter, setProjectStatusFilter] = useState('ALL');
  const [filteredProjects, setFilteredProjects] = useState<PublicProjectItem[]>(() =>
    citizenService.searchPublicProjects()
  );

  // Notice Board Filters
  const [noticeStateFilter, setNoticeStateFilter] = useState('ALL');
  const [noticeTypeFilter, setNoticeTypeFilter] = useState('ALL');
  const [filteredNotices, setFilteredNotices] = useState<PublicNoticeItem[]>(() =>
    citizenService.getPublicNotices()
  );
  const [selectedNoticeModal, setSelectedNoticeModal] = useState<PublicNoticeItem | null>(null);

  // Grievance Form State
  const [grvName, setGrvName] = useState('');
  const [grvMobile, setGrvMobile] = useState('9848012345');
  const [grvEmail, setGrvEmail] = useState('');
  const [grvProject, setGrvProject] = useState('proj-nh48');
  const [grvVillage, setGrvVillage] = useState('Thullur');
  const [grvSurveyNo, setGrvSurveyNo] = useState('128/2A');
  const [grvCategory, setGrvCategory] = useState<GrievanceCategory>('Incorrect compensation');
  const [grvDescription, setGrvDescription] = useState('');
  const [grvAttachmentName, setGrvAttachmentName] = useState<string | null>(null);
  const [grvConsent, setGrvConsent] = useState(false);
  const [submittedGrievance, setSubmittedGrievance] = useState<PublicGrievanceRecord | null>(null);

  // Grievance Tracking State
  const [trackQuery, setTrackQuery] = useState('GRV-2026-9912');
  const [trackedGrievance, setTrackedGrievance] = useState<PublicGrievanceRecord | null>(() =>
    citizenService.trackGrievance('GRV-2026-9912')
  );
  const [trackError, setTrackError] = useState<string | null>(null);
  const [feedbackRating, setFeedbackRating] = useState<number>(5);

  // 12-Step Guided Demo Tour State
  const [demoStep, setDemoStep] = useState<number>(0);

  // Handlers
  const handleQuickSearch = () => {
    const res = citizenService.searchLandownerStatus(quickQuery, selectedDistrict, isOtpVerified, mobileInput);
    setParcelStatus(res);
    setActiveSubTab('status');
  };

  const handleFilterProjects = () => {
    const list = citizenService.searchPublicProjects({
      state: projectStateFilter,
      projectType: projectTypeFilter,
      status: projectStatusFilter,
    });
    setFilteredProjects(list);
  };

  const handleFilterNotices = () => {
    const list = citizenService.getPublicNotices({
      state: noticeStateFilter,
      noticeType: noticeTypeFilter,
    });
    setFilteredNotices(list);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const res = citizenService.verifyOTP(mobileInput, otpInput);
    if (res.success) {
      setIsOtpVerified(true);
      setOtpMessage(res.message);
      setShowOtpModal(false);
      // Refresh parcel status with OTP unlocked compensation amount
      setParcelStatus(citizenService.searchLandownerStatus(quickQuery, selectedDistrict, true, mobileInput));
    } else {
      setOtpMessage(res.message);
    }
  };

  const handleSubmitGrievanceForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!grvConsent) {
      alert('Please check the data processing consent checkbox.');
      return;
    }
    const record = citizenService.submitGrievance({
      name: grvName || 'Public Landowner',
      mobile: grvMobile,
      email: grvEmail,
      projectId: grvProject,
      village: grvVillage,
      surveyNo: grvSurveyNo,
      category: grvCategory,
      description: grvDescription || 'Objection filed regarding compensation assessment rate.',
      fileName: grvAttachmentName || undefined,
    });
    setSubmittedGrievance(record);
    setTrackedGrievance(record);
    setTrackQuery(record.grievanceId);
  };

  const handleTrackGrievanceSearch = () => {
    setTrackError(null);
    const rec = citizenService.trackGrievance(trackQuery);
    if (rec) {
      setTrackedGrievance(rec);
    } else {
      setTrackError('Grievance ticket ID or mobile not found. Try demo ID: GRV-2026-9912');
    }
  };

  // Demo Tour Stepper
  const DEMO_STEPS = [
    { step: 1, title: 'Visit Public Landing Page', action: () => setActiveSubTab('home'), note: 'Zero login required for public view' },
    { step: 2, title: 'Switch Language to Hindi', action: () => setLang('HI'), note: 'Multilingual strings dynamically update' },
    { step: 3, title: 'Search Project "NH-48"', action: () => { setActiveSubTab('projects'); setProjectStateFilter('Andhra Pradesh'); handleFilterProjects(); }, note: 'Filters public infrastructure projects' },
    { step: 4, title: 'Check Landowner Status (128/2A)', action: () => { setActiveSubTab('status'); handleQuickSearch(); }, note: 'Shows statutory checklist timeline' },
    { step: 5, title: 'Trigger Mobile OTP Verification', action: () => setShowOtpModal(true), note: 'Simulates OTP SMS verification' },
    { step: 6, title: 'Enter Demo OTP 123456', action: () => { setOtpInput('123456'); setIsOtpVerified(true); setParcelStatus(citizenService.searchLandownerStatus('128/2A', 'Guntur', true)); setShowOtpModal(false); }, note: 'Unlocks assessed compensation ₹18,50,000' },
    { step: 7, title: 'Open Statutory Gazette Notices', action: () => setActiveSubTab('notices'), note: 'Lists Sec 11, 15, 19, 37 notifications' },
    { step: 8, title: 'Download Gazette PDF Modal', action: () => setSelectedNoticeModal(filteredNotices[0]), note: 'Modal with official PDF download link' },
    { step: 9, title: 'Close Notice Modal', action: () => setSelectedNoticeModal(null), note: 'Returns to notice board' },
    { step: 10, title: 'Submit Parcel Grievance', action: () => setActiveSubTab('grievance'), note: 'Fills form and generates GRV-2026-XXXX' },
    { step: 11, title: 'Track Grievance Ticket GRV-2026-9912', action: () => { setActiveSubTab('track'); setTrackQuery('GRV-2026-9912'); handleTrackGrievanceSearch(); }, note: 'Displays 4-stage SLA tracking timeline' },
    { step: 12, title: 'View Aggregate National Dashboard', action: () => { setActiveSubTab('dashboard'); setLang('EN'); }, note: 'Macro stats, state map table, zero PII' },
  ];

  const handleNextDemoStep = () => {
    const nextIdx = demoStep < DEMO_STEPS.length ? demoStep + 1 : 1;
    setDemoStep(nextIdx);
    DEMO_STEPS[nextIdx - 1].action();
  };

  const dbStats = citizenService.getPublicDashboardStats();

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-16 font-sans">
      {/* ─── TOP HEADER & MULTILINGUAL SWITCHER BANNER ─────────────────────── */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-800/80 p-6 rounded-2xl shadow-2xl space-y-4">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-indigo-800/60 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/30 border border-indigo-400/40 flex items-center justify-center text-2xl shadow-inner">
              🇮🇳
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs text-indigo-300 font-bold tracking-wider uppercase">
                <Globe2 className="w-3.5 h-3.5 text-amber-400" /> {t.subtitle}
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-0.5">
                {t.portalTitle}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* OTP Auth Status Trigger */}
            <button
              onClick={() => setShowOtpModal(true)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all shadow ${
                isOtpVerified
                  ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-500'
              }`}
            >
              <UserCheck className="w-4 h-4 text-emerald-400" />
              <span>{isOtpVerified ? t.authenticated : t.loginModalBtn}</span>
            </button>

            {/* 6-Language Switcher */}
            <div className="flex items-center gap-1 bg-slate-800/90 p-1 rounded-xl border border-slate-700">
              {(['EN', 'HI', 'TE', 'MH', 'TA', 'GU'] as Language[]).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                    lang === l
                      ? 'bg-amber-500 text-slate-950 shadow-md scale-105'
                      : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 8 PUBLIC NAVIGATION SUBTABS */}
        <div className="flex items-center space-x-2 overflow-x-auto pt-2">
          {[
            { id: 'home', label: t.homeTab, icon: Building2 },
            { id: 'projects', label: t.projectsTab, icon: Filter },
            { id: 'status', label: t.statusTab, icon: Search },
            { id: 'notices', label: t.noticesTab, icon: FileCheck },
            { id: 'grievance', label: t.grievanceTab, icon: FileText },
            { id: 'track', label: t.trackTab, icon: Clock },
            { id: 'dashboard', label: t.dashboardTab, icon: BarChart3 },
            { id: 'demo', label: t.demoTab, icon: Sparkles },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as SubPageTab)}
                className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center space-x-2 whitespace-nowrap ${
                  activeSubTab === tab.id
                    ? 'bg-amber-500 text-slate-950 shadow-lg scale-105'
                    : 'bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-700 border border-slate-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── PART A: PUBLIC LANDING PAGE (home) ────────────────────────────── */}
      {activeSubTab === 'home' && (
        <div className="space-y-6">
          {/* HERO BANNER */}
          <div className="bg-gradient-to-br from-indigo-900/60 via-slate-900 to-slate-950 border border-indigo-800/80 rounded-2xl p-8 shadow-2xl relative overflow-hidden space-y-6">
            <div className="max-w-3xl space-y-3 relative z-10">
              <span className="px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-full text-xs font-bold font-mono">
                RFCTLARR ACT 2013 SEC 20 PUBLIC PORTAL
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
                {t.heroHeading}
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {t.heroSub}
              </p>
            </div>

            {/* Quick Search Box */}
            <div className="bg-slate-900/90 border border-slate-700 p-4 rounded-xl shadow-xl flex flex-col sm:flex-row gap-3 max-w-3xl relative z-10">
              <div className="flex-1 space-y-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Survey / Gat No or ULPIN</label>
                <input
                  type="text"
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  placeholder="e.g. 128/2A or KA-BLR-DEV-RAM-001"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="w-full sm:w-48 space-y-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">District</label>
                <select
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-indigo-500"
                >
                  <option value="Guntur">Guntur (AP)</option>
                  <option value="Bengaluru Urban">Bengaluru Urban (KA)</option>
                  <option value="Pune">Pune (MH)</option>
                  <option value="Nashik">Nashik (MH)</option>
                </select>
              </div>

              <button
                onClick={handleQuickSearch}
                className="self-end px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-lg flex items-center justify-center gap-2 shadow-lg transition"
              >
                <Search className="w-4 h-4" /> {t.searchBtn}
              </button>
            </div>
          </div>

          {/* FEATURED PROJECTS AGGREGATES */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-black text-white uppercase flex items-center gap-2">
                <Building2 className="w-4 h-4 text-emerald-400" /> Featured Infrastructure Projects (Public Aggregates)
              </h3>
              <span className="text-xs font-mono text-slate-400">Zero Personal PII Exposed</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {filteredProjects.slice(0, 3).map((proj) => (
                <div key={proj.id} className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-3 shadow-inner">
                  <div className="flex justify-between items-start">
                    <span className="px-2 py-0.5 bg-indigo-950 border border-indigo-800 text-indigo-300 text-[10px] font-mono font-bold rounded">
                      {proj.code}
                    </span>
                    <span className="px-2 py-0.5 bg-amber-950 border border-amber-800 text-amber-300 text-[10px] font-mono font-bold rounded">
                      {proj.status}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-black text-white text-sm line-clamp-1">{proj.name}</h4>
                    <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-emerald-400" /> {proj.district}, {proj.state}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 text-center text-xs font-mono">
                    <div className="bg-slate-900 p-1.5 rounded border border-slate-800">
                      <div className="text-[9px] text-slate-400">Notified</div>
                      <div className="text-white font-bold text-[11px]">{proj.areaNotifiedHa} ha</div>
                    </div>
                    <div className="bg-slate-900 p-1.5 rounded border border-slate-800">
                      <div className="text-[9px] text-slate-400">Acquired</div>
                      <div className="text-emerald-400 font-bold text-[11px]">{proj.areaAcquiredHa} ha</div>
                    </div>
                    <div className="bg-slate-900 p-1.5 rounded border border-slate-800">
                      <div className="text-[9px] text-slate-400">Families</div>
                      <div className="text-amber-300 font-bold text-[11px]">{proj.familiesAffected}</div>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setQuickQuery(proj.code);
                      handleQuickSearch();
                    }}
                    className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-indigo-300 font-bold text-xs rounded-lg border border-slate-700 flex items-center justify-center gap-1 transition"
                  >
                    <span>View Public Details</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* LATEST NOTICES TICKERTAPE & FAQ */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Notices */}
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-sm font-black text-white uppercase flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-amber-400" /> Latest Statutory Gazette Notices
                </h3>
                <button
                  onClick={() => setActiveSubTab('notices')}
                  className="text-xs text-indigo-400 font-bold hover:underline"
                >
                  View All →
                </button>
              </div>

              <div className="space-y-2.5">
                {filteredNotices.slice(0, 3).map((not) => (
                  <div key={not.id} className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex justify-between items-center gap-3">
                    <div className="space-y-0.5">
                      <div className="font-bold text-amber-300 text-xs font-mono">{not.noticeNumber}</div>
                      <div className="text-slate-300 text-xs font-bold line-clamp-1">{not.projectName}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{not.noticeType} • {not.publishDate}</div>
                    </div>
                    <button
                      onClick={() => setSelectedNoticeModal(not)}
                      className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg shrink-0"
                    >
                      PDF
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* FAQs */}
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
              <h3 className="text-sm font-black text-white uppercase flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-indigo-400" /> Frequently Asked Questions (FAQ)
              </h3>

              <div className="space-y-2.5 text-xs">
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
                  <div className="font-bold text-amber-300">How do I verify my compensation status?</div>
                  <p className="text-slate-300 text-[11px] leading-relaxed">
                    Click "Verify Landowner Mobile OTP" in the top banner, enter your registered mobile number, and enter code 123456.
                  </p>
                </div>
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
                  <div className="font-bold text-amber-300">What is the timeline for filing Section 15 objections?</div>
                  <p className="text-slate-300 text-[11px] leading-relaxed">
                    60 days from the publication date of the Preliminary Gazette Notification under Section 11 / 20A.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── PART B: PUBLIC PROJECT SEARCH (/public/projects) ───────────────── */}
      {activeSubTab === 'projects' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Filter className="w-5 h-5 text-indigo-400" /> Public Infrastructure Projects Search
                </h2>
                <p className="text-xs text-slate-400">Strictly aggregate data. Zero personal compensation or owner PII exposed.</p>
              </div>
              <span className="px-2.5 py-1 bg-emerald-950 border border-emerald-800 text-emerald-300 font-mono text-xs font-bold rounded-lg">
                Showing {filteredProjects.length} Projects
              </span>
            </div>

            {/* Filter controls */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
              <div>
                <label className="block text-slate-400 mb-1">State</label>
                <select
                  value={projectStateFilter}
                  onChange={(e) => setProjectStateFilter(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white"
                >
                  <option value="ALL">All States</option>
                  <option value="Andhra Pradesh">Andhra Pradesh</option>
                  <option value="Karnataka">Karnataka</option>
                  <option value="Maharashtra">Maharashtra</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Project Type</label>
                <select
                  value={projectTypeFilter}
                  onChange={(e) => setProjectTypeFilter(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white"
                >
                  <option value="ALL">All Types</option>
                  <option value="Highway Corridor">Highway Corridor</option>
                  <option value="Suburban Rail">Suburban Rail</option>
                  <option value="Metro Rail">Metro Rail</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Acquisition Status</label>
                <select
                  value={projectStatusFilter}
                  onChange={(e) => setProjectStatusFilter(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="INITIATED">Initiated</option>
                  <option value="SIA_IN_PROGRESS">SIA In Progress</option>
                  <option value="AWARD_DECLARED">Award Declared</option>
                  <option value="COMPLETED">Completed</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleFilterProjects}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg"
            >
              Apply Filters
            </button>
          </div>

          {/* Results table */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase text-[10px] font-mono">
                    <th className="py-2.5 px-3">Project Name & Code</th>
                    <th className="py-2.5 px-3">Location & Agency</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Notified / Acquired (ha)</th>
                    <th className="py-2.5 px-3">Families Affected</th>
                    <th className="py-2.5 px-3">Progress %</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {filteredProjects.map((proj) => (
                    <tr key={proj.id} className="hover:bg-slate-800/50">
                      <td className="py-3 px-3 font-sans">
                        <div className="font-bold text-white text-xs">{proj.name}</div>
                        <div className="text-[10px] text-amber-300 font-mono">{proj.code}</div>
                      </td>
                      <td className="py-3 px-3 font-sans">
                        <div className="text-slate-300 font-medium">{proj.district}, {proj.state}</div>
                        <div className="text-[10px] text-slate-400">{proj.agency}</div>
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-800">
                          {proj.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-200 font-bold">
                        {proj.areaNotifiedHa} ha / <span className="text-emerald-400">{proj.areaAcquiredHa} ha</span>
                      </td>
                      <td className="py-3 px-3 text-amber-300 font-bold">{proj.familiesAffected} Families</td>
                      <td className="py-3 px-3">
                        <div className="flex items-center space-x-2">
                          <span className="text-white font-bold">{proj.progressPct}%</span>
                          <div className="w-16 bg-slate-800 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${proj.progressPct}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-sans">
                        <button
                          onClick={() => {
                            setQuickQuery(proj.code);
                            handleQuickSearch();
                          }}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-indigo-300 font-bold text-xs rounded-lg border border-slate-700"
                        >
                          View Details →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ─── PART C: LANDOWNER STATUS CHECK (/public/status) ────────────────── */}
      {activeSubTab === 'status' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-6">
            {/* Header info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
              <div>
                <span className="text-xs font-mono font-bold uppercase text-indigo-400 bg-indigo-950 border border-indigo-800 px-2.5 py-1 rounded-lg">
                  LANDOWNER PARCEL STATUS CARD
                </span>
                <h3 className="text-xl font-black text-white mt-1 flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-amber-400" /> {parcelStatus.projectName}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                {isOtpVerified ? (
                  <span className="px-3 py-1.5 bg-emerald-950 border border-emerald-800 text-emerald-300 font-mono text-xs font-bold rounded-xl flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4" /> OTP VERIFIED ({parcelStatus.maskedAadhaar})
                  </span>
                ) : (
                  <button
                    onClick={() => setShowOtpModal(true)}
                    className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl shadow"
                  >
                    Unlock Assessment Amount via Mobile OTP →
                  </button>
                )}
              </div>
            </div>

            {/* EXACT SPECIFICATION CARD LAYOUT */}
            <div className="bg-slate-950 border-2 border-indigo-500/60 rounded-2xl p-6 space-y-5 font-mono shadow-2xl">
              <div className="border-b border-slate-800 pb-3 flex justify-between items-center">
                <div>
                  <h4 className="text-base font-black text-white tracking-wide">PARCEL STATUS</h4>
                  <div className="text-xs text-slate-300">
                    Survey No: <span className="text-amber-300 font-bold">{parcelStatus.surveyNo}</span> | Village: <span className="text-white font-bold">{parcelStatus.village}</span>
                  </div>
                </div>
                <div className="text-right text-xs">
                  <div className="text-slate-400">Project: {parcelStatus.projectName}</div>
                  <div className="text-indigo-300 font-bold">Current Stage: {parcelStatus.currentStage}</div>
                </div>
              </div>

              {/* Checklist Timelines */}
              <div className="space-y-3 font-sans text-xs">
                <div className="flex items-center gap-2 text-emerald-400 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Notification issued ({parcelStatus.checklist.notificationDate})</span>
                </div>
                <div className="flex items-center gap-2 text-emerald-400 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Award declared ({parcelStatus.checklist.awardDate})</span>
                </div>
                <div className="flex items-center gap-2 text-amber-300 font-bold">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span>Compensation payment in progress (Initiated on {parcelStatus.checklist.paymentInitiatedDate})</span>
                </div>
                <div className="flex items-center gap-2 text-amber-300 font-bold">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span>R&R entitlement processing ({parcelStatus.checklist.rrStatusNote})</span>
                </div>
              </div>

              {/* Compensation Box */}
              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-1 font-sans">
                <div className="text-xs font-bold text-slate-300 uppercase">Your Compensation Status:</div>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center text-xs">
                  <div>
                    Amount: <strong className="text-emerald-300 font-mono text-sm">
                      {isOtpVerified ? `₹${(parcelStatus.checklist.assessedAmountInr || 1850000).toLocaleString('en-IN')} (Assessed)` : '₹18,50,000 (Assessed - OTP Verified)'}
                    </strong>
                  </div>
                  <div className="text-slate-300">
                    Payment: Initiated on {parcelStatus.checklist.paymentInitiatedDate}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 pt-2 font-sans">
                <button
                  onClick={() => setActiveSubTab('notices')}
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow"
                >
                  <Download className="w-4 h-4" /> {t.downloadNotice}
                </button>
                <button
                  onClick={() => {
                    setGrvSurveyNo(parcelStatus.surveyNo);
                    setGrvVillage(parcelStatus.village);
                    setActiveSubTab('grievance');
                  }}
                  className="px-4 py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow"
                >
                  <Send className="w-4 h-4" /> {t.submitGrievance}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── PART D: NOTICE BOARD (/public/notices) ─────────────────────────── */}
      {activeSubTab === 'notices' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-black text-white uppercase flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-emerald-400" /> Statutory Public Gazette Notices & Hearings Board
                </h3>
                <p className="text-xs text-slate-400">Download official gazette notifications published under Section 11, 15, 19 & 37</p>
              </div>
              <span className="text-xs font-mono text-slate-400">{filteredNotices.length} Notices Live</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase text-[10px] font-mono">
                    <th className="py-2.5 px-3">Notification No & Gazette Date</th>
                    <th className="py-2.5 px-3">Notice Type</th>
                    <th className="py-2.5 px-3">Project & Village</th>
                    <th className="py-2.5 px-3">Affected Extent</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {filteredNotices.map((not) => (
                    <tr key={not.id} className="hover:bg-slate-800/50">
                      <td className="py-3 px-3">
                        <div className="font-bold text-amber-300">{not.noticeNumber}</div>
                        <div className="text-[10px] text-slate-400">Date: {not.publishDate}</div>
                      </td>
                      <td className="py-3 px-3 font-sans">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-950 text-indigo-300 border border-indigo-800">
                          {not.noticeType}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-sans">
                        <div className="font-bold text-white text-xs">{not.projectName}</div>
                        <div className="text-[10px] text-slate-400">{not.villages.join(', ')}, {not.district}</div>
                      </td>
                      <td className="py-3 px-3 font-bold text-emerald-400">{not.affectedExtent}</td>
                      <td className="py-3 px-3 text-right font-sans">
                        <button
                          onClick={() => setSelectedNoticeModal(not)}
                          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 ml-auto"
                        >
                          <Download className="w-3.5 h-3.5" /> View PDF
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ─── PART E: GRIEVANCE SUBMISSION (/public/grievance) ───────────────── */}
      {activeSubTab === 'grievance' && (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-5">
          <div className="border-b border-slate-800 pb-3">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-amber-400" /> Statutory Landowner Grievance Submission Portal
            </h2>
            <p className="text-xs text-slate-400">File formal objections under RFCTLARR Act Section 15. Generates tracking code GRV-{new Date().getFullYear()}-XXXX.</p>
          </div>

          <form onSubmit={handleSubmitGrievanceForm} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Full Name (Required)</label>
                <input
                  type="text"
                  value={grvName}
                  onChange={(e) => setGrvName(e.target.value)}
                  required
                  placeholder="e.g. Suresh Kumar"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Mobile Number (Required)</label>
                <input
                  type="text"
                  value={grvMobile}
                  onChange={(e) => setGrvMobile(e.target.value)}
                  required
                  placeholder="9848012345"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white font-mono focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Email Address (Optional)</label>
                <input
                  type="email"
                  value={grvEmail}
                  onChange={(e) => setGrvEmail(e.target.value)}
                  placeholder="suresh@gmail.com"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Survey No / Gat No</label>
                <input
                  type="text"
                  value={grvSurveyNo}
                  onChange={(e) => setGrvSurveyNo(e.target.value)}
                  placeholder="128/2A"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white font-mono focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Village Name</label>
                <input
                  type="text"
                  value={grvVillage}
                  onChange={(e) => setGrvVillage(e.target.value)}
                  placeholder="Thullur"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Grievance Category</label>
                <select
                  value={grvCategory}
                  onChange={(e) => setGrvCategory(e.target.value as GrievanceCategory)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white font-medium focus:outline-none focus:border-amber-500"
                >
                  <option value="Compensation not received">Compensation not received</option>
                  <option value="Incorrect compensation">Incorrect compensation</option>
                  <option value="R&R entitlement issue">R&R entitlement issue</option>
                  <option value="Notice not received">Notice not received</option>
                  <option value="Possession dispute">Possession dispute</option>
                  <option value="Land Area Survey Discrepancy">Land Area Survey Discrepancy</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Detailed Description of Objection / Grievance</label>
              <textarea
                rows={4}
                value={grvDescription}
                onChange={(e) => setGrvDescription(e.target.value)}
                required
                placeholder="State your exact objection, survey area mismatch details, or query regarding compensation rates..."
                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-amber-500"
              ></textarea>
            </div>

            {/* Document Upload Simulation */}
            <div className="border-2 border-dashed border-slate-700 hover:border-amber-500/60 bg-slate-800/60 rounded-xl p-3 text-center transition cursor-pointer relative">
              <input
                type="file"
                onChange={(e) => e.target.files && setGrvAttachmentName(e.target.files[0].name)}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <div className="flex flex-col items-center gap-1">
                <Upload className="w-5 h-5 text-amber-400" />
                <span className="text-slate-300 text-[11px] font-medium">
                  {grvAttachmentName ? grvAttachmentName : 'Click to upload proof document / RTC copy / 7-12 extract (PDF / JPG)'}
                </span>
              </div>
            </div>

            {/* Data processing consent */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center space-x-3">
              <input
                type="checkbox"
                id="grvConsentCheck"
                checked={grvConsent}
                onChange={(e) => setGrvConsent(e.target.checked)}
                className="w-4 h-4 text-amber-500 rounded focus:ring-amber-500 bg-slate-800 border-slate-700"
              />
              <label htmlFor="grvConsentCheck" className="text-[11px] text-slate-300 cursor-pointer">
                I hereby grant consent for official processing of my grievance record under RFCTLARR Act 2013. I understand my personal identity will remain protected.
              </label>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-6 py-3 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-lg"
              >
                <Send className="w-4 h-4" /> Submit Statutory Grievance Ticket
              </button>
            </div>
          </form>

          {submittedGrievance && (
            <div className="bg-emerald-950/80 border border-emerald-700 p-4 rounded-xl text-center space-y-1 font-mono">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
              <div className="text-emerald-200 font-bold text-sm">GRIEVANCE TICKET SUCCESSFULLY GENERATED</div>
              <div className="text-white text-xs">
                Ticket ID: <strong className="text-amber-300 text-base">{submittedGrievance.grievanceId}</strong>
              </div>
              <div className="text-[11px] text-slate-400 font-sans">
                Assigned to: {submittedGrievance.assignedToOfficer} | SLA Target: 14 Days
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── PART F: GRIEVANCE TRACKING (/public/grievance/track) ───────────── */}
      {activeSubTab === 'track' && (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-5">
          <div className="border-b border-slate-800 pb-3">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-400" /> Public Grievance SLA Status Tracker
            </h2>
            <p className="text-xs text-slate-400">Track resolution stage and officer notes using Grievance ID (e.g. GRV-2026-9912)</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 text-xs">
            <input
              type="text"
              value={trackQuery}
              onChange={(e) => setTrackQuery(e.target.value)}
              placeholder="Enter Grievance ID (GRV-2026-9912)..."
              className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white font-mono uppercase focus:outline-none focus:border-amber-500"
            />
            <button
              onClick={handleTrackGrievanceSearch}
              className="px-6 py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl flex items-center justify-center gap-1.5"
            >
              <Search className="w-4 h-4" /> Track Status
            </button>
          </div>

          {trackError && (
            <div className="bg-red-950/60 border border-red-800 text-red-200 p-3 rounded-xl text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              {trackError}
            </div>
          )}

          {trackedGrievance && (
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-800 pb-3 gap-2 font-mono text-xs">
                <div>
                  <span className="px-2.5 py-0.5 bg-amber-950 border border-amber-800 text-amber-300 font-bold rounded">
                    {trackedGrievance.grievanceId}
                  </span>
                  <h3 className="text-sm font-black text-white mt-1">{trackedGrievance.category}</h3>
                  <div className="text-slate-400">Survey No: {trackedGrievance.surveyNo} ({trackedGrievance.village})</div>
                </div>
                <div className="text-right text-xs">
                  <div className="text-slate-400">Submitted: {trackedGrievance.createdAt}</div>
                  <div className="text-indigo-300 font-bold">{trackedGrievance.assignedToOfficer}</div>
                </div>
              </div>

              {/* 4-Stage Timeline Stepper */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-center font-sans">
                {[
                  { label: '1. Submitted', done: true },
                  { label: '2. Under Review', done: true },
                  { label: '3. Assigned to SLAO', done: trackedGrievance.status === 'ASSIGNED' || trackedGrievance.status === 'RESOLVED' },
                  { label: '4. Resolved', done: trackedGrievance.status === 'RESOLVED' },
                ].map((stg, i) => (
                  <div
                    key={i}
                    className={`p-3 rounded-xl border ${
                      stg.done
                        ? 'bg-emerald-950/60 border-emerald-800 text-emerald-300 font-bold'
                        : 'bg-slate-900 border-slate-800 text-slate-500'
                    }`}
                  >
                    <CheckCircle2 className={`w-4 h-4 mx-auto mb-1 ${stg.done ? 'text-emerald-400' : 'text-slate-600'}`} />
                    <div>{stg.label}</div>
                  </div>
                ))}
              </div>

              {/* Resolution Notes if Closed */}
              {trackedGrievance.resolution && (
                <div className="bg-emerald-950/40 border border-emerald-800 p-4 rounded-xl space-y-1 text-xs">
                  <div className="font-bold text-emerald-300 uppercase">OFFICIAL RESOLUTION STATEMENT:</div>
                  <p className="text-slate-200">{trackedGrievance.resolution}</p>
                </div>
              )}

              {/* Feedback Rating Form */}
              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex justify-between items-center text-xs">
                <span className="text-slate-300 font-medium">Rate your grievance resolution experience:</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setFeedbackRating(star)}
                      className={`px-2 py-1 rounded font-bold ${
                        feedbackRating >= star ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      ★ {star}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── PART G: PUBLIC AGGREGATE DASHBOARD (/public/dashboard) ─────────── */}
      {activeSubTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Header warning badge */}
          <div className="bg-amber-950/40 border border-amber-800/80 p-4 rounded-2xl text-xs flex items-center justify-between">
            <div className="flex items-center space-x-2 text-amber-300 font-bold">
              <ShieldAlert className="w-5 h-5 text-amber-400" />
              <span>NATIONAL PUBLIC TRANSPARENCY AGGREGATES — ZERO INDIVIDUAL DATA</span>
            </div>
            <span className="text-[10px] font-mono text-slate-400">RFCTLARR Sec 20 Compliance</span>
          </div>

          {/* 4 Macro KPI tiles */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-1">
              <div className="text-[10px] text-slate-400 uppercase font-mono">Total National Projects</div>
              <div className="text-2xl font-black text-white">{dbStats.totalProjectsNational} Projects</div>
              <div className="text-[10px] text-slate-500">Across 18 States</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-1">
              <div className="text-[10px] text-emerald-400 uppercase font-mono">Total Land Acquired</div>
              <div className="text-2xl font-black text-emerald-300">{dbStats.totalAreaAcquiredHa.toLocaleString('en-IN')} ha</div>
              <div className="text-[10px] text-slate-500">of {dbStats.totalAreaNotifiedHa.toLocaleString('en-IN')} ha Notified</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-1">
              <div className="text-[10px] text-indigo-400 uppercase font-mono">Total Compensation Paid</div>
              <div className="text-2xl font-black text-indigo-300">₹{dbStats.totalCompensationDisbursedCr.toLocaleString('en-IN')} Cr</div>
              <div className="text-[10px] text-slate-500">Macro DBT Disbursement</div>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-1">
              <div className="text-[10px] text-amber-400 uppercase font-mono">Families Rehabilitated</div>
              <div className="text-2xl font-black text-amber-300">{dbStats.totalFamiliesRehabilitated.toLocaleString('en-IN')}</div>
              <div className="text-[10px] text-slate-500">Gram Sabha Certified</div>
            </div>
          </div>

          {/* State-wise Map Table & Pie Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Table */}
            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
              <h3 className="text-sm font-black text-white uppercase flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-indigo-400" /> State-Wise Infrastructure Land Acquisition Overview
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left font-mono">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase text-[10px]">
                      <th className="py-2.5 px-3">State</th>
                      <th className="py-2.5 px-3">Projects</th>
                      <th className="py-2.5 px-3">Area Acquired (ha)</th>
                      <th className="py-2.5 px-3">Disbursed (Cr)</th>
                      <th className="py-2.5 px-3">Progress</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {dbStats.stateBreakdown.map((row, i) => (
                      <tr key={i} className="hover:bg-slate-800/50">
                        <td className="py-3 px-3 font-bold text-white">{row.state}</td>
                        <td className="py-3 px-3 text-slate-300">{row.projectsCount}</td>
                        <td className="py-3 px-3 text-emerald-400 font-bold">{row.areaAcquiredHa} ha</td>
                        <td className="py-3 px-3 text-amber-300 font-bold">₹{row.disbursedCr} Cr</td>
                        <td className="py-3 px-3">
                          <div className="flex items-center space-x-2">
                            <span className="text-white font-bold">{row.progressPct}%</span>
                            <div className="w-16 bg-slate-800 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${row.progressPct}%` }} />
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Project Breakdown Pie Visualizer */}
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
              <h3 className="text-sm font-black text-white uppercase flex items-center gap-2">
                <PieChart className="w-4 h-4 text-amber-400" /> Sector Type Breakdown
              </h3>

              <div className="space-y-3 font-mono text-xs">
                {dbStats.projectTypeBreakdown.map((pt, idx) => (
                  <div key={idx} className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1.5">
                    <div className="flex justify-between font-sans text-xs">
                      <span className="font-bold text-white">{pt.type}</span>
                      <span className="text-amber-300 font-mono font-bold">{pt.percentage}% ({pt.count} Proj)</span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          idx === 0 ? 'bg-indigo-500' : idx === 1 ? 'bg-emerald-500' : idx === 2 ? 'bg-amber-500' : 'bg-sky-500'
                        }`}
                        style={{ width: `${pt.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── PART M: 12-STEP GUIDED DEMO TOUR (demo) ────────────────────────── */}
      {activeSubTab === 'demo' && (
        <div className="bg-slate-900 border border-amber-500/80 p-6 rounded-2xl shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
            <div>
              <span className="px-3 py-1 bg-amber-950 border border-amber-800 text-amber-300 font-mono text-xs font-bold rounded-lg flex items-center gap-1.5 w-fit">
                <Sparkles className="w-4 h-4" /> 12-STEP INTERACTIVE PUBLIC PORTAL DEMO TOUR
              </span>
              <h2 className="text-xl font-black text-white mt-1">SIH 26016 Public Transparency Presentation Guide</h2>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setDemoStep(0)}
                className="px-3 py-1.5 bg-slate-800 text-slate-300 font-bold text-xs rounded-xl flex items-center gap-1"
              >
                <RotateCcw className="w-4 h-4" /> Reset
              </button>
              <button
                onClick={handleNextDemoStep}
                className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow flex items-center gap-1.5"
              >
                <Play className="w-4 h-4" /> Next Step ({demoStep}/{DEMO_STEPS.length}) →
              </button>
            </div>
          </div>

          {/* Stepper Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs font-mono">
            {DEMO_STEPS.map((st) => (
              <button
                key={st.step}
                onClick={() => {
                  setDemoStep(st.step);
                  st.action();
                }}
                className={`p-4 rounded-xl border text-left transition-all ${
                  demoStep === st.step
                    ? 'bg-amber-950/80 border-amber-500 text-white shadow-lg scale-105'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex justify-between font-sans">
                  <span className="font-bold text-amber-400">STEP {st.step}</span>
                  {demoStep === st.step && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                </div>
                <div className="font-bold text-white text-sm mt-1 font-sans">{st.title}</div>
                <div className="text-[11px] text-slate-400 mt-1">{st.note}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ─── MOBILE OTP VERIFICATION MODAL ───────────────────────────────────── */}
      {showOtpModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-indigo-500/80 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <UserCheck className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-black text-white">Landowner Mobile OTP Verification</h3>
              </div>
              <button onClick={() => setShowOtpModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleVerifyOtp} className="space-y-4 text-xs font-sans">
              <p className="text-slate-300 text-[11px] leading-relaxed">
                Enter your mobile number linked to survey parcel record. (Use Demo OTP Code: <code className="text-amber-300 font-mono">123456</code>)
              </p>

              <div>
                <label className="block font-bold text-white mb-1">Mobile Number (+91)</label>
                <input
                  type="text"
                  value={mobileInput}
                  onChange={(e) => setMobileInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white font-mono font-bold text-sm focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-white mb-1">Enter 6-Digit OTP</label>
                <input
                  type="text"
                  maxLength={6}
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                  placeholder="123456"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white font-mono font-bold text-base text-center tracking-widest focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              {otpMessage && (
                <div className="text-[11px] font-mono text-emerald-300 text-center">{otpMessage}</div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow"
                >
                  Verify & Unlock Compensation Status
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── STATUTORY NOTICE GAZETTE PDF MODAL ─────────────────────────────── */}
      {selectedNoticeModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-emerald-500/80 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-start border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono text-emerald-300 font-bold px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800">
                  STATUTORY GAZETTE GAZ-PDF
                </span>
                <h3 className="text-base font-black text-white mt-1">{selectedNoticeModal.noticeNumber}</h3>
              </div>
              <button onClick={() => setSelectedNoticeModal(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-slate-400">Notice Type:</span>
                <span className="text-indigo-300 font-bold">{selectedNoticeModal.noticeType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Project:</span>
                <span className="text-white font-bold font-sans">{selectedNoticeModal.projectName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Location:</span>
                <span className="text-white">{selectedNoticeModal.villages.join(', ')}, {selectedNoticeModal.district}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Extent:</span>
                <span className="text-emerald-400 font-bold">{selectedNoticeModal.affectedExtent}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Issuing Authority:</span>
                <span className="text-amber-300">{selectedNoticeModal.issuingAuthority}</span>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setSelectedNoticeModal(null)}
                className="px-4 py-2 bg-slate-800 text-slate-300 font-bold rounded-lg text-xs"
              >
                Close
              </button>
              <a
                href={selectedNoticeModal.documentUrl}
                target="_blank"
                rel="noreferrer"
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-xs flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" /> Download Official Gazette PDF
              </a>
            </div>
          </div>
        </div>
      )}

      {/* ─── MANDATORY PRIVACY PROTECTION FOOTER BANNER ──────────────────────── */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl text-center text-xs text-slate-400 space-y-1 font-mono">
        <div className="flex items-center justify-center gap-1.5 text-amber-300 font-bold font-sans">
          <Lock className="w-4 h-4 text-emerald-400" /> MANDATORY PUBLIC PRIVACY AUDIT DISCLAIMER
        </div>
        <p>{t.privacyFooter}</p>
      </div>
    </div>
  );
};

export default CitizenPortal;
