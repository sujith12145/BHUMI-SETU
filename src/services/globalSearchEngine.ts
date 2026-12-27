import { UserRole } from '../types';

export type EntityType =
  | 'PROJECT'
  | 'PARCEL'
  | 'DOCUMENT'
  | 'NOTIFICATION'
  | 'OBJECTION'
  | 'COURT_CASE'
  | 'BENEFICIARY'
  | 'USER'
  | 'AUDIT_LOG';

export interface SearchIndexEntry {
  id: string;
  entityType: EntityType;
  entityId: string;
  title: string;
  subtitle: string;
  content: string;
  metadata: Record<string, any>;
  stateCode: string;
  districtCode: string;
  accessLevel: 'PUBLIC' | 'DISTRICT_OFFICER' | 'STATE_ADMIN' | 'CENTRAL_MINISTRY';
  updatedAt: string;
  relevanceScore?: number;
  highlightText?: string;
}

export interface SearchFilterOptions {
  entityType?: string; // 'ALL' or specific EntityType
  state?: string;
  district?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  userRole?: UserRole;
}

export interface SearchGroupedResults {
  totalHits: number;
  executionTimeMs: number;
  query: string;
  groups: Array<{
    type: EntityType;
    label: string;
    count: number;
    items: SearchIndexEntry[];
  }>;
  parsedQuery: AdvancedQueryParams;
}

export interface SavedSearchItem {
  id: string;
  userId: string;
  name: string;
  query: string;
  filters: SearchFilterOptions;
  createdAt: string;
  isDefault?: boolean;
  isShared?: boolean;
}

export interface AdvancedQueryParams {
  rawQuery: string;
  exactPhrases: string[];
  fieldFilters: Record<string, string>;
  exclusions: string[];
  keywords: string[];
}

// Entity Type Metadata & Colors
export const ENTITY_TYPE_CONFIG: Record<
  EntityType,
  { label: string; iconName: string; colorClass: string; badgeBg: string }
> = {
  PROJECT: { label: 'Projects', iconName: 'Folder', colorClass: 'text-amber-400', badgeBg: 'bg-amber-950 text-amber-300 border-amber-800' },
  PARCEL: { label: 'Land Parcels', iconName: 'MapPin', colorClass: 'text-emerald-400', badgeBg: 'bg-emerald-950 text-emerald-300 border-emerald-800' },
  DOCUMENT: { label: 'Documents & Deeds', iconName: 'FileText', colorClass: 'text-indigo-400', badgeBg: 'bg-indigo-950 text-indigo-300 border-indigo-800' },
  NOTIFICATION: { label: 'Gazette Notifications', iconName: 'Bell', colorClass: 'text-sky-400', badgeBg: 'bg-sky-950 text-sky-300 border-sky-800' },
  OBJECTION: { label: 'Section 15 Objections', iconName: 'AlertTriangle', colorClass: 'text-red-400', badgeBg: 'bg-red-950 text-red-300 border-red-800' },
  COURT_CASE: { label: 'Litigation & Court Cases', iconName: 'Scale', colorClass: 'text-purple-400', badgeBg: 'bg-purple-950 text-purple-300 border-purple-800' },
  BENEFICIARY: { label: 'Beneficiaries & R&R', iconName: 'Users', colorClass: 'text-cyan-400', badgeBg: 'bg-cyan-950 text-cyan-300 border-cyan-800' },
  USER: { label: 'Revenue Officials', iconName: 'UserCheck', colorClass: 'text-teal-400', badgeBg: 'bg-teal-950 text-teal-300 border-teal-800' },
  AUDIT_LOG: { label: 'Hash Audit Logs', iconName: 'ShieldCheck', colorClass: 'text-slate-400', badgeBg: 'bg-slate-800 text-slate-300 border-slate-700' },
};

// Seed Dataset across all 9 entities
const SEED_SEARCH_INDEX: SearchIndexEntry[] = [
  // 1. PROJECTS
  {
    id: 'idx-p1',
    entityType: 'PROJECT',
    entityId: 'proj-nh48',
    title: 'NH-48 Highway Expansion - Guntur Sector',
    subtitle: 'National Highway Authority of India (NHAI) • Guntur District',
    content: 'Acquisition of 450 hectares land across 12 villages in Guntur district for 6-lane national highway widening under RFCTLARR Act 2013.',
    metadata: { status: 'ACTIVE', district: 'Guntur', state: 'AP', priority: 'CRITICAL', targetDate: '2026-12-31' },
    stateCode: 'AP',
    districtCode: 'GNT',
    accessLevel: 'PUBLIC',
    updatedAt: '2026-03-10T10:00:00Z',
  },
  {
    id: 'idx-p2',
    entityType: 'PROJECT',
    entityId: 'proj-vcic',
    title: 'Vizag-Chennai Industrial Corridor (VCIC) Node-1',
    subtitle: 'APIIC Industrial Parks Authority • Visakhapatnam & Prakasam',
    content: 'Land acquisition for industrial manufacturing node, logistics hub, and deepwater port connectivity. 1,200 acres total scope.',
    metadata: { status: 'NOTIFIED', district: 'Prakasam', state: 'AP', priority: 'HIGH', targetDate: '2027-06-30' },
    stateCode: 'AP',
    districtCode: 'PRK',
    accessLevel: 'PUBLIC',
    updatedAt: '2026-02-15T14:30:00Z',
  },
  {
    id: 'idx-p3',
    entityType: 'PROJECT',
    entityId: 'proj-kurnool-solar',
    title: 'Kurnool Ultra Mega Solar Park Phase II',
    subtitle: 'AP Solar Power Corporation • Kurnool District',
    content: 'Acquisition of 850 acres uncultivated land for 500MW solar power generation plant in Orvakal Mandal.',
    metadata: { status: 'ACQUIRED', district: 'Kurnool', state: 'AP', priority: 'MEDIUM', targetDate: '2026-09-15' },
    stateCode: 'AP',
    districtCode: 'KRN',
    accessLevel: 'PUBLIC',
    updatedAt: '2026-01-20T09:15:00Z',
  },

  // 2. PARCELS
  {
    id: 'idx-l1',
    entityType: 'PARCEL',
    entityId: 'ULPIN-AP-GNT-1282',
    title: 'Parcel 128/2A - Thullur Village (ULPIN: ULPIN-AP-GNT-1282)',
    subtitle: 'Survey No. 128/2A • Thullur Mandal • Owner: K. Rama Rao',
    content: 'Dry agricultural land owned by K. Rama Rao under acquisition for NH-48 widening. Extent: 2.45 Acres. Market Value: ₹12,50,000/acre. Compensation Award: ₹41,52,953.',
    metadata: { surveyNo: '128/2A', ULPIN: 'ULPIN-AP-GNT-1282', owner: 'K. Rama Rao', status: 'NOTIFIED', village: 'Thullur', areaAcres: 2.45 },
    stateCode: 'AP',
    districtCode: 'GNT',
    accessLevel: 'PUBLIC',
    updatedAt: '2026-03-12T11:20:00Z',
  },
  {
    id: 'idx-l2',
    entityType: 'PARCEL',
    entityId: 'ULPIN-AP-GNT-1451',
    title: 'Parcel 145/1 - Velagapudi Village (ULPIN: ULPIN-AP-GNT-1451)',
    subtitle: 'Survey No. 145/1 • Velagapudi Mandal • Owner: Smt. Lakshmi Devi',
    content: 'Wet agricultural land with borewell irrigation. Extent: 1.80 Acres under acquisition for Amaravati ring road connection.',
    metadata: { surveyNo: '145/1', ULPIN: 'ULPIN-AP-GNT-1451', owner: 'Smt. Lakshmi Devi', status: 'ACQUIRED', village: 'Velagapudi', areaAcres: 1.80 },
    stateCode: 'AP',
    districtCode: 'GNT',
    accessLevel: 'PUBLIC',
    updatedAt: '2026-03-01T16:45:00Z',
  },
  {
    id: 'idx-l3',
    entityType: 'PARCEL',
    entityId: 'ULPIN-AP-GNT-2043',
    title: 'Parcel 204/3B - Mangalagiri Town (ULPIN: ULPIN-AP-GNT-2043)',
    subtitle: 'Survey No. 204/3B • Mangalagiri • Owner: M. Venkateswara Rao',
    content: 'Commercial land plot adjacent to NH-48 highway junction. Extent: 0.65 Acres. Subject to ongoing title litigation in District Court.',
    metadata: { surveyNo: '204/3B', ULPIN: 'ULPIN-AP-GNT-2043', owner: 'M. Venkateswara Rao', status: 'LITIGATION', village: 'Mangalagiri', areaAcres: 0.65 },
    stateCode: 'AP',
    districtCode: 'GNT',
    accessLevel: 'PUBLIC',
    updatedAt: '2026-03-08T08:30:00Z',
  },

  // 3. DOCUMENTS
  {
    id: 'idx-d1',
    entityType: 'DOCUMENT',
    entityId: 'doc-nh48-sec11',
    title: 'NH-48_Section_11_Preliminary_Notification.pdf',
    subtitle: 'Statutory Gazette Notice • 2.4 MB • OCR Status: VERIFIED',
    content: 'Official preliminary notification published under RFCTLARR Act 2013 Section 11(1) for NH-48 expansion covering Thullur & Mangalagiri mandals.',
    metadata: { fileType: 'PDF', fileSize: '2.4 MB', ocrStatus: 'VERIFIED', checksum: 'a8f9c2d1', category: 'GAZETTE_NOTICE' },
    stateCode: 'AP',
    districtCode: 'GNT',
    accessLevel: 'PUBLIC',
    updatedAt: '2025-10-15T10:00:00Z',
  },
  {
    id: 'idx-d2',
    entityType: 'DOCUMENT',
    entityId: 'doc-nh48-award-order',
    title: 'NH-48_Award_Order_128-2A.pdf',
    subtitle: 'Competent Authority Sanction • 4.1 MB • Signed by LAO',
    content: 'Final Compensation Award Order passed under RFCTLARR Act Schedule I for Survey 128/2A. Total calculated compensation: ₹41,52,953 including 100% Solatium.',
    metadata: { fileType: 'PDF', fileSize: '4.1 MB', ocrStatus: 'VERIFIED', checksum: 'b9e4d8f2', category: 'AWARD_ORDER' },
    stateCode: 'AP',
    districtCode: 'GNT',
    accessLevel: 'DISTRICT_OFFICER',
    updatedAt: '2026-02-28T15:10:00Z',
  },

  // 4. NOTIFICATIONS
  {
    id: 'idx-n1',
    entityType: 'NOTIFICATION',
    entityId: 'notif-128-2025',
    title: 'Gazette Notification 128/2025 - NH-48 Land Acquisition',
    subtitle: 'Published on 15 Oct 2025 • Gazette Extra-ordinary No. 889',
    content: 'Public notice issued inviting Section 15 objections within 60 days of publication for NH-48 highway corridor expansion.',
    metadata: { gazetteNo: 'GZ-AP-2025-889', noticeDate: '2025-10-15', status: 'PUBLISHED', section: 'Section 11(1)' },
    stateCode: 'AP',
    districtCode: 'GNT',
    accessLevel: 'PUBLIC',
    updatedAt: '2025-10-15T12:00:00Z',
  },
  {
    id: 'idx-n2',
    entityType: 'NOTIFICATION',
    entityId: 'notif-sec19-2026',
    title: 'Section 19 Declaration 44/2026 - Thullur Sector',
    subtitle: 'Published on 10 Feb 2026 • Final Declaration of Land Acquisition',
    content: 'Declaration under RFCTLARR Act 2013 Section 19 confirming acquisition of 450 hectares after hearing Section 15 objections.',
    metadata: { gazetteNo: 'GZ-AP-2026-044', noticeDate: '2026-02-10', status: 'ACTIVE', section: 'Section 19(1)' },
    stateCode: 'AP',
    districtCode: 'GNT',
    accessLevel: 'PUBLIC',
    updatedAt: '2026-02-10T09:00:00Z',
  },

  // 5. OBJECTIONS
  {
    id: 'idx-o1',
    entityType: 'OBJECTION',
    entityId: 'obj-2026-089',
    title: 'OBJ-2026-089: High Value Crop Compensation Objection',
    subtitle: 'Objector: K. Rama Rao • Parcel 128/2A • Hearing: 20 Mar 2026',
    content: 'Objection filed under Section 15 claiming undervaluation of 450 mature Mango & Teak trees on Survey 128/2A. Claims additional ₹6,50,000 asset valuation.',
    metadata: { objector: 'K. Rama Rao', hearingDate: '2026-03-20', status: 'UNDER_HEARING', category: 'VALUATION_DISPUTE' },
    stateCode: 'AP',
    districtCode: 'GNT',
    accessLevel: 'DISTRICT_OFFICER',
    updatedAt: '2026-03-05T14:20:00Z',
  },
  {
    id: 'idx-o2',
    entityType: 'OBJECTION',
    entityId: 'obj-2026-104',
    title: 'OBJ-2026-104: Cadastral Alignment & Boundary Dispute',
    subtitle: 'Objector: M. Venkateswara Rao • Parcel 204/3B • Hearing Pending',
    content: 'Objection asserting overlapping survey boundary between Mandal revenue map and physical GPS satellite survey.',
    metadata: { objector: 'M. Venkateswara Rao', hearingDate: '2026-03-28', status: 'SUBMITTED', category: 'BOUNDARY_DISPUTE' },
    stateCode: 'AP',
    districtCode: 'GNT',
    accessLevel: 'DISTRICT_OFFICER',
    updatedAt: '2026-03-09T11:00:00Z',
  },

  // 6. COURT CASES
  {
    id: 'idx-c1',
    entityType: 'COURT_CASE',
    entityId: 'wp-2025-1104',
    title: 'WP/2025/1104 - High Court of Andhra Pradesh',
    subtitle: 'Petitioner: K. Rama Rao & Ors vs State of AP & DoLR',
    content: 'Civil Writ Petition challenging rural market multiplier factor applied in Guntur region. Interim stay vacated by Division Bench on 12 Feb 2026.',
    metadata: { court: 'High Court of AP', bench: 'Division Bench', status: 'STAY_VACATED', caseNumber: 'WP/2025/1104' },
    stateCode: 'AP',
    districtCode: 'GNT',
    accessLevel: 'STATE_ADMIN',
    updatedAt: '2026-02-12T17:00:00Z',
  },

  // 7. BENEFICIARIES
  {
    id: 'idx-b1',
    entityType: 'BENEFICIARY',
    entityId: 'ben-8891',
    title: 'K. Rama Rao (Family ID: FAM-AP-GNT-8891)',
    subtitle: 'Title Holder • Survey 128/2A • Aadhaar Verified: YES',
    content: 'Primary beneficiary eligible for compensation award ₹41,52,953 and R&R entitlement package including job preference and housing plot allotment.',
    metadata: { familyId: 'FAM-AP-GNT-8891', aadhaarSeeded: true, disbursementStatus: 'SANCTIONED', totalAmount: 4152953 },
    stateCode: 'AP',
    districtCode: 'GNT',
    accessLevel: 'DISTRICT_OFFICER',
    updatedAt: '2026-03-11T13:45:00Z',
  },

  // 8. USERS
  {
    id: 'idx-u1',
    entityType: 'USER',
    entityId: 'usr-revenue-01',
    title: 'M. Subba Rao (Tahsildar / Mandal Revenue Officer)',
    subtitle: 'Revenue Officer • Thullur Mandal • Employee ID: AP-MRO-4491',
    content: 'Authorized revenue verification officer responsible for field spot verification, FMB map validation, and Aadhaar consent verification.',
    metadata: { role: 'Revenue Officer', mandal: 'Thullur', employeeId: 'AP-MRO-4491', email: 'subbarao.tahsildar@ap.gov.in' },
    stateCode: 'AP',
    districtCode: 'GNT',
    accessLevel: 'PUBLIC',
    updatedAt: '2026-03-01T09:00:00Z',
  },

  // 9. AUDIT LOGS
  {
    id: 'idx-a1',
    entityType: 'AUDIT_LOG',
    entityId: 'aud-2026-9912',
    title: 'COMPENSATION_DISBURSEMENT_INITIATED',
    subtitle: 'Actor: LAO Guntur • Hash: c78a90e312f4... • Result: SUCCESS',
    content: 'Treasury sanction order issued for ₹41,52,953 compensation to K. Rama Rao via Direct Benefit Transfer (DBT) with SHA-256 hash chaining signature.',
    metadata: { actor: 'LAO Guntur', amount: 4152953, previousHash: '0000a1b2c3', currentHash: 'c78a90e312f4' },
    stateCode: 'AP',
    districtCode: 'GNT',
    accessLevel: 'CENTRAL_MINISTRY',
    updatedAt: '2026-03-12T15:30:00Z',
  },
];

// Advanced Query Parser
export function parseAdvancedQuery(rawQuery: string): AdvancedQueryParams {
  const result: AdvancedQueryParams = {
    rawQuery,
    exactPhrases: [],
    fieldFilters: {},
    exclusions: [],
    keywords: [],
  };

  if (!rawQuery.trim()) return result;

  let text = rawQuery;

  // 1. Extract exact phrases in quotes ("exact phrase")
  const quoteRegex = /"([^"]+)"/g;
  let match: RegExpExecArray | null;
  while ((match = quoteRegex.exec(rawQuery)) !== null) {
    result.exactPhrases.push(match[1].toLowerCase());
  }
  text = text.replace(quoteRegex, ' ');

  // 2. Extract field:value filters (e.g., state:AP status:ACTIVE project:NH-48 type:PARCEL)
  const fieldRegex = /(\w+):([^\s]+)/g;
  while ((match = fieldRegex.exec(text)) !== null) {
    const fieldKey = match[1].toLowerCase();
    const fieldVal = match[2].toUpperCase();
    result.fieldFilters[fieldKey] = fieldVal;
  }
  text = text.replace(fieldRegex, ' ');

  // 3. Extract exclusions (-word)
  const tokens = text.split(/\s+/).filter(Boolean);
  for (const token of tokens) {
    if (token.startsWith('-') && token.length > 1) {
      result.exclusions.push(token.substring(1).toLowerCase());
    } else {
      result.keywords.push(token.toLowerCase());
    }
  }

  return result;
}

// Relevance Scoring Algorithm
function calculateRelevance(entry: SearchIndexEntry, parsed: AdvancedQueryParams): number {
  let score = 0;
  const titleLower = entry.title.toLowerCase();
  const subtitleLower = entry.subtitle.toLowerCase();
  const contentLower = entry.content.toLowerCase();
  const rawLower = parsed.rawQuery.toLowerCase().trim();

  // Field Filters validation
  if (Object.keys(parsed.fieldFilters).length > 0) {
    for (const [key, val] of Object.entries(parsed.fieldFilters)) {
      if (key === 'state' && entry.stateCode !== val) return -1;
      if (key === 'district' && entry.districtCode !== val) return -1;
      if (key === 'type' && entry.entityType !== val) return -1;
      if (key === 'status' && entry.metadata.status !== val) return -1;
      if (key === 'project' && !titleLower.includes(val.toLowerCase()) && !contentLower.includes(val.toLowerCase())) return -1;
    }
    score += 40;
  }

  // Exclusion check
  for (const excl of parsed.exclusions) {
    if (titleLower.includes(excl) || contentLower.includes(excl)) {
      return -1;
    }
  }

  // Exact phrase check
  for (const phrase of parsed.exactPhrases) {
    if (titleLower.includes(phrase)) score += 80;
    else if (contentLower.includes(phrase)) score += 50;
    else return -1; // If specified phrase missing, filter out
  }

  // Raw query exact match
  if (rawLower && titleLower.includes(rawLower)) {
    score += 100;
  } else if (rawLower && contentLower.includes(rawLower)) {
    score += 60;
  }

  // Keyword matching
  for (const kw of parsed.keywords) {
    if (titleLower.startsWith(kw)) score += 50;
    else if (titleLower.includes(kw)) score += 35;
    else if (subtitleLower.includes(kw)) score += 25;
    else if (contentLower.includes(kw)) score += 15;

    // Check metadata values
    for (const mVal of Object.values(entry.metadata)) {
      if (typeof mVal === 'string' && mVal.toLowerCase().includes(kw)) {
        score += 20;
      }
    }
  }

  // Recency Bonus (updated in 2026 gets boost)
  if (entry.updatedAt.startsWith('2026-03')) {
    score += 15;
  }

  return score;
}

// Master Global Search Service
export class GlobalSearchEngine {
  private index: SearchIndexEntry[] = [...SEED_SEARCH_INDEX];

  public search(rawQuery: string, options?: SearchFilterOptions): SearchGroupedResults {
    const startTime = performance.now();
    const parsed = parseAdvancedQuery(rawQuery);

    let candidates = [...this.index];

    // Filter by entity type option if specified
    if (options?.entityType && options.entityType !== 'ALL') {
      candidates = candidates.filter((item) => item.entityType === options.entityType);
    }

    // Filter by State / District option if specified
    if (options?.state) {
      candidates = candidates.filter((item) => item.stateCode === options.state);
    }
    if (options?.district) {
      candidates = candidates.filter((item) => item.districtCode === options.district);
    }

    // Filter by status if specified
    if (options?.status) {
      candidates = candidates.filter((item) => item.metadata?.status === options.status);
    }

    // Score and filter candidates
    const scoredItems: SearchIndexEntry[] = [];

    for (const candidate of candidates) {
      // If query is empty, return all matching filters with base score
      if (!rawQuery.trim()) {
        scoredItems.push({ ...candidate, relevanceScore: 50 });
        continue;
      }

      const score = calculateRelevance(candidate, parsed);
      if (score > 0) {
        scoredItems.push({ ...candidate, relevanceScore: score });
      }
    }

    // Sort by relevance score descending
    scoredItems.sort((a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0));

    // Group results by entity type
    const entityTypes: EntityType[] = [
      'PROJECT',
      'PARCEL',
      'DOCUMENT',
      'NOTIFICATION',
      'OBJECTION',
      'COURT_CASE',
      'BENEFICIARY',
      'USER',
      'AUDIT_LOG',
    ];

    const groups = entityTypes
      .map((type) => {
        const typeItems = scoredItems.filter((item) => item.entityType === type);
        return {
          type,
          label: ENTITY_TYPE_CONFIG[type].label,
          count: typeItems.length,
          items: typeItems,
        };
      })
      .filter((g) => g.count > 0);

    const endTime = performance.now();

    return {
      totalHits: scoredItems.length,
      executionTimeMs: Math.round((endTime - startTime) * 100) / 100,
      query: rawQuery,
      groups,
      parsedQuery: parsed,
    };
  }

  // Typeahead / Auto-Suggest
  public getAutoSuggestions(query: string): {
    suggestions: string[];
    matchingEntities: Array<{ id: string; title: string; type: EntityType }>;
    recentQueries: string[];
  } {
    const qLower = query.toLowerCase().trim();
    const recentQueries = this.getRecentSearches().slice(0, 5);

    if (!qLower) {
      return {
        suggestions: ['NH-48 Expansion', 'ULPIN-AP-GNT-1282', 'Section 11 Notification', 'Mango tree compensation claim'],
        matchingEntities: this.index.slice(0, 4).map((item) => ({ id: item.id, title: item.title, type: item.entityType })),
        recentQueries,
      };
    }

    const matchingEntities = this.index
      .filter((item) => item.title.toLowerCase().includes(qLower) || item.entityId.toLowerCase().includes(qLower))
      .slice(0, 5)
      .map((item) => ({ id: item.id, title: item.title, type: item.entityType }));

    const suggestionsSet = new Set<string>();
    matchingEntities.forEach((m) => suggestionsSet.add(m.title));
    suggestionsSet.add(`state:AP ${query}`);
    suggestionsSet.add(`status:ACTIVE ${query}`);

    return {
      suggestions: Array.from(suggestionsSet).slice(0, 5),
      matchingEntities,
      recentQueries,
    };
  }

  // Saved Searches Persistence (localStorage)
  public getSavedSearches(): SavedSearchItem[] {
    try {
      const stored = localStorage.getItem('bhumi_setu_saved_searches');
      if (stored) return JSON.parse(stored);
    } catch (e) {
      // Fallback
    }

    return [
      {
        id: 'saved-1',
        userId: 'usr-1',
        name: 'My NH-48 Projects & Parcels',
        query: 'NH-48',
        filters: { state: 'AP', district: 'GNT' },
        createdAt: '2026-03-01T10:00:00Z',
        isDefault: true,
      },
      {
        id: 'saved-2',
        userId: 'usr-1',
        name: 'Active Valuation Objections',
        query: 'status:UNDER_HEARING',
        filters: { entityType: 'OBJECTION' },
        createdAt: '2026-03-05T14:00:00Z',
      },
    ];
  }

  public saveSearchQuery(name: string, query: string, filters: SearchFilterOptions = {}): SavedSearchItem {
    const list = this.getSavedSearches();
    const newItem: SavedSearchItem = {
      id: `saved-${Date.now()}`,
      userId: 'usr-current',
      name,
      query,
      filters,
      createdAt: new Date().toISOString(),
    };
    const updated = [newItem, ...list];
    try {
      localStorage.setItem('bhumi_setu_saved_searches', JSON.stringify(updated));
    } catch (e) {}
    return newItem;
  }

  public deleteSavedSearch(id: string): SavedSearchItem[] {
    const list = this.getSavedSearches().filter((s) => s.id !== id);
    try {
      localStorage.setItem('bhumi_setu_saved_searches', JSON.stringify(list));
    } catch (e) {}
    return list;
  }

  // Recent Searches Persistence (last 10)
  public getRecentSearches(): string[] {
    try {
      const stored = localStorage.getItem('bhumi_setu_recent_searches');
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return ['NH-48', 'ULPIN-AP-GNT-1282', 'K. Rama Rao', 'Gazette 128/2025', 'state:AP status:ACTIVE'];
  }

  public addRecentSearch(query: string): void {
    if (!query.trim()) return;
    let list = this.getRecentSearches().filter((q) => q.toLowerCase() !== query.toLowerCase());
    list = [query.trim(), ...list].slice(0, 10);
    try {
      localStorage.setItem('bhumi_setu_recent_searches', JSON.stringify(list));
    } catch (e) {}
  }

  public clearRecentSearches(): void {
    try {
      localStorage.removeItem('bhumi_setu_recent_searches');
    } catch (e) {}
  }
}

export const globalSearchEngine = new GlobalSearchEngine();
