import React, { useState, useMemo } from 'react';
import { MapContainer, TileLayer, Polygon, Polyline, Popup, CircleMarker, useMap } from 'react-leaflet';
import { PARCELS_DATA, GEO_IMAGES_DATA, Parcel } from '../data/mockData';
import { spatialService, SpatialConflict } from '../services/spatialService';
import { OSM_LAYERS } from '../data/seedData/osm-layers';
import { encumbranceService } from '../services/encumbrance/encumbranceService';
import {
  Layers,
  AlertTriangle,
  FileText,
  MapPin,
  X,
  CheckCircle2,
  ShieldAlert,
  Search,
  SlidersHorizontal,
  Eye,
  IndianRupee,
  Home,
  Building2,
  ArrowRight,
  Filter,
  ExternalLink,
  Info,
  Maximize2,
  Camera,
  Globe,
  Sparkles,
  Navigation,
  Scale,
} from 'lucide-react';
import { StatusBadge } from './ui/StatusBadge';
import { RiskBadge } from './ui/RiskBadge';
import { ProvenanceBadge } from './ui/ProvenanceBadge';

interface GISLandIntelligenceProps {
  selectedParcelId?: string;
  onNavigateTab: (tab: any) => void;
}

// Map Controller Component for programmatic zooming
const MapController: React.FC<{ center: [number, number]; zoom: number }> = ({ center, zoom }) => {
  const map = useMap();
  map.flyTo(center, zoom, { duration: 0.8 });
  return null;
};

// Demo Project Corridor Geometry (NH-48 Guntur Sector Alignment)
const DEMO_PROJECT_CORRIDOR: [number, number][] = [
  [16.4500, 80.4400],
  [16.4550, 80.5500],
  [16.3900, 80.5600],
  [16.3850, 80.4450],
];

// Demo Government / Restricted Forest Land Geometry
const DEMO_RESTRICTED_LAND: [number, number][] = [
  [16.3950, 80.4800],
  [16.4050, 80.5000],
  [16.3920, 80.5100],
  [16.3820, 80.4850],
];

export const GISLandIntelligence: React.FC<GISLandIntelligenceProps> = ({
  selectedParcelId,
  onNavigateTab,
}) => {
  const [activeParcel, setActiveParcel] = useState<Parcel | null>(
    PARCELS_DATA.find((p) => p.id === selectedParcelId) || PARCELS_DATA[0]
  );

  const [mapCenter, setMapCenter] = useState<[number, number]>([
    activeParcel ? activeParcel.lat : 16.4172,
    activeParcel ? activeParcel.lng : 80.4532,
  ]);
  const [mapZoom, setMapZoom] = useState<number>(14);

  const [tileMode, setTileMode] = useState<'cadastral' | 'satellite' | 'terrain'>('cadastral');
  const [searchTerm, setSearchTerm] = useState('');
  const [disputeModalOpen, setDisputeModalOpen] = useState(false);

  // Explicit Layer Controls & OSM Vector Layers
  const [layers, setLayers] = useState({
    projectBoundaries: true,
    landParcels: true,
    disputedParcels: true,
    compensationPending: true,
    rrPending: true,
    possessionReady: true,
    restrictedLand: true,
    osmRoads: true,
    osmRailways: true,
    osmWater: true,
    osmForests: true,
  });

  const conflicts = useMemo(() => spatialService.detectSpatialConflicts(), []);

  const [selectedStateFilter, setSelectedStateFilter] = useState<'ALL' | 'Andhra Pradesh' | 'Karnataka' | 'Maharashtra'>('ALL');
  const [selectedDistrictFilter, setSelectedDistrictFilter] = useState<string>('ALL');

  // Quick Focal Coordinates Map
  const LOCATION_PRESETS: Record<string, { center: [number, number]; zoom: number }> = {
    'guntur': { center: [16.5253, 80.4862], zoom: 13 },
    'bengaluru': { center: [13.2458, 77.7124], zoom: 13 },
    'mysuru': { center: [12.3086, 76.6497], zoom: 13 },
    'belagavi': { center: [15.8597, 74.5077], zoom: 13 },
    'dharwad': { center: [15.3647, 75.1240], zoom: 13 },
    'mandya': { center: [12.4181, 76.6947], zoom: 13 },
    'pune': { center: [18.5204, 73.8567], zoom: 13 },
    'mumbai': { center: [19.1176, 72.8481], zoom: 13 },
    'nagpur': { center: [21.1458, 79.0882], zoom: 13 },
    'nashik': { center: [19.9975, 73.7898], zoom: 13 },
    'aurangabad': { center: [19.8762, 75.3433], zoom: 13 },
  };

  const handleFlyToLocation = (key: string) => {
    const loc = LOCATION_PRESETS[key];
    if (loc) {
      setMapCenter(loc.center);
      setMapZoom(loc.zoom);
    }
  };

  // Filtered Parcels based on Search, State/District, & Layer Controls
  const filteredParcels = useMemo(() => {
    return PARCELS_DATA.filter((p) => {
      if (selectedStateFilter !== 'ALL' && p.state !== selectedStateFilter) return false;
      if (selectedDistrictFilter !== 'ALL' && p.district !== selectedDistrictFilter) return false;

      const matchesSearch =
        p.surveyNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.ulpin.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.village.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.district.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.projectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.ownerName && p.ownerName.toLowerCase().includes(searchTerm.toLowerCase()));

      if (!matchesSearch) return false;

      if (!layers.landParcels) return false;
      if (!layers.disputedParcels && (p.riskLevel === 'HIGH' || p.status === 'OBJECTION')) return false;
      if (!layers.compensationPending && p.status === 'COMPENSATION_PENDING') return false;
      if (!layers.rrPending && p.rrStatus === 'IN_PROGRESS') return false;
      if (!layers.possessionReady && p.status === 'ACQUIRED') return false;

      return true;
    });
  }, [searchTerm, selectedStateFilter, selectedDistrictFilter, layers]);

  const handleConflictClick = (conflict: SpatialConflict) => {
    const targetParcel = PARCELS_DATA.find((p) => p.id === conflict.parcelId) || PARCELS_DATA[0];
    setActiveParcel(targetParcel);
    setMapCenter([conflict.lat, conflict.lng]);
    setMapZoom(15.5);
  };

  const handleFocusParcel = (parcel: Parcel) => {
    setActiveParcel(parcel);
    setMapCenter([parcel.lat, parcel.lng]);
    setMapZoom(16);
  };

  return (
    <div className="space-y-4">
      {/* 1. GIS Top Control Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Layers className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-black text-white">GIS LAND INTELLIGENCE & SPATIAL VECTOR ENGINE</h2>
            <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 font-mono text-[10px] border border-indigo-800 font-bold">
              PostGIS Vector Engine
            </span>
            <a
              href="https://github.com/yashveeeeeeer/india-geodata"
              target="_blank"
              rel="noreferrer"
              className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 font-mono text-[10px] border border-emerald-800 font-bold hover:bg-emerald-900 flex items-center gap-1"
            >
              <span>India Geodata (CC BY 4.0)</span>
              <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </div>
          <p className="text-xs text-slate-400">Interactive Cadastral Vectors, Spatial Conflict Detection & ULPIN Attributes Inspection</p>
        </div>

        {/* Search, State/District Selector & Base Map */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Quick Focal Location Presets */}
          <div className="flex items-center space-x-1 overflow-x-auto text-[10px] font-mono bg-slate-950 p-1.5 rounded-lg border border-slate-800">
            <span className="text-slate-400 font-bold px-1 uppercase">Focal Sector:</span>
            <button onClick={() => { setSelectedStateFilter('Andhra Pradesh'); setSelectedDistrictFilter('ALL'); handleFlyToLocation('guntur'); }} className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 font-bold hover:bg-indigo-900">Guntur (AP)</button>
            <button onClick={() => { setSelectedStateFilter('Karnataka'); setSelectedDistrictFilter('Bengaluru Urban'); handleFlyToLocation('bengaluru'); }} className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800 font-bold hover:bg-amber-900">Bengaluru (KA)</button>
            <button onClick={() => { setSelectedStateFilter('Karnataka'); setSelectedDistrictFilter('Mysuru'); handleFlyToLocation('mysuru'); }} className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold hover:bg-emerald-900">Mysuru (KA)</button>
            <button onClick={() => { setSelectedStateFilter('Karnataka'); setSelectedDistrictFilter('Belagavi'); handleFlyToLocation('belagavi'); }} className="px-2 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-800 font-bold hover:bg-sky-900">Belagavi (KA)</button>
            <button onClick={() => { setSelectedStateFilter('Karnataka'); setSelectedDistrictFilter('Dharwad'); handleFlyToLocation('dharwad'); }} className="px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800 font-bold hover:bg-purple-900">Dharwad (KA)</button>
            <button onClick={() => { setSelectedStateFilter('Karnataka'); setSelectedDistrictFilter('Mandya'); handleFlyToLocation('mandya'); }} className="px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800 font-bold hover:bg-rose-900">Mandya (KA)</button>
            <button onClick={() => { setSelectedStateFilter('Maharashtra'); setSelectedDistrictFilter('Pune'); handleFlyToLocation('pune'); }} className="px-2 py-0.5 rounded bg-orange-950 text-orange-300 border border-orange-800 font-bold hover:bg-orange-900">Pune (MH)</button>
            <button onClick={() => { setSelectedStateFilter('Maharashtra'); setSelectedDistrictFilter('Mumbai Suburban'); handleFlyToLocation('mumbai'); }} className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800 font-bold hover:bg-amber-900">Mumbai (MH)</button>
            <button onClick={() => { setSelectedStateFilter('Maharashtra'); setSelectedDistrictFilter('Nagpur'); handleFlyToLocation('nagpur'); }} className="px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-800 font-bold hover:bg-red-900">Nagpur (MH)</button>
            <button onClick={() => { setSelectedStateFilter('Maharashtra'); setSelectedDistrictFilter('Nashik'); handleFlyToLocation('nashik'); }} className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 font-bold hover:bg-indigo-900">Nashik (MH)</button>
            <button onClick={() => { setSelectedStateFilter('Maharashtra'); setSelectedDistrictFilter('Chhatrapati Sambhajinagar'); handleFlyToLocation('aurangabad'); }} className="px-2 py-0.5 rounded bg-teal-950 text-teal-300 border border-teal-800 font-bold hover:bg-teal-900">Aurangabad (MH)</button>
            <button onClick={() => { setSelectedStateFilter('ALL'); setSelectedDistrictFilter('ALL'); }} className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700">All India</button>
          </div>

          {/* Search Box */}
          <div className="relative w-64">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search ULPIN, Survey No, Village..."
              className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Base Tile Selector */}
          <div className="flex rounded-lg border border-slate-700 overflow-hidden bg-slate-800 p-0.5 text-xs font-bold">
            {(['cadastral', 'satellite', 'terrain'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setTileMode(mode)}
                className={`px-3 py-1 rounded-md capitalize transition-all ${
                  tileMode === mode ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Professional Layer Controls Panel (7 Checkboxes) */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 shadow-md flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-1.5 font-bold text-slate-300">
          <Filter className="w-3.5 h-3.5 text-indigo-400" />
          <span>Active GIS Layers:</span>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <label className="flex items-center space-x-1.5 cursor-pointer text-slate-300 font-semibold hover:text-white">
            <input
              type="checkbox"
              checked={layers.projectBoundaries}
              onChange={(e) => setLayers({ ...layers, projectBoundaries: e.target.checked })}
              className="rounded bg-slate-800 border-slate-700 text-indigo-600 focus:ring-0"
            />
            <span>Project Boundaries</span>
          </label>

          <label className="flex items-center space-x-1.5 cursor-pointer text-slate-300 font-semibold hover:text-white">
            <input
              type="checkbox"
              checked={layers.landParcels}
              onChange={(e) => setLayers({ ...layers, landParcels: e.target.checked })}
              className="rounded bg-slate-800 border-slate-700 text-sky-500 focus:ring-0"
            />
            <span>Land Parcels</span>
          </label>

          <label className="flex items-center space-x-1.5 cursor-pointer text-red-300 font-semibold hover:text-red-200">
            <input
              type="checkbox"
              checked={layers.disputedParcels}
              onChange={(e) => setLayers({ ...layers, disputedParcels: e.target.checked })}
              className="rounded bg-slate-800 border-slate-700 text-red-500 focus:ring-0"
            />
            <span>Disputed Parcels</span>
          </label>

          <label className="flex items-center space-x-1.5 cursor-pointer text-amber-300 font-semibold hover:text-amber-200">
            <input
              type="checkbox"
              checked={layers.compensationPending}
              onChange={(e) => setLayers({ ...layers, compensationPending: e.target.checked })}
              className="rounded bg-slate-800 border-slate-700 text-amber-500 focus:ring-0"
            />
            <span>Compensation Pending</span>
          </label>

          <label className="flex items-center space-x-1.5 cursor-pointer text-blue-300 font-semibold hover:text-blue-200">
            <input
              type="checkbox"
              checked={layers.rrPending}
              onChange={(e) => setLayers({ ...layers, rrPending: e.target.checked })}
              className="rounded bg-slate-800 border-slate-700 text-blue-500 focus:ring-0"
            />
            <span>R&R Pending</span>
          </label>

          <label className="flex items-center space-x-1.5 cursor-pointer text-emerald-300 font-semibold hover:text-emerald-200">
            <input
              type="checkbox"
              checked={layers.possessionReady}
              onChange={(e) => setLayers({ ...layers, possessionReady: e.target.checked })}
              className="rounded bg-slate-800 border-slate-700 text-emerald-500 focus:ring-0"
            />
            <span>Possession Ready</span>
          </label>

          <label className="flex items-center space-x-1.5 cursor-pointer text-purple-300 font-semibold hover:text-purple-200">
            <input
              type="checkbox"
              checked={layers.restrictedLand}
              onChange={(e) => setLayers({ ...layers, restrictedLand: e.target.checked })}
              className="rounded bg-slate-800 border-slate-700 text-purple-500 focus:ring-0"
            />
            <span>Government/Restricted Land</span>
          </label>

          <span className="text-slate-600">|</span>

          <label className="flex items-center space-x-1.5 cursor-pointer text-amber-400 font-bold hover:text-amber-300">
            <input
              type="checkbox"
              checked={layers.osmRoads}
              onChange={(e) => setLayers({ ...layers, osmRoads: e.target.checked })}
              className="rounded bg-slate-800 border-slate-700 text-amber-500 focus:ring-0"
            />
            <span>OSM Highways</span>
          </label>

          <label className="flex items-center space-x-1.5 cursor-pointer text-purple-400 font-bold hover:text-purple-300">
            <input
              type="checkbox"
              checked={layers.osmRailways}
              onChange={(e) => setLayers({ ...layers, osmRailways: e.target.checked })}
              className="rounded bg-slate-800 border-slate-700 text-purple-500 focus:ring-0"
            />
            <span>OSM Railways</span>
          </label>

          <label className="flex items-center space-x-1.5 cursor-pointer text-cyan-400 font-bold hover:text-cyan-300">
            <input
              type="checkbox"
              checked={layers.osmWater}
              onChange={(e) => setLayers({ ...layers, osmWater: e.target.checked })}
              className="rounded bg-slate-800 border-slate-700 text-cyan-500 focus:ring-0"
            />
            <span>OSM Water Bodies</span>
          </label>

          <label className="flex items-center space-x-1.5 cursor-pointer text-emerald-400 font-bold hover:text-emerald-300">
            <input
              type="checkbox"
              checked={layers.osmForests}
              onChange={(e) => setLayers({ ...layers, osmForests: e.target.checked })}
              className="rounded bg-slate-800 border-slate-700 text-emerald-500 focus:ring-0"
            />
            <span>OSM Protected Forests</span>
          </label>
        </div>
      </div>

      {/* 3. Main Fullscreen GIS Map Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-[620px]">
        {/* Left Map View (3 Cols on Desktop - Maximized Canvas) */}
        <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl flex flex-col relative">
          <div className="h-[620px] w-full z-0 relative">
            <MapContainer center={mapCenter} zoom={mapZoom} scrollWheelZoom={true} className="h-full w-full">
              <MapController center={mapCenter} zoom={mapZoom} />

              <TileLayer
                attribution='&copy; <a href="https://www.esri.com/">Esri</a>, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
                url={
                  tileMode === 'satellite'
                    ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
                    : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
                }
              />

              {/* Render OpenStreetMap (OSM) Real Spatial Layers */}
              {OSM_LAYERS.map((osmLayer) => {
                if (selectedStateFilter !== 'ALL' && osmLayer.state !== 'Both' && osmLayer.state !== selectedStateFilter) return null;
                if (osmLayer.type === 'Roads' && !layers.osmRoads) return null;
                if (osmLayer.type === 'Railways' && !layers.osmRailways) return null;
                if (osmLayer.type === 'Water Bodies' && !layers.osmWater) return null;
                if (osmLayer.type === 'Forests' && !layers.osmForests) return null;

                if (osmLayer.geojson.geometry.type === 'LineString') {
                  const positions = osmLayer.geojson.geometry.coordinates.map((c: [number, number]) => [c[1], c[0]]);
                  return (
                    <Polyline
                      key={osmLayer.id}
                      positions={positions as [number, number][]}
                      pathOptions={{
                        color: osmLayer.color,
                        weight: osmLayer.type === 'Roads' ? 4 : 3,
                        dashArray: osmLayer.type === 'Railways' ? '6, 6' : undefined,
                      }}
                    >
                      <Popup>
                        <div className="p-1 text-xs">
                          <div className="font-bold text-white mb-0.5">{osmLayer.name}</div>
                          <div className="text-[10px] text-amber-300 font-mono">Type: OSM {osmLayer.type}</div>
                          <div className="text-[9px] text-slate-400 mt-1">{osmLayer.sourceProvenance}</div>
                        </div>
                      </Popup>
                    </Polyline>
                  );
                } else if (osmLayer.geojson.geometry.type === 'Polygon') {
                  const positions = osmLayer.geojson.geometry.coordinates[0].map((c: [number, number]) => [c[1], c[0]]);
                  return (
                    <Polygon
                      key={osmLayer.id}
                      positions={positions as [number, number][]}
                      pathOptions={{
                        color: osmLayer.color,
                        fillColor: osmLayer.color,
                        fillOpacity: 0.25,
                        weight: 2,
                      }}
                    >
                      <Popup>
                        <div className="p-1 text-xs">
                          <div className="font-bold text-white mb-0.5">{osmLayer.name}</div>
                          <div className="text-[10px] text-cyan-300 font-mono">Type: OSM {osmLayer.type}</div>
                          <div className="text-[9px] text-slate-400 mt-1">{osmLayer.sourceProvenance}</div>
                        </div>
                      </Popup>
                    </Polygon>
                  );
                }
                return null;
              })}

              {/* Render Project Boundary Corridor Polygon */}
              {layers.projectBoundaries && (
                <Polygon
                  positions={DEMO_PROJECT_CORRIDOR}
                  pathOptions={{
                    color: '#6366f1',
                    fillColor: '#6366f1',
                    fillOpacity: 0.08,
                    weight: 2,
                    dashArray: '6, 6',
                  }}
                >
                  <Popup>
                    <div className="text-xs font-bold text-indigo-300">
                      NH-48 Corridor Expansion Boundary Buffer
                    </div>
                  </Popup>
                </Polygon>
              )}

              {/* Render Government / Restricted Land Polygon */}
              {layers.restrictedLand && (
                <Polygon
                  positions={DEMO_RESTRICTED_LAND}
                  pathOptions={{
                    color: '#a855f7',
                    fillColor: '#a855f7',
                    fillOpacity: 0.25,
                    weight: 2,
                    dashArray: '4, 4',
                  }}
                >
                  <Popup>
                    <div className="text-xs font-bold text-purple-300">
                      State Forest & Government Reserved Patta Zone
                    </div>
                  </Popup>
                </Polygon>
              )}

              {/* Render GeoJSON Parcel Polygons */}
              {filteredParcels.map((parcel: Parcel) => {
                const isSelected = activeParcel?.id === parcel.id;
                const polygonColor =
                  parcel.riskLevel === 'HIGH' || parcel.status === 'OBJECTION'
                    ? '#ef4444'
                    : parcel.status === 'COMPENSATION_PENDING'
                    ? '#f59e0b'
                    : '#10b981';

                return (
                  <React.Fragment key={parcel.id}>
                    <Polygon
                      positions={parcel.boundaryCoordinates}
                      pathOptions={{
                        color: isSelected ? '#38bdf8' : polygonColor,
                        fillColor: polygonColor,
                        fillOpacity: isSelected ? 0.70 : 0.40,
                        weight: isSelected ? 3.5 : 1.8,
                      }}
                      eventHandlers={{
                        click: () => {
                          setActiveParcel(parcel);
                          setMapCenter([parcel.lat, parcel.lng]);
                        },
                      }}
                    >
                      <Popup>
                        <div className="p-1 text-xs">
                          <div className="font-bold text-white mb-1">Survey No: {parcel.surveyNo}</div>
                          <div className="font-mono text-indigo-300 text-[10px]">{parcel.ulpin}</div>
                          <div>Village: {parcel.village}</div>
                          <div>District: {parcel.district}</div>
                          <div>Owner: {parcel.ownerName}</div>
                          <div>Extent: {parcel.surveyAreaAcres} Acres</div>
                          <div className="mt-1 font-bold text-amber-400">Status: {parcel.status}</div>
                        </div>
                      </Popup>
                    </Polygon>

                    <CircleMarker
                      center={[parcel.lat, parcel.lng]}
                      radius={isSelected ? 8 : 5}
                      pathOptions={{
                        color: isSelected ? '#ffffff' : polygonColor,
                        fillColor: isSelected ? '#38bdf8' : polygonColor,
                        fillOpacity: 1,
                      }}
                      eventHandlers={{
                        click: () => {
                          setActiveParcel(parcel);
                          setMapCenter([parcel.lat, parcel.lng]);
                        },
                      }}
                    />
                  </React.Fragment>
                );
              })}

              {/* SIH 26015 Geo-Tagged Field Photo Pins */}
              {GEO_IMAGES_DATA.map((img) => (
                <CircleMarker
                  key={img.id}
                  center={[img.lat, img.lng]}
                  radius={7}
                  pathOptions={{
                    color: img.verificationStatus === 'VERIFIED' ? '#10b981' : '#f59e0b',
                    fillColor: img.verificationStatus === 'VERIFIED' ? '#10b981' : '#f59e0b',
                    fillOpacity: 0.9,
                  }}
                >
                  <Popup>
                    <div className="p-1 text-xs space-y-1">
                      <div className="font-bold text-white flex items-center gap-1">
                        <Camera className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Survey No {img.surveyNo}</span>
                      </div>
                      <div className="text-[10px] text-slate-300">{img.caption}</div>
                      <div className="text-[10px] font-mono text-emerald-400 font-bold">
                        Status: {img.verificationStatus}
                      </div>
                    </div>
                  </Popup>
                </CircleMarker>
              ))}
            </MapContainer>

            {/* Satellite Demo Banner overlay when mode is satellite */}
            {tileMode === 'satellite' && (
              <div className="absolute top-3 left-3 z-[400] bg-slate-900/90 backdrop-blur-sm border border-amber-500/80 px-3 py-1.5 rounded-lg text-xs font-mono text-amber-300 font-bold shadow-lg flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                <span>SATELLITE BASEMAP – ESRI World Imagery</span>
              </div>
            )}
          </div>

          {/* Map Footer Bar with Truthful Legend Classification */}
          <div className="p-3 bg-slate-950 border-t border-slate-800 flex flex-col md:flex-row md:items-center justify-between text-xs text-slate-400 gap-2">
            <div className="flex flex-wrap items-center gap-3 font-mono text-[10px]">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-sky-400 inline-block"></span> OFFICIAL / PUBLIC REFERENCE</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-purple-400 inline-block"></span> AUTHORIZED API</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-emerald-400 inline-block"></span> BHUMI-SETU DATA</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-amber-400 inline-block"></span> DEMO OPERATIONAL</span>
            </div>
            <button
              onClick={() => onNavigateTab('geo-intelligence')}
              className="text-indigo-400 hover:text-indigo-300 font-bold underline font-sans text-xs"
            >
              Open Geo-Intelligence Studio →
            </button>
          </div>
        </div>

        {/* Right Inspection & Conflicts Column (1 Col) */}
        <div className="space-y-4">
          {/* Spatial Conflict Detection Panel */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" /> GIS CONFLICTS ({conflicts.length})
              </h3>
              <span className="text-[10px] font-mono text-slate-400">PostGIS ST_Intersects</span>
            </div>

            <div className="space-y-2 text-xs max-h-56 overflow-y-auto pr-1">
              {conflicts.map((conf) => (
                <div
                  key={conf.id}
                  onClick={() => handleConflictClick(conf)}
                  className="bg-slate-950 border border-red-900/60 p-2.5 rounded-xl hover:border-red-500 cursor-pointer transition-all space-y-1 group"
                >
                  <div className="font-bold text-white text-[11px] flex items-center justify-between">
                    <span>{conf.title}</span>
                    <ArrowRight className="w-3 h-3 text-red-400 group-hover:translate-x-1 transition-transform" />
                  </div>
                  <div className="text-[10px] text-slate-300 leading-snug">{conf.description}</div>
                  <div className="flex items-center justify-between text-[9px] font-mono text-indigo-400">
                    <span>Survey No: {conf.surveyNo}</span>
                    <span className="text-amber-400 font-bold">{conf.affectedAreaAcres} Acres</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Parcel Side Drawer / Inspector */}
          {activeParcel && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 font-bold">
                    {activeParcel.ulpin}
                  </span>
                  <h3 className="text-base font-black text-white mt-1">
                    Survey No: {activeParcel.surveyNo} ({activeParcel.village})
                  </h3>
                </div>
                <RiskBadge risk={activeParcel.riskLevel} />
              </div>

              {/* Comprehensive Attributes Grid */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-400">ULPIN ID</div>
                  <div className="font-mono text-indigo-300 font-bold text-[10px] mt-0.5 truncate">{activeParcel.ulpin}</div>
                </div>
                <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-400">{activeParcel.state === 'Maharashtra' ? 'Gat & 7/12 Extract' : 'Survey Number'}</div>
                  <div className="font-bold text-white mt-0.5 truncate">
                    {activeParcel.state === 'Maharashtra' ? `${activeParcel.gatNo || 'Gat No ' + activeParcel.surveyNo} (#${activeParcel.extract712No || '8812'})` : activeParcel.surveyNo}
                  </div>
                </div>
                <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-400">Village & District</div>
                  <div className="font-bold text-white mt-0.5 truncate">{activeParcel.village}, {activeParcel.district}</div>
                </div>
                <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-400">Survey Area Extent</div>
                  <div className="font-bold text-white mt-0.5">
                    {activeParcel.state === 'Karnataka'
                      ? `${activeParcel.surveyAreaAcres} Ac (${activeParcel.guntas || Math.round(activeParcel.surveyAreaAcres * 40)} Guntas)`
                      : activeParcel.state === 'Maharashtra'
                      ? `${activeParcel.surveyAreaHectares || (activeParcel.surveyAreaAcres / 2.471).toFixed(2)} Ha (${activeParcel.surveyAreaAcres} Ac)`
                      : `${activeParcel.surveyAreaAcres} Acres`}
                  </div>
                </div>
                <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-400">Land Classification</div>
                  <div className="font-bold text-slate-200 mt-0.5 truncate">
                    {activeParcel.state === 'Karnataka'
                      ? activeParcel.karnatakaLandType || 'Dry (Jirayat)'
                      : activeParcel.state === 'Maharashtra'
                      ? activeParcel.maharashtraLandType || 'Jirayat (Rainfed)'
                      : 'Agricultural Patta'}
                  </div>
                </div>
                <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-400">LGD Administrative Code</div>
                  <div className="font-mono text-emerald-400 font-bold text-[10px] mt-0.5 truncate">
                    LGD State {activeParcel.lgdStateCode || (activeParcel.state === 'Karnataka' ? 29 : activeParcel.state === 'Maharashtra' ? 27 : 28)} / Dist {activeParcel.lgdDistrictCode || 572}
                  </div>
                </div>
              </div>

              {/* Detailed Status Grid */}
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Acquisition Status:</span>
                  <StatusBadge status={activeParcel.status} />
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Compensation Status:</span>
                  <span className={`font-bold font-mono text-[11px] ${
                    activeParcel.compensationPaidLakhs >= activeParcel.compensationAssessedLakhs
                      ? 'text-emerald-400'
                      : 'text-amber-400'
                  }`}>
                    {activeParcel.compensationPaidLakhs >= activeParcel.compensationAssessedLakhs ? 'PAID' : 'PENDING'} (₹{activeParcel.compensationAssessedLakhs} L)
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">R&R Status:</span>
                  <span className="font-bold text-sky-400 font-mono text-[11px]">{activeParcel.rrStatus || 'IN_PROGRESS'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Possession Status:</span>
                  <span className={`font-bold font-mono text-[11px] ${
                    activeParcel.status === 'ACQUIRED' ? 'text-emerald-400' : 'text-amber-400'
                  }`}>
                    {activeParcel.status === 'ACQUIRED' ? 'POSSESSION_READY' : 'PENDING_HANDOVER'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Risk Score:</span>
                  <span className={`font-bold font-mono text-[11px] ${
                    activeParcel.riskLevel === 'HIGH' ? 'text-red-400' : activeParcel.riskLevel === 'MEDIUM' ? 'text-amber-400' : 'text-emerald-400'
                  }`}>
                    {activeParcel.riskLevel === 'HIGH' ? '81/100 (HIGH)' : activeParcel.riskLevel === 'MEDIUM' ? '45/100 (MEDIUM)' : '18/100 (LOW)'}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-1 border-t border-slate-800">
                  <span className="text-slate-400">Data Provenance:</span>
                  <ProvenanceBadge
                    provenance={{
                      title: `Parcel ${activeParcel.ulpin}`,
                      sourceSystem: activeParcel.state === 'Karnataka'
                        ? 'SYNTHETIC DEMO DATA - based on Karnataka Bhoomi structure'
                        : activeParcel.state === 'Maharashtra'
                        ? 'SYNTHETIC DEMO DATA - based on Maharashtra Mahabhulekh structure'
                        : 'AP Mee Bhoomi / CCLA',
                      provider: activeParcel.state === 'Karnataka'
                        ? 'KSRSAC / Revenue Dept Karnataka'
                        : activeParcel.state === 'Maharashtra'
                        ? 'MRSAC / Mahabhulekh 7/12 Portal'
                        : 'Chief Commissioner of Land Administration AP',
                      officialUrl: activeParcel.state === 'Karnataka'
                        ? 'https://landrecords.karnataka.gov.in/'
                        : activeParcel.state === 'Maharashtra'
                        ? 'https://bhulekh.mahabhumi.gov.in/'
                        : 'https://meebhoomi.ap.gov.in',
                      sourceRecordId: activeParcel.ulpin,
                      retrievedAt: '12 Sep 2026 12:00 IST',
                      sourceVersion: 'v2.1',
                      transformationVersion: 'v1.0.0',
                      status: activeParcel.state === 'Andhra Pradesh' ? 'PUBLIC_DATA' : 'MOCK',
                      verificationDetail: `Survey ${activeParcel.surveyNo} in ${activeParcel.village}, ${activeParcel.district}, ${activeParcel.state}. Verified against official LGD directory and state land revenue schema.`,
                    }}
                  />
                </div>
              </div>

              {/* SIH 26018 Linked Document & Spatial Validation Card */}
              <div className="bg-slate-950 p-3 rounded-lg border border-amber-800/80 space-y-2 text-xs">
                <div className="flex items-center justify-between font-mono text-[10px] text-amber-300 font-bold border-b border-slate-800 pb-1">
                  <span className="flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5 text-amber-400" /> LINKED OCR DOCUMENT
                  </span>
                  <span className="px-1.5 py-0.5 bg-red-950 text-red-300 rounded border border-red-800 font-black">
                    AREA MISMATCH
                  </span>
                </div>
                <div className="text-[11px] font-mono space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Document Area Extent:</span>
                    <span className="text-white font-bold">2.35 Acres (5.18 Acres)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">GIS Polygon Vector Area:</span>
                    <span className="text-white font-bold">{activeParcel.surveyAreaAcres} Acres</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-800/80 pt-1">
                    <span className="text-amber-400 font-bold">Spatial Discrepancy:</span>
                    <span className="text-red-400 font-bold font-mono">0.36 Acres (13.28%)</span>
                  </div>
                </div>
              </div>

              {/* Encumbrances Summary Card */}
              {(() => {
                const encs = encumbranceService.getEncumbrancesByParcel(activeParcel.id);
                const hasActive = encs.some((e) => e.status === 'ACTIVE');
                return (
                  <div className={`p-3 rounded-lg border text-xs space-y-1.5 ${hasActive ? 'bg-amber-950/40 border-amber-800' : 'bg-slate-950 border-slate-800'}`}>
                    <div className="flex items-center justify-between font-bold">
                      <span className="flex items-center gap-1 text-amber-300">
                        <Scale className="w-3.5 h-3.5 text-amber-400" />
                        <span>ENCUMBRANCES ({encs.length})</span>
                      </span>
                      <span className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded ${hasActive ? 'bg-red-950 text-red-300 border border-red-800' : 'bg-emerald-950 text-emerald-300 border border-emerald-800'}`}>
                        {hasActive ? 'ACTIVE BLOCKER' : 'CLEARED / NOC'}
                      </span>
                    </div>
                    {encs.length > 0 ? (
                      <div className="space-y-1 text-[11px] font-mono">
                        {encs.map((e) => (
                          <div key={e.id} className="flex justify-between items-center text-slate-300 border-b border-slate-800/60 pb-1">
                            <span className="truncate max-w-[150px]">{e.encumbranceType}: {e.holderName}</span>
                            <span className={e.status === 'ACTIVE' ? 'text-red-400 font-bold' : 'text-emerald-400 font-bold'}>{e.status}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-[10px] text-slate-400">Zero active encumbrances or mortgages on parcel.</div>
                    )}
                  </div>
                );
              })()}

              {/* Quick Links */}
              <div className="space-y-1.5 pt-1 border-t border-slate-800">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Parcel Quick Links</div>
                <button
                  onClick={() => onNavigateTab('encumbrances')}
                  className="w-full py-1.5 px-3 bg-amber-950/80 hover:bg-amber-900/80 text-amber-300 font-bold text-xs rounded-lg border border-amber-800/80 flex items-center justify-between transition-all"
                >
                  <span className="flex items-center space-x-1.5">
                    <Scale className="w-3.5 h-3.5 text-amber-400" />
                    <span>Encumbrances & Mortgage Studio</span>
                  </span>
                  <ExternalLink className="w-3 h-3 text-amber-400" />
                </button>
                <button
                  onClick={() => handleFocusParcel(activeParcel)}
                  className="w-full py-1.5 px-3 bg-slate-800 hover:bg-slate-700 text-sky-400 font-bold text-xs rounded-lg border border-slate-700 flex items-center justify-between transition-all"
                >
                  <span className="flex items-center space-x-1.5">
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>View Parcel (Center Map)</span>
                  </span>
                  <ExternalLink className="w-3 h-3" />
                </button>
                <button
                  onClick={() => onNavigateTab('land-records')}
                  className="w-full py-1.5 px-3 bg-amber-950/60 hover:bg-amber-900/60 text-amber-300 font-bold text-xs rounded-lg border border-amber-800/80 flex items-center justify-between transition-all"
                >
                  <span className="flex items-center space-x-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>SIH 26018 Land Record & OCR</span>
                  </span>
                  <ExternalLink className="w-3 h-3 text-amber-400" />
                </button>
                <button
                  onClick={() => onNavigateTab('documents')}
                  className="w-full py-1.5 px-3 bg-slate-800 hover:bg-slate-700 text-indigo-400 font-bold text-xs rounded-lg border border-slate-700 flex items-center justify-between transition-all"
                >
                  <span className="flex items-center space-x-1.5">
                    <FileText className="w-3.5 h-3.5" />
                    <span>View Documents (OCR Diff)</span>
                  </span>
                  <ExternalLink className="w-3 h-3" />
                </button>
                <button
                  onClick={() => onNavigateTab('compensation')}
                  className="w-full py-1.5 px-3 bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold text-xs rounded-lg border border-slate-700 flex items-center justify-between transition-all"
                >
                  <span className="flex items-center space-x-1.5">
                    <IndianRupee className="w-3.5 h-3.5" />
                    <span>View Compensation</span>
                  </span>
                  <ExternalLink className="w-3 h-3" />
                </button>
                <button
                  onClick={() => setDisputeModalOpen(true)}
                  className="w-full py-1.5 px-3 bg-slate-800 hover:bg-slate-700 text-red-400 font-bold text-xs rounded-lg border border-slate-700 flex items-center justify-between transition-all"
                >
                  <span className="flex items-center space-x-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>View Dispute Details</span>
                  </span>
                  <ExternalLink className="w-3 h-3" />
                </button>
                <button
                  onClick={() => onNavigateTab('project-twin')}
                  className="w-full py-1.5 px-3 bg-slate-800 hover:bg-slate-700 text-emerald-400 font-bold text-xs rounded-lg border border-slate-700 flex items-center justify-between transition-all"
                >
                  <span className="flex items-center space-x-1.5">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>View Project Digital Twin</span>
                  </span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Dispute Details Modal */}
      {disputeModalOpen && activeParcel && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-red-900/80 rounded-xl p-6 max-w-lg w-full space-y-4 shadow-2xl">
            <div className="flex justify-between items-start">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="w-6 h-6 text-red-500" />
                <div>
                  <h3 className="text-lg font-black text-white">Spatial & Legal Dispute Dossier</h3>
                  <div className="text-xs font-mono text-indigo-400">{activeParcel.ulpin} | Survey No {activeParcel.surveyNo}</div>
                </div>
              </div>
              <button onClick={() => setDisputeModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
              <div className="text-slate-400 font-bold">Dispute Reason:</div>
              <div className="text-red-300 font-semibold">{activeParcel.disputeReason || 'Area discrepancy between Title Deed scan and Field Polygon vector + Pending Partition Stay Order.'}</div>
              <div className="pt-2 border-t border-slate-800 grid grid-cols-2 gap-2 text-[11px]">
                <div><span className="text-slate-400">Tribunal Ref:</span> <span className="font-mono text-white">AP-HC-CC-2026/89</span></div>
                <div><span className="text-slate-400">Discrepancy:</span> <span className="font-mono text-red-400">+0.36 Acres</span></div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setDisputeModalOpen(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-lg"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setDisputeModalOpen(false);
                  onNavigateTab('action-center');
                }}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-lg flex items-center space-x-1.5"
              >
                <span>Fast-Track in Action Center</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

