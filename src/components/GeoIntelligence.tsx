import React, { useState } from 'react';
import {
  GEO_IMAGES_DATA,
  THEMATIC_LAYERS_DATA,
  ENVIRONMENTAL_CONSTRAINTS_DATA,
  SPATIAL_OBSERVATIONS_DATA,
  PROJECTS_DATA,
  PARCELS_DATA,
} from '../data/mockData';
import { geoIntelligenceService } from '../services/geoIntelligenceService';
import {
  GeoImage,
  ThematicLayer,
  EnvironmentalConstraint,
  SpatialObservation,
  GeoImageVerificationStatus,
} from '../types';
import {
  Globe,
  Layers,
  MapPin,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  Camera,
  ShieldAlert,
  Eye,
  FileCheck2,
  Sparkles,
  ArrowRight,
  TrendingDown,
  Info,
  X,
  ExternalLink,
  RefreshCw,
  Compass,
} from 'lucide-react';
import { MapContainer, TileLayer, Polygon, CircleMarker, Popup } from 'react-leaflet';
import { StatusBadge } from './ui/StatusBadge';

interface GeoIntelligenceProps {
  onNavigateTab: (tab: any) => void;
  onSelectParcel?: (parcelId: string) => void;
}

export const GeoIntelligence: React.FC<GeoIntelligenceProps> = ({
  onNavigateTab,
  onSelectParcel,
}) => {
  const [selectedYear, setSelectedYear] = useState<'2022' | '2024' | '2026'>('2026');
  const [activeLayerCategory, setActiveLayerCategory] = useState<string>('All');
  const [selectedImage, setSelectedImage] = useState<GeoImage | null>(null);
  const [selectedConstraint, setSelectedConstraint] = useState<EnvironmentalConstraint | null>(null);
  const [thematicLayers, setThematicLayers] = useState<ThematicLayer[]>(THEMATIC_LAYERS_DATA);
  const [actionSuccessMessage, setActionSuccessMessage] = useState<string | null>(null);

  const satelliteAdapter = geoIntelligenceService.getSatelliteAdapter();
  const availableSatLayers = satelliteAdapter.getAvailableLayers();

  const handleToggleLayer = (id: string) => {
    setThematicLayers((prev) =>
      prev.map((l) => (l.id === id ? { ...l, isActive: !l.isActive } : l))
    );
  };

  const handleReviewConstraint = (c: EnvironmentalConstraint) => {
    setSelectedConstraint(c);
  };

  const handleExecuteRealignment = (c: EnvironmentalConstraint) => {
    setActionSuccessMessage(
      `Corridor boundary realignment proposed for "${c.projectName}". 12m buffer offset applied to clear ${c.affectedParcelsCount} parcels.`
    );
    setSelectedConstraint(null);
    setTimeout(() => setActionSuccessMessage(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Globe className="w-6 h-6 text-indigo-400 animate-pulse" />
            <h2 className="text-lg font-black text-white uppercase tracking-tight">
              GEOSPATIAL INTELLIGENCE & REMOTE SENSING STUDIO
            </h2>
            <span className="px-2.5 py-0.5 rounded bg-indigo-950 text-indigo-300 font-mono text-[10px] border border-indigo-800 font-bold">
              SIH 26015 Module
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Geospatial Techniques for Land Acquisition Planning, Environmental Assessment & Field Image Verification
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] font-mono">
            <span className="px-2.5 py-0.5 rounded bg-slate-800 text-amber-300 border border-amber-800/80 font-bold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
              SATELLITE DATA — DEMO
            </span>
            <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
              Adapter: {satelliteAdapter.providerName}
            </span>
            <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
              Spatial Decision Support Frame
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-3 shrink-0">
          <button
            onClick={() => onNavigateTab('gis-map')}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center space-x-1.5 transition-all"
          >
            <Layers className="w-4 h-4" />
            <span>Open Full Cadastral GIS Engine</span>
          </button>
        </div>
      </div>

      {/* Action Notification Toast */}
      {actionSuccessMessage && (
        <div className="bg-emerald-950 border border-emerald-800 text-emerald-200 px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between shadow-lg">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{actionSuccessMessage}</span>
          </div>
          <button onClick={() => setActionSuccessMessage(null)} className="text-emerald-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 2. Top Executive Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-md space-y-1">
          <div className="flex justify-between items-center text-slate-400 text-[10px] font-bold uppercase tracking-wider">
            <span>Field Evidence Coverage</span>
            <Camera className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">94.2%</div>
          <div className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Geo-tagged Photo Verified
          </div>
          <div className="text-[10px] text-slate-500 mt-1">10,234 / 10,860 Ground Pins</div>
        </div>

        {/* Metric 2 */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-md space-y-1">
          <div className="flex justify-between items-center text-slate-400 text-[10px] font-bold uppercase tracking-wider">
            <span>Geo-Tagged Field Photos</span>
            <MapPin className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400 font-mono">{GEO_IMAGES_DATA.length} Photos</div>
          <div className="text-[10px] text-slate-300 font-semibold">
            3 Verified &bull; <span className="text-amber-400 font-bold">1 GPS Mismatch</span>
          </div>
          <div className="text-[10px] text-slate-500 mt-1">High-Precision GNSS Capture</div>
        </div>

        {/* Metric 3 */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-md space-y-1">
          <div className="flex justify-between items-center text-slate-400 text-[10px] font-bold uppercase tracking-wider">
            <span>Spatial Environmental Constraints</span>
            <ShieldAlert className="w-4 h-4 text-red-400 animate-pulse" />
          </div>
          <div className="text-2xl font-black text-red-400 font-mono">
            {ENVIRONMENTAL_CONSTRAINTS_DATA.length} Conflicts
          </div>
          <div className="text-[10px] text-red-300 font-bold">
            7 Parcels Overlapping Canal Buffer
          </div>
          <div className="text-[10px] text-slate-500 mt-1">Requires Statutory NOC</div>
        </div>

        {/* Metric 4 */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-md space-y-1">
          <div className="flex justify-between items-center text-slate-400 text-[10px] font-bold uppercase tracking-wider">
            <span>Temporal Change Observations</span>
            <Calendar className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400 font-mono">
            {SPATIAL_OBSERVATIONS_DATA.length} Alerts
          </div>
          <div className="text-[10px] text-amber-300 font-bold">
            2022 vs 2026 LULC Detection
          </div>
          <div className="text-[10px] text-slate-500 mt-1">Vegetation & Structure Tracking</div>
        </div>
      </div>

      {/* 3. Main Geospatial Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* GIS Map & Satellite Remote Sensing View (2 Cols) */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Globe className="w-4 h-4 text-indigo-400" />
                Multispectral Satellite Remote Sensing & Cadastral Overlay
              </h3>
              <p className="text-xs text-slate-400">
                Interactive spatial view featuring Geo-tagged Field Photo pins and Environmental Constraint overlays
              </p>
            </div>

            {/* Satellite Layer Switcher */}
            <div className="flex items-center space-x-1.5 font-mono text-xs">
              <span className="text-slate-400 text-[10px]">Sat View:</span>
              <span className="px-2 py-1 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 font-bold">
                Sentinel-2 (10m)
              </span>
            </div>
          </div>

          {/* Simulated GIS Leaflet Map with Photo Pins */}
          <div className="relative h-80 w-full rounded-xl overflow-hidden border border-slate-800">
            <MapContainer center={[16.4172, 80.4532]} zoom={13} className="h-full w-full">
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

              {/* Cadastral Parcels */}
              {PARCELS_DATA.map((p) => (
                <Polygon
                  key={p.id}
                  positions={p.boundaryCoordinates}
                  pathOptions={{
                    color: p.riskLevel === 'HIGH' ? '#ef4444' : '#10b981',
                    fillOpacity: 0.35,
                  }}
                >
                  <Popup>
                    <div className="p-1 text-xs">
                      <div className="font-bold text-white">Survey No: {p.surveyNo}</div>
                      <div className="font-mono text-indigo-300">{p.ulpin}</div>
                      <div>Owner: {p.ownerName}</div>
                      <div>Area: {p.surveyAreaAcres} Acres</div>
                    </div>
                  </Popup>
                </Polygon>
              ))}

              {/* Environmental Canal Constraint Buffer Polyline/Circle */}
              <Polygon
                positions={[
                  [16.4250, 80.4600],
                  [16.4260, 80.4680],
                  [16.4240, 80.4700],
                  [16.4230, 80.4620],
                ]}
                pathOptions={{
                  color: '#0284c7',
                  dashArray: '6, 6',
                  fillColor: '#0284c7',
                  fillOpacity: 0.25,
                }}
              />

              {/* Geo-Coded Field Photo Pins */}
              {GEO_IMAGES_DATA.map((img) => (
                <CircleMarker
                  key={img.id}
                  center={[img.lat, img.lng]}
                  radius={8}
                  pathOptions={{
                    color: img.verificationStatus === 'VERIFIED' ? '#10b981' : '#f59e0b',
                    fillColor: img.verificationStatus === 'VERIFIED' ? '#10b981' : '#f59e0b',
                    fillOpacity: 0.9,
                  }}
                  eventHandlers={{
                    click: () => setSelectedImage(img),
                  }}
                >
                  <Popup>
                    <div className="p-1 text-xs space-y-1">
                      <div className="font-bold text-white flex items-center gap-1">
                        <Camera className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Survey No: {img.surveyNo}</span>
                      </div>
                      <div className="text-[10px] text-slate-300">{img.caption}</div>
                      <div className="text-[10px] font-mono text-emerald-400 font-bold">
                        Status: {img.verificationStatus}
                      </div>
                      <button
                        onClick={() => setSelectedImage(img)}
                        className="mt-1 px-2 py-0.5 bg-indigo-600 text-white rounded text-[10px] font-bold"
                      >
                        Inspect Photo EXIF →
                      </button>
                    </div>
                  </Popup>
                </CircleMarker>
              ))}
            </MapContainer>

            {/* Floating Satellite Demo Banner */}
            <div className="absolute top-3 left-3 z-[400] bg-slate-900/90 backdrop-blur-sm border border-amber-500/80 px-3 py-1.5 rounded-lg text-xs font-mono text-amber-300 font-bold shadow-lg flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
              <span>SATELLITE DATA — DEMO (Sentinel-2 MSI 10m)</span>
            </div>
          </div>

          {/* Thematic Layers Controls Bar */}
          <div className="space-y-2 pt-2">
            <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
              <span>Toggle Active Thematic Layers</span>
              <span className="text-[10px] text-slate-400 font-mono">5 Layers Loaded</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {thematicLayers.map((layer) => (
                <div
                  key={layer.id}
                  onClick={() => handleToggleLayer(layer.id)}
                  className={`p-2.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                    layer.isActive
                      ? 'bg-slate-950 border-indigo-500/80'
                      : 'bg-slate-950/40 border-slate-800 opacity-60'
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: layer.color }}
                    ></span>
                    <div>
                      <div className="font-bold text-white text-[11px]">{layer.name}</div>
                      <div className="text-[10px] text-slate-400">{layer.category} &bull; {layer.featuresCount} Features</div>
                    </div>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold ${
                      layer.isActive
                        ? 'bg-indigo-950 text-indigo-300 border border-indigo-800'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {layer.isActive ? 'ACTIVE' : 'OFF'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Temporal Comparison & Change Analytics (1 Col) */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-5">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-amber-400" />
              TEMPORAL SATELLITE COMPARISON SLIDER
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Compare historical remote sensing layers to detect land cover changes
            </p>
          </div>

          {/* Interactive Year Selector */}
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-3">
            <div className="flex justify-between items-center text-xs font-bold text-slate-300">
              <span>Select Imagery Baseline:</span>
              <span className="font-mono text-amber-400 font-bold">{selectedYear} Imagery</span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              {(['2022', '2024', '2026'] as const).map((year) => (
                <button
                  key={year}
                  onClick={() => setSelectedYear(year)}
                  className={`py-2 rounded-lg font-bold font-mono transition-all ${
                    selectedYear === year
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {year}
                </button>
              ))}
            </div>

            <div className="text-[10px] text-slate-400 font-mono border-t border-slate-800 pt-2 flex justify-between">
              <span>Baseline: {selectedYear === '2022' ? 'Sentinel-2A' : selectedYear === '2024' ? 'Landsat-9' : 'Sentinel-2B'}</span>
              <span>Resolution: 10m</span>
            </div>
          </div>

          {/* Spatial Change Detected Cards */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
              <span>Spatial Change Detection Alerts ({SPATIAL_OBSERVATIONS_DATA.length})</span>
            </h4>

            <div className="space-y-2.5 text-xs">
              {SPATIAL_OBSERVATIONS_DATA.map((obs) => (
                <div key={obs.id} className="bg-slate-950 p-3 rounded-xl border border-amber-900/60 space-y-1.5">
                  <div className="flex justify-between items-start font-bold">
                    <span className="text-amber-300">{obs.observationType.replace('_', ' ')}</span>
                    <span className="font-mono text-red-400 text-xs">{obs.changeExtentPct}% Change</span>
                  </div>
                  <div className="text-[10px] text-slate-300 font-mono">
                    Survey No: <strong className="text-white">{obs.surveyNo}</strong> ({obs.periodBefore} &rarr; {obs.periodAfter})
                  </div>
                  <p className="text-[11px] text-slate-300 leading-snug">{obs.impactDescription}</p>
                  <div className="text-[10px] font-semibold text-emerald-400 pt-1 border-t border-slate-800">
                    Action: {obs.recommendedAction}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 4. Field Image Intelligence Quality Audit Grid */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-3 gap-2">
          <div>
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <Camera className="w-5 h-5 text-indigo-400" />
              FIELD IMAGE INTELLIGENCE & EXIF QUALITY AUDIT
            </h3>
            <p className="text-xs text-slate-400">
              Automated GPS validation, parcel boundary tolerance, and officer photographic evidence logs
            </p>
          </div>

          <span className="px-2.5 py-1 rounded bg-indigo-950 text-indigo-300 font-mono text-xs font-bold border border-indigo-800">
            {GEO_IMAGES_DATA.length} Total Field Uploads
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                <th className="py-2.5 px-3">Photo Preview & Task</th>
                <th className="py-2.5 px-3">Survey & ULPIN</th>
                <th className="py-2.5 px-3">Field Officer</th>
                <th className="py-2.5 px-3">GPS Coordinates & Accuracy</th>
                <th className="py-2.5 px-3">Distance to Center</th>
                <th className="py-2.5 px-3">Verification Status</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {GEO_IMAGES_DATA.map((img) => (
                <tr key={img.id} className="hover:bg-slate-800/50 transition-colors">
                  <td className="py-3 px-3">
                    <div className="flex items-center space-x-3">
                      <img
                        src={img.thumbnailUrl || img.imageUrl}
                        alt="Field preview"
                        className="w-12 h-12 rounded-lg object-cover border border-slate-700 shrink-0"
                      />
                      <div>
                        <div className="font-bold text-white">{img.taskTitle}</div>
                        <div className="text-[10px] text-slate-400 max-w-xs truncate">{img.caption}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-bold text-indigo-300 font-mono">Survey {img.surveyNo}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{img.ulpin}</div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-200">{img.fieldOfficerName}</div>
                    <div className="text-[10px] font-mono text-slate-500">{img.timestamp}</div>
                  </td>
                  <td className="py-3 px-3 font-mono">
                    <div className="text-slate-200">{img.lat.toFixed(4)}° N, {img.lng.toFixed(4)}° E</div>
                    <div className="text-[10px] text-emerald-400">Accuracy: ±{img.gpsAccuracyMeters}m</div>
                  </td>
                  <td className="py-3 px-3 font-mono font-bold">
                    <span className={img.distanceFromParcelCenterMeters > 50 ? 'text-amber-400' : 'text-slate-200'}>
                      {img.distanceFromParcelCenterMeters} meters
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        img.verificationStatus === 'VERIFIED'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : 'bg-amber-950 text-amber-300 border border-amber-800'
                      }`}
                    >
                      {img.verificationStatus}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      onClick={() => setSelectedImage(img)}
                      className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold transition-all shrink-0"
                    >
                      Inspect EXIF →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. Spatial Environmental Constraint Manager */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-3 gap-2">
          <div>
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-red-400" />
              SPATIAL ENVIRONMENTAL CONSTRAINT MANAGER
            </h3>
            <p className="text-xs text-slate-400">
              Spatial conflict detection between project boundaries, water bodies, and protected forest buffer zones
            </p>
          </div>
          <span className="px-2.5 py-1 rounded bg-red-950 text-red-300 font-mono text-xs font-bold border border-red-800 animate-pulse">
            Active Conflicts: {ENVIRONMENTAL_CONSTRAINTS_DATA.length}
          </span>
        </div>

        <div className="space-y-3">
          {ENVIRONMENTAL_CONSTRAINTS_DATA.map((c) => (
            <div
              key={c.id}
              className="bg-slate-950 border border-red-800/80 rounded-xl p-4 space-y-3 shadow-xl"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 rounded bg-red-950 text-red-300 font-mono text-[10px] font-bold border border-red-800">
                      ⚠ PROJECT BOUNDARY CONFLICT
                    </span>
                    <span className="text-xs font-mono text-indigo-300 font-bold">{c.projectName}</span>
                  </div>
                  <h4 className="text-sm font-black text-white mt-1">
                    {c.constraintType.replace('_', ' ')} ({c.affectedParcelsCount} Parcels Affected &bull; {c.overlapAreaAcres} Acres Overlap)
                  </h4>
                </div>

                <div className="text-right font-mono text-xs shrink-0">
                  <span className="text-slate-400 text-[10px] block">Clearance Agency</span>
                  <span className="text-indigo-400 font-bold">{c.clearanceAgency}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-400">Recommended Spatial Intervention</div>
                  <p className="font-semibold text-slate-200 mt-0.5">"{c.recommendedAction}"</p>
                </div>

                <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-400">Mitigation Notes</div>
                  <p className="text-slate-300 mt-0.5">{c.mitigationNotes}</p>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={() => handleReviewConstraint(c)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg shadow flex items-center space-x-1.5"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>REVIEW CONSTRAINT & ALIGNMENT</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 6. Image Detail & EXIF Metadata Modal */}
      {selectedImage && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-indigo-500/80 rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-start border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                  GEO-TAGGED FIELD PHOTO EXIF AUDIT
                </span>
                <h3 className="text-lg font-black text-white mt-1">Survey No {selectedImage.surveyNo} ({selectedImage.village})</h3>
              </div>
              <button onClick={() => setSelectedImage(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <img
                src={selectedImage.imageUrl}
                alt="Full field photograph"
                className="w-full h-48 rounded-xl object-cover border border-slate-800"
              />
              <div className="space-y-2 bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-[11px]">
                <div className="text-slate-400 font-bold border-b border-slate-800 pb-1 text-xs">GNSS EXIF METADATA</div>
                <div>Device: <span className="text-white">{selectedImage.exifData?.deviceModel || 'Handheld GNSS'}</span></div>
                <div>Lat/Lng: <span className="text-indigo-300">{selectedImage.lat}° N, {selectedImage.lng}° E</span></div>
                <div>Accuracy: <span className="text-emerald-400">±{selectedImage.gpsAccuracyMeters}m</span></div>
                <div>Dist to Center: <span className="text-amber-400">{selectedImage.distanceFromParcelCenterMeters}m</span></div>
                <div>Altitude: <span className="text-slate-300">{selectedImage.exifData?.altitudeMeters}m</span></div>
                <div>Officer: <span className="text-white">{selectedImage.fieldOfficerName}</span></div>
                <div>Timestamp: <span className="text-slate-400">{selectedImage.timestamp}</span></div>
              </div>
            </div>

            {selectedImage.flagReason && (
              <div className="bg-amber-950/40 border border-amber-800/80 p-3 rounded-xl text-xs text-amber-300 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400" /> GPS Tolerance Warning Flag
                </div>
                <p className="text-[11px] text-slate-300">{selectedImage.flagReason}</p>
              </div>
            )}

            <div className="flex justify-end pt-2 border-t border-slate-800">
              <button
                onClick={() => setSelectedImage(null)}
                className="px-4 py-2 bg-slate-800 text-slate-300 font-bold text-xs rounded-lg"
              >
                Close Audit Window
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. Constraint Review & Corridor Alignment Modal */}
      {selectedConstraint && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-red-500/80 rounded-2xl max-w-xl w-full p-6 space-y-5 shadow-2xl">
            <div className="flex justify-between items-start border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-800">
                  SPATIAL CONSTRAINT REVIEW & REALIGNMENT
                </span>
                <h3 className="text-lg font-black text-white mt-1">{selectedConstraint.projectName}</h3>
                <div className="text-xs text-slate-400 mt-0.5">{selectedConstraint.district}</div>
              </div>
              <button onClick={() => setSelectedConstraint(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
              <div className="font-bold text-slate-200 border-b border-slate-800 pb-1.5 flex justify-between">
                <span>Conflict Details</span>
                <span className="font-mono text-red-400">{selectedConstraint.severity} SEVERITY</span>
              </div>
              <div>Affected Parcels: <strong className="text-white">{selectedConstraint.affectedParcelsCount} Parcels</strong></div>
              <div>Overlap Extent: <strong className="text-amber-400">{selectedConstraint.overlapAreaAcres} Acres Buffer Overlap</strong></div>
              <div>Clearance Agency: <strong className="text-indigo-300">{selectedConstraint.clearanceAgency}</strong></div>
              <div>Proposed Action: <span className="text-slate-300 italic">"{selectedConstraint.recommendedAction}"</span></div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => setSelectedConstraint(null)}
                className="px-4 py-2 bg-slate-800 text-slate-300 font-bold text-xs rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={() => handleExecuteRealignment(selectedConstraint)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg shadow flex items-center space-x-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>APPLY 12M CORRIDOR REALIGNMENT</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
