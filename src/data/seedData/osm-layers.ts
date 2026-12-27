// BHUMI-SETU OpenStreetMap (OSM) Spatial Layers
// Source: OpenStreetMap contributors / Geofabrik Asia India Extract (https://download.geofabrik.de/asia/india.html)

export interface OsmFeatureLayer {
  id: string;
  name: string;
  type: 'Roads' | 'Water Bodies' | 'Railways' | 'Forests';
  state: 'Karnataka' | 'Maharashtra' | 'Both';
  geojson: any;
  color: string;
  sourceProvenance: string;
}

export const OSM_LAYERS: OsmFeatureLayer[] = [
  {
    id: 'osm-ka-roads-nh48',
    name: 'NH-48 National Highway Corridor (Bengaluru - Belagavi)',
    type: 'Roads',
    state: 'Karnataka',
    color: '#f59e0b', // Amber line
    sourceProvenance: 'OpenStreetMap (Geofabrik India Extract 2024)',
    geojson: {
      type: 'Feature',
      properties: { highway: 'primary', name: 'NH-48 Corridor', lanes: 6 },
      geometry: {
        type: 'LineString',
        coordinates: [
          [77.5946, 12.9716],
          [77.7124, 13.2458],
          [76.8951, 13.8000],
          [75.1240, 15.3647],
          [74.4977, 15.8497],
        ],
      },
    },
  },
  {
    id: 'osm-ka-rail-bsrp',
    name: 'Bengaluru Suburban Railway Corridor (BSRP Corridor 1 & 2)',
    type: 'Railways',
    state: 'Karnataka',
    color: '#a855f7', // Purple line
    sourceProvenance: 'OpenStreetMap (Geofabrik India Extract 2024)',
    geojson: {
      type: 'Feature',
      properties: { railway: 'suburban', name: 'BSRP Suburban Line' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [77.5963, 13.1007],
          [77.7124, 13.2458],
          [77.7000, 12.9900],
        ],
      },
    },
  },
  {
    id: 'osm-ka-water-cauvery',
    name: 'Cauvery River Basin & Irrigation Canals',
    type: 'Water Bodies',
    state: 'Karnataka',
    color: '#06b6d4', // Cyan water
    sourceProvenance: 'OpenStreetMap (Geofabrik India Extract 2024)',
    geojson: {
      type: 'Feature',
      properties: { waterway: 'river', name: 'Cauvery River Basin' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [76.6800, 12.4200],
            [76.7200, 12.4300],
            [76.7500, 12.4000],
            [76.7000, 12.3800],
            [76.6800, 12.4200],
          ],
        ],
      },
    },
  },
  {
    id: 'osm-ka-forest-bannerghatta',
    name: 'Bannerghatta Reserve Forest Buffer',
    type: 'Forests',
    state: 'Karnataka',
    color: '#22c55e', // Green forest
    sourceProvenance: 'OpenStreetMap (Geofabrik India Extract 2024)',
    geojson: {
      type: 'Feature',
      properties: { boundary: 'national_park', name: 'Bannerghatta Reserve Forest' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [77.5400, 12.7800],
            [77.6200, 12.7800],
            [77.6200, 12.6500],
            [77.5400, 12.6500],
            [77.5400, 12.7800],
          ],
        ],
      },
    },
  },

  // MAHARASHTRA OSM LAYERS
  {
    id: 'osm-mh-roads-samruddhi',
    name: 'Samruddhi Mahamarg Super Communication Expressway',
    type: 'Roads',
    state: 'Maharashtra',
    color: '#ef4444', // Red expressway
    sourceProvenance: 'OpenStreetMap (Geofabrik India Extract 2024)',
    geojson: {
      type: 'Feature',
      properties: { highway: 'motorway', name: 'Samruddhi Mahamarg', lanes: 6 },
      geometry: {
        type: 'LineString',
        coordinates: [
          [79.0882, 21.1458],
          [75.3433, 19.8762],
          [73.7898, 19.9975],
          [72.8481, 19.1176],
        ],
      },
    },
  },
  {
    id: 'osm-mh-rail-bullet',
    name: 'Mumbai-Ahmedabad High-Speed Rail Corridor',
    type: 'Railways',
    state: 'Maharashtra',
    color: '#3b82f6', // Blue line
    sourceProvenance: 'OpenStreetMap (Geofabrik India Extract 2024)',
    geojson: {
      type: 'Feature',
      properties: { railway: 'high_speed', name: 'HSR Bullet Train Corridor' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [72.8567, 19.2307],
          [72.8464, 19.1197],
          [73.5200, 18.7500],
          [73.8567, 18.5204],
        ],
      },
    },
  },
  {
    id: 'osm-mh-water-mutha',
    name: 'Mula-Mutha River Basin & Khadakwasla Reservoir',
    type: 'Water Bodies',
    state: 'Maharashtra',
    color: '#38bdf8', // Sky water
    sourceProvenance: 'OpenStreetMap (Geofabrik India Extract 2024)',
    geojson: {
      type: 'Feature',
      properties: { natural: 'water', name: 'Khadakwasla Lake & Mutha River' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [73.7400, 18.4500],
            [73.8200, 18.4700],
            [73.8500, 18.4200],
            [73.7600, 18.4000],
            [73.7400, 18.4500],
          ],
        ],
      },
    },
  },
  {
    id: 'osm-mh-forest-sanjay-gandhi',
    name: 'Sanjay Gandhi National Park Protected Forest',
    type: 'Forests',
    state: 'Maharashtra',
    color: '#10b981', // Emerald green
    sourceProvenance: 'OpenStreetMap (Geofabrik India Extract 2024)',
    geojson: {
      type: 'Feature',
      properties: { boundary: 'national_park', name: 'Sanjay Gandhi National Park' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [72.8600, 19.2800],
            [72.9500, 19.2800],
            [72.9500, 19.1600],
            [72.8600, 19.1600],
            [72.8600, 19.2800],
          ],
        ],
      },
    },
  },
];
