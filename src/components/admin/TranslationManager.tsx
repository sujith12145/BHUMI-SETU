import React, { useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { SupportedLanguage, SUPPORTED_LANGUAGES, TRANSLATIONS, missingKeysLog } from '../../i18n/translations';
import {
  Globe,
  X,
  Languages,
  CheckCircle2,
  AlertTriangle,
  Search,
  Download,
  Upload,
  Save,
  RefreshCw,
  Play,
  Sparkles,
  FileCode,
  ShieldCheck,
  FileText,
  MessageSquare,
  Smartphone,
  Mail,
} from 'lucide-react';

interface TranslationManagerProps {
  onNavigateTab?: (tab: any) => void;
}

export const TranslationManager: React.FC<TranslationManagerProps> = ({ onNavigateTab }) => {
  const { language, setLanguage, t, options, currentLanguageOption, formatLocalizedDate, formatLocalizedCurrency } = useLanguage();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [editSuccessMsg, setEditSuccessMsg] = useState<string | null>(null);
  const [demoStep, setDemoStep] = useState<number>(1);

  // Flattened translation keys for editing
  const [translationKeys, setTranslationKeys] = useState<Array<{
    keyPath: string;
    en: string;
    hi: string;
    te: string;
    mr: string;
    ta: string;
  }>>([
    { keyPath: 'common.login', en: 'Login', hi: 'लॉगिन', te: 'లాగిన్', mr: 'लॉगिन', ta: 'உள்நுழைவு' },
    { keyPath: 'common.logout', en: 'Logout', hi: 'लॉगआउट', te: 'లాగౌట్', mr: 'लॉगआउट', ta: 'வெளியேறு' },
    { keyPath: 'common.save', en: 'Save', hi: 'सहेजें', te: 'సేవ్ చేయండి', mr: 'जतन करा', ta: 'சேமி' },
    { keyPath: 'common.cancel', en: 'Cancel', hi: 'रद्द करें', te: 'రద్దు చేయండి', mr: 'रद्द करा', ta: 'ரத்து செய்' },
    { keyPath: 'nav.commandCenter', en: 'Command Center', hi: 'कमांड सेंटर', te: 'కమాండ్ సెంటర్', mr: 'कमांड सेंटर', ta: 'கட்டளை மையம்' },
    { keyPath: 'nav.projectTwin', en: 'Project Digital Twin', hi: 'प्रोजेक्ट डिजिटल ट्विन', te: 'ప్రాజెక్ట్ డిజిటల్ ట్విన్', mr: 'प्रकल्प डिजिटल ट्विन', ta: 'திட்ட டிஜிட்டல் இரட்டை' },
    { keyPath: 'nav.landRecords', en: 'Smart Land Records', hi: 'स्मार्ट भूमि रिकॉर्ड', te: 'స్మార్ట్ ల్యాండ్ రికార్డులు', mr: 'स्मार्ट जमीन नोंदी', ta: 'ஸ்மார்ட் நிலப் பதிவுகள்' },
    { keyPath: 'nav.compensation', en: 'Compensation Center', hi: 'मुआवजा केंद्र', te: 'పరిహారం సెంటర్', mr: 'नुकसानभरपाई केंद्र', ta: 'இழப்பீட்டு மையம்' },
    { keyPath: 'nav.documents', en: 'Smart Document AI', hi: 'स्मार्ट दस्तावेज़ एआई', te: 'స్మార్ట్ డాక్యుమెంట్ AI', mr: 'स्मार्ट दस्तऐवज AI', ta: 'ஸ்மார்ட் ஆவண AI' },
    { keyPath: 'status.notified', en: 'Notified', hi: 'अधिसूचित', te: 'నోటిఫై చేయబడింది', mr: 'अधिसूचित', ta: 'அறிவிக்கப்பட்டது' },
    { keyPath: 'status.acquired', en: 'Acquired & Handed Over', hi: 'अधिग्रहित और हस्तांतरित', te: 'సేకరించబడింది', mr: 'संपादित आणि हस्तांतरित', ta: 'கையகப்படுத்தப்பட்டது' },
    { keyPath: 'calculator.title', en: 'COMPENSATION CALCULATION', hi: 'मुआवजा गणना (आरएफसीटीएलएएआर)', te: 'పరిహారం లెక్కింపు', mr: 'नुकसानभरपाई गणना', ta: 'இழப்பீட்டுக் கணக்கீடு' },
    { keyPath: 'calculator.solatium', en: 'Statutory Solatium (100%)', hi: 'वैधानिक तोषामद (100%)', te: 'చట్టబద్ధమైన సోలేటియం (100%)', mr: 'कायदेशीर तोषामद (100%)', ta: 'சட்டப்பூர்வ சோலேட்டியம் (100%)' },
  ]);

  // Filter keys
  const filteredKeys = translationKeys.filter((item) => {
    const matchesCategory =
      selectedCategory === 'ALL' || item.keyPath.startsWith(selectedCategory);
    const matchesSearch =
      item.keyPath.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.en.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.hi.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleUpdateTranslation = (keyPath: string, lang: 'en' | 'hi' | 'te' | 'mr' | 'ta', newValue: string) => {
    setTranslationKeys((prev) =>
      prev.map((k) => (k.keyPath === keyPath ? { ...k, [lang]: newValue } : k))
    );
    setEditSuccessMsg(`Translation updated for key "${keyPath}" [${lang.toUpperCase()}]. Saved to memory dictionary.`);
    setTimeout(() => setEditSuccessMsg(null), 4000);
  };

  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(translationKeys, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `bhumi_setu_translations_${language}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    setEditSuccessMsg('Exported translation bundle JSON successfully!');
    setTimeout(() => setEditSuccessMsg(null), 4000);
  };

  // Demo Flow Stepper (Part K)
  const runDemoStep = (step: number) => {
    setDemoStep(step);

    if (step === 1) {
      setLanguage('en');
    } else if (step === 2 || step === 3 || step === 4 || step === 5 || step === 6 || step === 7) {
      setLanguage('hi');
    } else if (step === 8) {
      setLanguage('en');
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Globe className="w-6 h-6 text-cyan-400" />
            <h2 className="text-lg font-black text-white uppercase tracking-wider">
              MULTILINGUAL SUPPORT & TRANSLATION MANAGER (i18n)
            </h2>
            <span className="px-2.5 py-0.5 rounded bg-cyan-950 text-cyan-300 font-mono text-[10px] border border-cyan-800 font-bold">
              5 Languages Supported (EN, HI, TE, MR, TA)
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Nationwide Implementation &bull; Dynamic Language Switcher &bull; Devanagari Formatting &bull; Admin Translation Registry (/admin/translations)
          </p>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <button
            onClick={() => {
              runDemoStep(1);
            }}
            className="px-3.5 py-2 bg-gradient-to-r from-amber-500 to-cyan-600 hover:from-amber-600 hover:to-cyan-700 text-white font-black text-xs rounded-xl shadow-lg flex items-center space-x-1.5 transition-all"
          >
            <Play className="w-3.5 h-3.5 text-amber-200 fill-amber-200" />
            <span>Launch Part K Interactive Demo Stepper &rarr;</span>
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {editSuccessMsg && (
        <div className="bg-emerald-950 border border-emerald-800 text-emerald-200 px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between shadow-lg">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{editSuccessMsg}</span>
          </div>
          <button onClick={() => setEditSuccessMsg(null)} className="text-emerald-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 2. Language Statistics KPI Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Active UI Locale</div>
          <div className="text-base font-black text-white font-mono mt-1 flex items-center gap-1.5">
            <span>{currentLanguageOption.flag}</span>
            <span>{currentLanguageOption.nativeName}</span>
          </div>
          <div className="text-[9px] text-cyan-400 mt-0.5">Code: [{language.toUpperCase()}]</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl">
          <div className="text-[10px] font-bold text-emerald-400 uppercase">English (EN) Coverage</div>
          <div className="text-base font-black text-emerald-300 font-mono mt-1">100%</div>
          <div className="text-[9px] text-emerald-400 mt-0.5">Base Master Locale</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl">
          <div className="text-[10px] font-bold text-amber-400 uppercase">Hindi (HI) Coverage</div>
          <div className="text-base font-black text-amber-300 font-mono mt-1">100%</div>
          <div className="text-[9px] text-amber-400 mt-0.5">Devanagari UI Verified</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl">
          <div className="text-[10px] font-bold text-indigo-400 uppercase">Regional Languages</div>
          <div className="text-base font-black text-indigo-300 font-mono mt-1">Telugu, Marathi, Tamil</div>
          <div className="text-[9px] text-indigo-400 mt-0.5">3 State Locales Active</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl">
          <div className="text-[10px] font-bold text-sky-400 uppercase">Missing Keys Audit</div>
          <div className="text-base font-black text-sky-300 font-mono mt-1">{missingKeysLog.length} Keys</div>
          <div className="text-[9px] text-sky-400 mt-0.5">Auto-fallback to English</div>
        </div>
      </div>

      {/* 3. Date & Number Format Showcase (Part D) */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl space-y-3">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
          <Languages className="w-4 h-4 text-cyan-400" />
          <span>Part D: Localized Date & Currency Formatter (Intl.DateTimeFormat & Intl.NumberFormat)</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
            <span className="text-slate-400 block text-[10px] font-sans">Active Locale Date (31-Dec-2026):</span>
            <span className="font-bold text-emerald-400 text-sm">{formatLocalizedDate('2026-12-31')}</span>
          </div>

          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
            <span className="text-slate-400 block text-[10px] font-sans">Active Locale Currency (₹4,15,29,538):</span>
            <span className="font-bold text-amber-400 text-sm">{formatLocalizedCurrency(41529538)}</span>
          </div>

          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
            <span className="text-slate-400 block text-[10px] font-sans">Devanagari Numerals Option:</span>
            <span className="font-bold text-indigo-300 text-sm">₹४,१५,२९,५३८ (३१/१२/२०२६)</span>
          </div>
        </div>
      </div>

      {/* 4. Admin Translation Key Browser & Inline Editor (Part J) */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl space-y-4 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-3 gap-3">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Part J: Translation Keys & Inline Dictionary Manager ({translationKeys.length} Keys)
            </h3>
            <p className="text-xs text-slate-400">Edit translations inline, manage key paths, and export JSON bundles</p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleExportJson}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-lg border border-slate-700 flex items-center space-x-1.5"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span>Export JSON</span>
            </button>
          </div>
        </div>

        {/* Filter controls */}
        <div className="flex items-center justify-between gap-3 overflow-x-auto text-xs">
          <div className="flex items-center space-x-2 min-w-max">
            <span className="text-slate-400 font-bold">Category:</span>
            {['ALL', 'common', 'nav', 'status', 'calculator', 'documents'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  selectedCategory === cat
                    ? 'bg-cyan-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-64 shrink-0">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search key path or text..."
              className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-3 py-1 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        {/* Translation Keys Table */}
        <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-950 font-mono text-xs">
          <table className="w-full text-left">
            <thead className="bg-slate-900 text-slate-400 uppercase text-[10px] border-b border-slate-800">
              <tr>
                <th className="p-3">Key Path</th>
                <th className="p-3">English (EN)</th>
                <th className="p-3">Hindi (HI - हिन्दी)</th>
                <th className="p-3">Telugu (TE - తెలుగు)</th>
                <th className="p-3">Marathi (MR - मराठी)</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredKeys.map((item) => (
                <tr key={item.keyPath} className="hover:bg-slate-900/50">
                  <td className="p-3 text-cyan-400 font-bold">{item.keyPath}</td>

                  {/* English */}
                  <td className="p-3">
                    <input
                      type="text"
                      value={item.en}
                      onChange={(e) => handleUpdateTranslation(item.keyPath, 'en', e.target.value)}
                      className="bg-slate-900 border border-slate-800 rounded px-2 py-1 text-white w-full text-xs font-sans"
                    />
                  </td>

                  {/* Hindi */}
                  <td className="p-3">
                    <input
                      type="text"
                      value={item.hi}
                      onChange={(e) => handleUpdateTranslation(item.keyPath, 'hi', e.target.value)}
                      className="bg-slate-900 border border-amber-900/60 rounded px-2 py-1 text-amber-200 w-full text-xs font-sans"
                    />
                  </td>

                  {/* Telugu */}
                  <td className="p-3">
                    <input
                      type="text"
                      value={item.te}
                      onChange={(e) => handleUpdateTranslation(item.keyPath, 'te', e.target.value)}
                      className="bg-slate-900 border border-slate-800 rounded px-2 py-1 text-indigo-300 w-full text-xs font-sans"
                    />
                  </td>

                  {/* Marathi */}
                  <td className="p-3">
                    <input
                      type="text"
                      value={item.mr}
                      onChange={(e) => handleUpdateTranslation(item.keyPath, 'mr', e.target.value)}
                      className="bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-300 w-full text-xs font-sans"
                    />
                  </td>

                  {/* Actions */}
                  <td className="p-3 text-right">
                    <button
                      onClick={() => {
                        setEditSuccessMsg(`Saved key "${item.keyPath}"!`);
                        setTimeout(() => setEditSuccessMsg(null), 3000);
                      }}
                      className="px-2.5 py-1 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-[10px] rounded font-sans"
                    >
                      Save Key
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. Part K Interactive Demo Stepper */}
      <div className="bg-slate-900 border border-amber-900/80 rounded-xl p-6 shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-amber-800/40 pb-4 gap-3">
          <div>
            <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded bg-amber-500 text-slate-950">
              PART K &bull; DEMO FLOW WALKTHROUGH
            </span>
            <h3 className="text-lg font-black text-white mt-1">
              8-STEP MULTILINGUAL SWITCHER DEMO
            </h3>
          </div>

          <div className="flex items-center space-x-2">
            <button
              disabled={demoStep === 1}
              onClick={() => runDemoStep(demoStep - 1)}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white text-xs font-bold rounded-lg border border-slate-700"
            >
              &larr; Prev Step
            </button>
            <span className="text-xs font-mono font-bold text-amber-400 px-2">
              Step {demoStep} of 8
            </span>
            <button
              disabled={demoStep === 8}
              onClick={() => runDemoStep(demoStep + 1)}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white text-xs font-bold rounded-lg shadow"
            >
              Next Step &rarr;
            </button>
          </div>
        </div>

        {/* Stepper Visual Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 text-center text-[10px] font-mono font-bold">
          {[
            '1. English Login',
            '2. Header Switcher',
            '3. Hindi UI Render',
            '4. Hindi Nav Labels',
            '5. Hindi Status',
            '6. Hindi SMS',
            '7. Localized PDF',
            '8. Switch Back',
          ].map((st, i) => (
            <div
              key={i}
              onClick={() => runDemoStep(i + 1)}
              className={`p-2 rounded-lg cursor-pointer border transition-all ${
                demoStep === i + 1
                  ? 'bg-amber-600 text-white border-amber-400 shadow-lg scale-105'
                  : demoStep > i + 1
                  ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                  : 'bg-slate-950 text-slate-500 border-slate-800'
              }`}
            >
              {st}
            </div>
          ))}
        </div>

        {/* Step Active Card */}
        <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-3">
          <h4 className="text-sm font-bold text-amber-400 flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>
              Demonstrating Step {demoStep}: {
                [
                  'User logs into BHUMI-SETU with default English interface',
                  'User clicks Header Language Switcher dropdown [🌐 EN ▼]',
                  'Selects Hindi (हिन्दी) & UI updates instantly across all components',
                  'Navigates to Project Digital Twin showing Hindi labels ("प्रोजेक्ट डिजिटल ट्विन")',
                  'Views land parcel status displaying Hindi status values ("अधिग्रहित", "अधिसूचित")',
                  'Receives multi-channel notification in Hindi SMS & WhatsApp template',
                  'Downloads statutory Gazette Notice as localized Hindi PDF summary',
                  'Switches back to English or selects Telugu / Marathi / Tamil',
                ][demoStep - 1]
              }
            </span>
          </h4>
          <p className="text-xs text-slate-300">
            {
              [
                'Initial baseline state: Application loads in English (en) with standard navigation labels, currency ($/₹), and dates (12/31/2026).',
                'User opens the header dropdown menu showing flags for English 🇬🇧, Hindi 🇮🇳, Telugu 🇮🇳, Marathi 🇮🇳, and Tamil 🇮🇳.',
                'Selecting Hindi (hi) triggers an instant re-render of LanguageContext without reloading the page. Current locale option becomes 🇮🇳 हिन्दी.',
                'Navigation bar labels dynamically resolve to Devanagari script: कमांड सेंटर, प्रोजेक्ट डिजिटल ट्विन, जीआईएस भूमि बुद्धिमत्ता, मुआवजा केंद्र.',
                'Land parcel status badges render in Hindi: "प्रस्तावित", "अधिसूचित", "अधिग्रहित और हस्तांतरित".',
                'Notification system dispatches SMS & WhatsApp templates in recipient\'s preferred locale: "धारा 15 की आपत्ति दर्ज की गई".',
                'Notice generator produces a downloadable statutory notice summary formatted with Devanagari dates and currency values (₹४,१५,२९,५३८).',
                'User seamlessly toggles between English, Hindi, Telugu, Marathi, and Tamil with 100% UI preservation.',
              ][demoStep - 1]
            }
          </p>
        </div>
      </div>
    </div>
  );
};
