import React from 'react';
import { ExternalLink, Globe } from 'lucide-react';

export interface CatalogItem {
  id: string;
  name: string;
  provider: string;
  coverage: string;
  updateFrequency: string;
  accessType: 'PUBLIC' | 'AUTHORIZED' | 'RESTRICTED';
  format: string;
  status: 'PUBLIC_DATA' | 'AUTHORIZED' | 'SANDBOX' | 'ARCHITECTURE_READY' | 'SYNTHETIC_DATA';
  statusLabel: string;
  officialUrl?: string;
  description: string;
}

export const GovernmentDataCatalog: React.FC = () => {
  const catalog: CatalogItem[] = [
    {
      id: 'cat-01',
      name: 'ESRI World Imagery & ISRO Bhuvan OGC WMS Gateway',
      provider: 'Esri ArcGIS / NRSC & ISRO',
      coverage: 'National (All-India Satellite Basemap)',
      updateFrequency: 'Bi-weekly',
      accessType: 'PUBLIC',
      format: 'OGC WMS / Tile Layer',
      status: 'PUBLIC_DATA',
      statusLabel: 'PUBLIC SATELLITE BASEMAP',
      officialUrl: 'https://bhuvan.nrsc.gov.in',
      description: 'High-resolution multispectral remote sensing satellite imagery basemap for alignment corridor and land cover tracking.',
    },
    {
      id: 'cat-ka-01',
      name: 'Karnataka KSRSAC & Revenue Dept Land Records (Bhoomi)',
      provider: 'KSRSAC & Revenue Dept, Govt of Karnataka',
      coverage: 'Karnataka (State Code 29, 5 Focal Districts: Bengaluru Urban, Mysuru, Belagavi, Dharwad, Mandya)',
      updateFrequency: 'Real-time Daily',
      accessType: 'PUBLIC',
      format: 'GeoJSON Vector / Acres+Guntas Schema',
      status: 'SYNTHETIC_DATA',
      statusLabel: 'SYNTHETIC DEMO DATA (BHOOMI)',
      officialUrl: 'https://landrecords.karnataka.gov.in/',
      description: 'Administrative GeoJSON boundaries, 50 talukas, and 500 synthetic land parcels adhering strictly to Bhoomi land record structure.',
    },
    {
      id: 'cat-mh-01',
      name: 'Maharashtra MRSAC & Mahabhulekh 7/12 Land Extract Portal',
      provider: 'MRSAC & Settlement Commissioner, Govt of Maharashtra',
      coverage: 'Maharashtra (State Code 27, 5 Focal Districts: Pune, Mumbai Suburban, Nagpur, Nashik, Aurangabad)',
      updateFrequency: 'Real-time Daily',
      accessType: 'PUBLIC',
      format: 'GeoJSON Vector / Hectares & Gat No Schema',
      status: 'SYNTHETIC_DATA',
      statusLabel: 'SYNTHETIC DEMO DATA (MAHABHULEKH)',
      officialUrl: 'https://bhulekh.mahabhumi.gov.in/',
      description: 'Administrative GeoJSON boundaries, 50 talukas, and 500 synthetic land parcels adhering to Mahabhulekh Gat No 7/12 structure.',
    },
    {
      id: 'cat-lgd-01',
      name: 'Ministry of Panchayati Raj Local Government Directory (LGD)',
      provider: 'MoPR Government of India',
      coverage: 'National (LGD State 29 KA & LGD State 27 MH)',
      updateFrequency: 'Monthly',
      accessType: 'PUBLIC',
      format: 'CSV / REST JSON API',
      status: 'PUBLIC_DATA',
      statusLabel: 'OFFICIAL LGD DIRECTORY',
      officialUrl: 'https://lgdirectory.gov.in/',
      description: 'Official LGD codes for state, district, taluka, and village administrative units with 2011 Census population figures.',
    },
    {
      id: 'cat-osm-01',
      name: 'OpenStreetMap Geofabrik Asia India Spatial Vector Extract',
      provider: 'OpenStreetMap Contributors / Geofabrik GmbH',
      coverage: 'Karnataka & Maharashtra Corridors',
      updateFrequency: 'Weekly Extract',
      accessType: 'PUBLIC',
      format: 'GeoJSON Polyline & Polygon (ODbL License)',
      status: 'PUBLIC_DATA',
      statusLabel: 'PUBLIC OSM VECTORS',
      officialUrl: 'https://download.geofabrik.de/asia/india.html',
      description: 'Spatial vector layers for NH-48, Samruddhi Mahamarg, BSRP Suburban Rail, HSR Bullet Train, Cauvery/Mutha rivers, and National Parks.',
    },
    {
      id: 'cat-gaz-ka',
      name: 'Karnataka e-Gazette Land Acquisition Notifications',
      provider: 'Government Press Karnataka',
      coverage: 'Karnataka Infrastructure Corridors',
      updateFrequency: 'Daily Publication',
      accessType: 'PUBLIC',
      format: 'PDF Text Extraction / REST API',
      status: 'PUBLIC_DATA',
      statusLabel: 'OFFICIAL GAZETTE EXTRACTS',
      officialUrl: 'https://kareg.karnataka.gov.in/',
      description: 'Section 11 preliminary notifications and Section 19 final declarations extracted from Karnataka e-Gazette PDFs.',
    },
    {
      id: 'cat-gaz-mh',
      name: 'Maharashtra Government Gazette Notifications',
      provider: 'Government Printing Press Maharashtra',
      coverage: 'Maharashtra Infrastructure Corridors',
      updateFrequency: 'Daily Publication',
      accessType: 'PUBLIC',
      format: 'PDF Text Extraction / REST API',
      status: 'PUBLIC_DATA',
      statusLabel: 'OFFICIAL GAZETTE EXTRACTS',
      officialUrl: 'https://www.maharashtra.gov.in/1150/Gazette',
      description: 'Statutory land acquisition gazette publications under Section 19 and Section 23 Award determinations.',
    },
    {
      id: 'cat-02',
      name: 'AP MeeBhoomi & CCLA Land Records Web Services',
      provider: 'Chief Commissioner of Land Administration AP',
      coverage: 'Andhra Pradesh (Guntur Sector)',
      updateFrequency: 'Real-time Daily',
      accessType: 'PUBLIC',
      format: 'REST API / HTML Extract',
      status: 'PUBLIC_DATA',
      statusLabel: 'PUBLIC DATA REFERENCE',
      officialUrl: 'https://meebhoomi.ap.gov.in',
      description: 'Records of Rights (RoR 1B), Adangal, and mutation title extracts for Guntur corridor parcels.',
    },
    {
      id: 'cat-03',
      name: 'PFMS Direct Benefit Transfer (DBT) Disbursement Gateway',
      provider: 'Controller General of Accounts, Ministry of Finance',
      coverage: 'National (Central & State Schemes)',
      updateFrequency: 'Real-time Transactional',
      accessType: 'AUTHORIZED',
      format: 'SOAP / REST Gateway',
      status: 'SANDBOX',
      statusLabel: 'SANDBOX MOCK GATEWAY',
      officialUrl: 'https://pfms.nic.in',
      description: 'Direct credit payment Gateway adapter for LARR 2013 land compensation treasury payments.',
    },
    {
      id: 'cat-04',
      name: 'DigiLocker Citizen Document Vault OAuth2 API',
      provider: 'Ministry of Electronics and IT (MeitY)',
      coverage: 'National',
      updateFrequency: 'On-Demand OAuth2',
      accessType: 'AUTHORIZED',
      format: 'OAuth2 REST / JSON',
      status: 'ARCHITECTURE_READY',
      statusLabel: 'ARCHITECTURE READY',
      officialUrl: 'https://digilocker.gov.in',
      description: 'OAuth2 document verification for Aadhaar-linked citizen land deeds and identity certificates.',
    },
    {
      id: 'cat-07',
      name: 'eCourts High Court Injunction & Litigation API',
      provider: 'e-Committee, Supreme Court of India',
      coverage: 'National High Courts & District Benches',
      updateFrequency: 'Daily Nightly Sync',
      accessType: 'PUBLIC',
      format: 'REST API / JSON',
      status: 'PUBLIC_DATA',
      statusLabel: 'PUBLIC REFERENCE API',
      officialUrl: 'https://ecourts.gov.in',
      description: 'Public litigation stay order tracking for statutory land acquisition parcels.',
    },
  ];

  return (
    <div className="space-y-6 font-sans text-left">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex justify-between items-center">
        <div>
          <h2 className="text-sm font-bold text-white uppercase tracking-wide flex items-center gap-2">
            <Globe className="w-5 h-5 text-indigo-400" />
            National Government Open Data & API Integration Catalog
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Truthfully labeled index of official public data sources, Karnataka & Maharashtra real datasets, LGD codes, OSM layers, and API gateways
          </p>
        </div>
        <span className="px-3 py-1 bg-indigo-950 text-indigo-300 font-mono text-xs font-bold border border-indigo-800 rounded">
          {catalog.length} Datasets Cataloged
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
        {catalog.map((item) => (
          <div key={item.id} className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-3 shadow-xl flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex justify-between items-start">
                <span className="font-bold text-white text-sm">{item.name}</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                    item.status === 'PUBLIC_DATA'
                      ? 'bg-sky-950 text-sky-300 border border-sky-800'
                      : item.status === 'AUTHORIZED'
                      ? 'bg-purple-950 text-purple-300 border border-purple-800'
                      : item.status === 'SANDBOX'
                      ? 'bg-amber-950 text-amber-300 border border-amber-800'
                      : item.status === 'SYNTHETIC_DATA'
                      ? 'bg-amber-950/80 text-amber-300 border border-amber-800'
                      : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                  }`}
                >
                  {item.statusLabel}
                </span>
              </div>

              <p className="text-slate-300 text-xs leading-relaxed">{item.description}</p>
            </div>

            <div className="space-y-1.5 font-mono text-[10px] text-slate-400 pt-2 border-t border-slate-800">
              <div className="flex justify-between">
                <span>Provider: <strong className="text-amber-300">{item.provider}</strong></span>
                <span>Format: <strong className="text-slate-200">{item.format}</strong></span>
              </div>
              <div className="flex justify-between">
                <span>Coverage: <strong className="text-slate-200">{item.coverage}</strong></span>
                <span>Frequency: <strong className="text-slate-200">{item.updateFrequency}</strong></span>
              </div>
            </div>

            {item.officialUrl && (
              <div className="pt-2">
                <a
                  href={item.officialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center space-x-1 text-sky-400 hover:text-sky-300 text-xs font-bold underline"
                >
                  <span>Official Government Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
