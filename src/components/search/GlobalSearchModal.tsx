import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  X,
  Folder,
  MapPin,
  FileText,
  Bell,
  AlertTriangle,
  Scale,
  Users,
  UserCheck,
  ShieldCheck,
  Filter,
  Bookmark,
  History,
  Sparkles,
  ArrowRight,
  ExternalLink,
  SlidersHorizontal,
  Clock,
  Play,
  CheckCircle2,
  Trash2,
  Code,
  Tag,
  Check,
} from 'lucide-react';
import {
  globalSearchEngine,
  EntityType,
  ENTITY_TYPE_CONFIG,
  SearchGroupedResults,
  SearchIndexEntry,
  SavedSearchItem,
  SearchFilterOptions,
} from '../../services/globalSearchEngine';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectEntity?: (entity: SearchIndexEntry) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  onSelectEntity,
}) => {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [selectedState, setSelectedState] = useState<string>('');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [showAdvancedHelp, setShowAdvancedHelp] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [demoStep, setDemoStep] = useState<number>(1);

  const [savedSearches, setSavedSearches] = useState<SavedSearchItem[]>(globalSearchEngine.getSavedSearches());
  const [recentSearches, setRecentSearches] = useState<string[]>(globalSearchEngine.getRecentSearches());

  const inputRef = useRef<HTMLInputElement>(null);

  // 300ms Debounce hook for smooth typeahead search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);
    return () => clearTimeout(handler);
  }, [query]);

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Keyboard shortcut listener (Ctrl+K / Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          // Open handled by parent or state toggle
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Execute Search
  const filterOptions: SearchFilterOptions = {
    entityType: activeCategory,
    state: selectedState || undefined,
    district: selectedDistrict || undefined,
    status: selectedStatus || undefined,
  };

  const results: SearchGroupedResults = globalSearchEngine.search(debouncedQuery, filterOptions);
  const suggestions = globalSearchEngine.getAutoSuggestions(query);

  const handleSelectSearchQuery = (qStr: string) => {
    setQuery(qStr);
    globalSearchEngine.addRecentSearch(qStr);
    setRecentSearches(globalSearchEngine.getRecentSearches());
  };

  const handleSaveSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!saveName.trim()) return;
    const newSaved = globalSearchEngine.saveSearchQuery(saveName, query, filterOptions);
    setSavedSearches(globalSearchEngine.getSavedSearches());
    setShowSaveModal(false);
    setSaveName('');
    setToastMsg(`Saved search query "${newSaved.name}" successfully!`);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleDeleteSaved = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = globalSearchEngine.deleteSavedSearch(id);
    setSavedSearches(updated);
  };

  const handleClearRecent = () => {
    globalSearchEngine.clearRecentSearches();
    setRecentSearches([]);
  };

  const handleEntityClick = (item: SearchIndexEntry) => {
    globalSearchEngine.addRecentSearch(query || item.title);
    setRecentSearches(globalSearchEngine.getRecentSearches());
    if (onSelectEntity) {
      onSelectEntity(item);
    }
    onClose();
  };

  // Part J Interactive Demo Stepper handler
  const runDemoStep = (step: number) => {
    setDemoStep(step);
    if (step === 1) {
      setQuery('');
      setActiveCategory('ALL');
      setSelectedDistrict('');
    } else if (step === 2 || step === 3 || step === 4) {
      setQuery('NH-48');
      setActiveCategory('ALL');
      setSelectedDistrict('');
    } else if (step === 5) {
      setQuery('NH-48');
      setSelectedDistrict('GNT');
    } else if (step === 6) {
      setQuery('NH-48');
      setSelectedDistrict('GNT');
      setSaveName('My NH-48 projects');
      setShowSaveModal(true);
    } else if (step === 7) {
      setShowSaveModal(false);
      setQuery('state:AP status:ACTIVE project:NH-48');
    } else if (step === 8) {
      setShowSaveModal(false);
      setQuery('');
    }
  };

  // Helper to render icon for EntityType
  const renderEntityIcon = (type: EntityType) => {
    switch (type) {
      case 'PROJECT':
        return <Folder className="w-4 h-4 text-amber-400" />;
      case 'PARCEL':
        return <MapPin className="w-4 h-4 text-emerald-400" />;
      case 'DOCUMENT':
        return <FileText className="w-4 h-4 text-indigo-400" />;
      case 'NOTIFICATION':
        return <Bell className="w-4 h-4 text-sky-400" />;
      case 'OBJECTION':
        return <AlertTriangle className="w-4 h-4 text-red-400" />;
      case 'COURT_CASE':
        return <Scale className="w-4 h-4 text-purple-400" />;
      case 'BENEFICIARY':
        return <Users className="w-4 h-4 text-cyan-400" />;
      case 'USER':
        return <UserCheck className="w-4 h-4 text-teal-400" />;
      case 'AUDIT_LOG':
        return <ShieldCheck className="w-4 h-4 text-slate-400" />;
      default:
        return <Search className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-start justify-center pt-8 sm:pt-16 p-4 overflow-y-auto font-sans">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* 1. Header Search Bar */}
        <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="relative flex-1 flex items-center">
            <Search className="absolute left-3.5 h-5 w-5 text-amber-400" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Search across projects, parcels, documents, notifications (e.g. "NH-48", state:AP status:ACTIVE)...'
              className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-11 pr-10 py-3 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-amber-500 font-mono transition-all shadow-inner"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 p-1 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            <button
              onClick={() => setShowAdvancedHelp(!showAdvancedHelp)}
              className={`p-2.5 rounded-xl border text-xs font-bold transition flex items-center gap-1.5 ${
                showAdvancedHelp
                  ? 'bg-amber-950 text-amber-300 border-amber-700'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
              title="Advanced Search Operators Syntax"
            >
              <Code className="w-4 h-4 text-cyan-400" />
              <span className="hidden sm:inline">Syntax</span>
            </button>

            <button
              onClick={() => setShowSaveModal(true)}
              disabled={!query.trim()}
              className="p-2.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-amber-300 border border-slate-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
              title="Save current search query"
            >
              <Bookmark className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">Save Query</span>
            </button>

            <button
              onClick={onClose}
              className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white border border-slate-700 rounded-xl transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Toast Alert */}
        {toastMsg && (
          <div className="bg-emerald-950 border-b border-emerald-800 text-emerald-200 px-4 py-2 text-xs font-semibold flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{toastMsg}</span>
            </div>
            <button onClick={() => setToastMsg(null)} className="text-emerald-400 hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* 2. Part J Interactive Demo Stepper Bar */}
        <div className="bg-slate-950 px-4 py-2.5 border-b border-slate-800 flex items-center justify-between gap-2 overflow-x-auto text-[11px] font-mono">
          <div className="flex items-center space-x-2 shrink-0">
            <span className="px-2 py-0.5 rounded bg-amber-500 text-slate-950 font-black text-[10px]">
              PART J DEMO STEPPER
            </span>
            <span className="text-slate-300 font-bold">
              Step {demoStep} of 8: {
                [
                  'Ctrl+K Launcher',
                  'Type "NH-48"',
                  'View Grouped Results',
                  'Click Entity Navigate',
                  'District Filter (Guntur)',
                  'Save "My NH-48 projects"',
                  'Advanced Operator Query',
                  'Recent Searches History',
                ][demoStep - 1]
              }
            </span>
          </div>

          <div className="flex items-center space-x-1 shrink-0">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((st) => (
              <button
                key={st}
                onClick={() => runDemoStep(st)}
                className={`px-2 py-1 rounded text-[10px] font-bold transition ${
                  demoStep === st
                    ? 'bg-amber-600 text-white font-black shadow'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                Step {st}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Advanced Syntax Help Banner */}
        {showAdvancedHelp && (
          <div className="bg-slate-950 p-4 border-b border-slate-800 space-y-2 text-xs font-mono">
            <div className="flex justify-between items-center text-amber-400 font-bold">
              <span className="flex items-center gap-1.5">
                <Code className="w-4 h-4" /> Part E: Advanced Search Operators Guide
              </span>
              <button onClick={() => setShowAdvancedHelp(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-[11px] text-slate-300">
              <div className="bg-slate-900 p-2 rounded border border-slate-800">
                <code className="text-amber-300 font-bold block">"exact phrase"</code>
                <span>Match exact sequence of words</span>
              </div>
              <div className="bg-slate-900 p-2 rounded border border-slate-800">
                <code className="text-cyan-300 font-bold block">state:AP status:ACTIVE</code>
                <span>Field-specific key:value filters</span>
              </div>
              <div className="bg-slate-900 p-2 rounded border border-slate-800">
                <code className="text-red-300 font-bold block">-exclude</code>
                <span>Exclude results containing term</span>
              </div>
              <div className="bg-slate-900 p-2 rounded border border-slate-800">
                <code className="text-emerald-300 font-bold block">type:PARCEL</code>
                <span>Filter by entity classification</span>
              </div>
            </div>
          </div>
        )}

        {/* 4. Filter Toolbar & Category Tabs */}
        <div className="bg-slate-900 px-4 py-2.5 border-b border-slate-800 space-y-2">
          {/* Category Filter Pills */}
          <div className="flex items-center space-x-1.5 overflow-x-auto text-xs pb-1">
            <button
              onClick={() => setActiveCategory('ALL')}
              className={`px-3 py-1.5 rounded-lg font-bold transition whitespace-nowrap ${
                activeCategory === 'ALL'
                  ? 'bg-amber-500 text-slate-950 font-black shadow'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              All Entities ({results.totalHits})
            </button>

            {(Object.keys(ENTITY_TYPE_CONFIG) as EntityType[]).map((type) => {
              const cfg = ENTITY_TYPE_CONFIG[type];
              const isSelected = activeCategory === type;
              const count = results.groups.find((g) => g.type === type)?.count || 0;

              return (
                <button
                  key={type}
                  onClick={() => setActiveCategory(type)}
                  className={`px-3 py-1.5 rounded-lg font-bold transition whitespace-nowrap flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-slate-800 text-white border border-amber-500 shadow'
                      : 'bg-slate-800/60 text-slate-400 hover:text-white'
                  }`}
                >
                  {renderEntityIcon(type)}
                  <span>{cfg.label}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-950 text-slate-400 font-mono">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Secondary Jurisdiction & Status Filter Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-1 border-t border-slate-800/60">
            <div className="flex items-center space-x-3">
              <span className="text-slate-400 font-bold flex items-center gap-1">
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" /> Filters:
              </span>

              {/* State Filter */}
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1 text-white text-xs font-mono"
              >
                <option value="">All States</option>
                <option value="AP">Andhra Pradesh (AP)</option>
                <option value="TS">Telangana (TS)</option>
                <option value="MH">Maharashtra (MH)</option>
              </select>

              {/* District Filter */}
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1 text-white text-xs font-mono"
              >
                <option value="">All Districts</option>
                <option value="GNT">Guntur (GNT)</option>
                <option value="PRK">Prakasam (PRK)</option>
                <option value="KRN">Kurnool (KRN)</option>
              </select>

              {/* Status Filter */}
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1 text-white text-xs font-mono"
              >
                <option value="">All Statuses</option>
                <option value="ACTIVE">ACTIVE</option>
                <option value="NOTIFIED">NOTIFIED</option>
                <option value="ACQUIRED">ACQUIRED</option>
                <option value="UNDER_HEARING">UNDER_HEARING</option>
              </select>
            </div>

            <div className="text-[11px] font-mono text-slate-400">
              Execution: <strong className="text-emerald-400">{results.executionTimeMs} ms</strong> &bull; Hits: <strong className="text-amber-300">{results.totalHits}</strong>
            </div>
          </div>
        </div>

        {/* 5. Saved & Recent Searches Quick Bar */}
        <div className="bg-slate-950 px-4 py-2 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          {/* Recent Searches Chips */}
          <div className="flex items-center space-x-2 overflow-x-auto max-w-xl">
            <span className="text-slate-500 font-bold flex items-center gap-1 text-[10px] uppercase shrink-0">
              <History className="w-3 h-3 text-cyan-400" /> Recent:
            </span>
            {recentSearches.length > 0 ? (
              recentSearches.slice(0, 4).map((rc, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectSearchQuery(rc)}
                  className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 text-[10px] font-mono border border-slate-800 shrink-0"
                >
                  {rc}
                </button>
              ))
            ) : (
              <span className="text-[10px] text-slate-600">No recent searches</span>
            )}
            {recentSearches.length > 0 && (
              <button onClick={handleClearRecent} className="text-[10px] text-slate-500 hover:text-red-400">
                Clear
              </button>
            )}
          </div>

          {/* Saved Searches Dropdown */}
          <div className="relative group shrink-0">
            <button className="flex items-center space-x-1 px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-amber-300 text-[11px] font-bold border border-slate-800">
              <Bookmark className="w-3.5 h-3.5 text-amber-400" />
              <span>Saved Searches ({savedSearches.length})</span>
            </button>

            <div className="absolute right-0 mt-1 w-64 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl py-2 hidden group-hover:block z-50 animate-in fade-in-50 duration-150 font-mono text-xs">
              <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase border-b border-slate-800">
                Saved Search Queries
              </div>
              {savedSearches.map((sv) => (
                <div
                  key={sv.id}
                  onClick={() => {
                    handleSelectSearchQuery(sv.query);
                    if (sv.filters.district) setSelectedDistrict(sv.filters.district);
                  }}
                  className="px-3 py-2 hover:bg-slate-800 cursor-pointer flex items-center justify-between border-b border-slate-800/40"
                >
                  <div>
                    <div className="font-bold text-white text-xs">{sv.name}</div>
                    <div className="text-[10px] text-amber-300">{sv.query}</div>
                  </div>
                  <button
                    onClick={(e) => handleDeleteSaved(sv.id, e)}
                    className="text-slate-500 hover:text-red-400 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 6. Categorized Search Results Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {/* Empty Query / Default Typeahead Suggestions */}
          {!query.trim() && (
            <div className="space-y-4">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>Part I: Typeahead Auto-Suggest & Popular Queries (Debounced 300ms)</span>
                </h4>
                <div className="flex flex-wrap gap-2 text-xs">
                  {suggestions.suggestions.map((sugg, i) => (
                    <button
                      key={i}
                      onClick={() => handleSelectSearchQuery(sugg)}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-mono border border-slate-700 flex items-center gap-1.5"
                    >
                      <Search className="w-3.5 h-3.5 text-amber-400" />
                      <span>{sugg}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Grouped Results Rendering */}
          {results.groups.length > 0 ? (
            results.groups.map((group) => {
              const cfg = ENTITY_TYPE_CONFIG[group.type];
              return (
                <div key={group.type} className="space-y-3">
                  {/* Category Header */}
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <div className="flex items-center space-x-2">
                      {renderEntityIcon(group.type)}
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                        {cfg.label} ({group.count})
                      </h3>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">Category Hits: {group.count}</span>
                  </div>

                  {/* Entity Result Cards */}
                  <div className="grid grid-cols-1 gap-2.5">
                    {group.items.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => handleEntityClick(item)}
                        className="bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-amber-500/80 p-3.5 rounded-xl space-y-2 cursor-pointer transition-all shadow-md group"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-start space-x-2.5">
                            <div className="mt-0.5 p-1.5 rounded-lg bg-slate-900 border border-slate-800 shrink-0">
                              {renderEntityIcon(item.entityType)}
                            </div>
                            <div>
                              <h4 className="text-sm font-bold text-white group-hover:text-amber-400 transition-colors">
                                {item.title}
                              </h4>
                              <div className="text-[11px] text-slate-400 font-mono mt-0.5">{item.subtitle}</div>
                            </div>
                          </div>

                          <div className="flex items-center space-x-2 shrink-0">
                            {item.relevanceScore && (
                              <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 text-[10px] font-mono font-bold border border-emerald-800">
                                Score: {item.relevanceScore} pts
                              </span>
                            )}
                            <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${cfg.badgeBg}`}>
                              {item.entityType}
                            </span>
                          </div>
                        </div>

                        {/* Content snippet */}
                        <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed pl-9">{item.content}</p>

                        {/* Metadata Tag Footer */}
                        <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pt-2 border-t border-slate-900 pl-9">
                          <div className="flex items-center space-x-3">
                            <span>Jurisdiction: <strong className="text-slate-200">{item.stateCode}-{item.districtCode}</strong></span>
                            <span>Status: <strong className="text-amber-300">{item.metadata?.status || 'ACTIVE'}</strong></span>
                            <span>Access: <strong className="text-cyan-400">{item.accessLevel}</strong></span>
                          </div>
                          <span className="text-amber-400 group-hover:underline flex items-center gap-1 font-bold">
                            View Details <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-12 space-y-3">
              <Search className="w-10 h-10 text-slate-600 mx-auto animate-bounce" />
              <h4 className="text-base font-bold text-white">No Matching Entities Found</h4>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                No matching results found for query "<strong className="text-amber-400">{query}</strong>". Try searching for "NH-48", "ULPIN-AP-GNT-1282", or use advanced operators like <code>state:AP status:ACTIVE</code>.
              </p>
            </div>
          )}
        </div>

        {/* Save Query Modal Dialog */}
        {showSaveModal && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-amber-500 rounded-xl p-5 max-w-md w-full space-y-4 shadow-2xl font-sans">
              <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                <h3 className="text-sm font-bold text-white uppercase flex items-center gap-2">
                  <Bookmark className="w-4 h-4 text-amber-400" /> Save Search Query
                </h3>
                <button onClick={() => setShowSaveModal(false)} className="text-slate-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveSearchSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Search Name</label>
                  <input
                    type="text"
                    value={saveName}
                    onChange={(e) => setSaveName(e.target.value)}
                    placeholder="e.g. My NH-48 Projects"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-bold"
                    required
                  />
                </div>
                <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 font-mono text-[11px] text-slate-300 space-y-1">
                  <div>Query: <strong className="text-amber-300">{query || 'ALL'}</strong></div>
                  <div>Filters: <strong className="text-cyan-300">{JSON.stringify(filterOptions)}</strong></div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowSaveModal(false)}
                    className="px-3 py-1.5 bg-slate-800 text-slate-300 font-bold rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-lg shadow"
                  >
                    Save Query
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
