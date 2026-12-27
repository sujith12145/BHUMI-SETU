# BHUMI-SETU — SIH Presentation Backup & Fallback Package

This document contains all pre-configured demo credentials, official data sources, offline fallback procedures, and architectural summaries required for seamless presentation during the Smart India Hackathon Grand Finale.

---

## 🔑 1. Pre-Configured Demo Credentials (5 Roles)

All accounts can be accessed directly from the **Role Switcher Dropdown** in the top navigation bar or via the Login Screen (`/login`).

| Role ID | Role Title | Official User Name | Jurisdiction Scope | Default Tab | Auth Mode | Access Privileges |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `usr-central-admin` | **Central Ministry Officer** | Rajesh Kumar Sharma | All India (National) | Command Center (`/command-center`) | Real GOV SSO | Full Read/Write across 28 States & National Analytics |
| `usr-state-admin-ka` | **State Administrator (KA)** | Dr. Ananth Kumar | Karnataka State (Code 29) | Analytics MIS (`/analytics`) | Official Session | Statewide land records, LGD codes, Gazette approvals |
| `usr-dc-guntur` | **District Collector (Guntur)** | Smt. V. Prasanna Lakshmi | Guntur District, AP | Action Center (`/action-center`) | Official Session | Section 19 approvals, Award determination, Objections |
| `usr-lao-nhai` | **Land Acquisition Officer** | Er. Suresh Varma | NH-48 Sector (Guntur) | Proposal Wizard (`/proposals`) | Official Session | Field Khata verification, Valuation, DBT sanction |
| `usr-citizen-pattadar` | **Citizen / Landowner** | Ramesh V. Gowda | Bengaluru Rural / Guntur | Citizen Portal (`/citizen`) | Public Session | Claim tracking, ULPIN lookup, Grievance filing |

---

## 🌐 2. Official Data Sources & Provenance Attribution Directory

| Data Domain | Official Agency / Source | Dataset & Repository URL | Attribution & License | Integration Format |
| :--- | :--- | :--- | :--- | :--- |
| **Karnataka Boundaries** | KSRSAC & Survey of India | [KSRSAC Portal](https://ksrsac.karnataka.gov.in/) & `yashveeeeeeer/india-geodata` | Public Administrative Data (CC BY 4.0) | GeoJSON (State + 5 Districts + 50 Talukas) |
| **Maharashtra Boundaries** | MRSAC & Settlement Commissioner | [MRSAC Portal](https://mrsac.gov.in/) & `yashveeeeeeer/india-geodata` | Public Administrative Data (CC BY 4.0) | GeoJSON (State + 5 Districts + 50 Talukas) |
| **LGD Directory Codes** | Ministry of Panchayati Raj | [LGD Portal](https://lgdirectory.gov.in/) | Official LGD 2026 Directory | LGD State 29 (KA) & State 27 (MH) Schema |
| **OpenStreetMap Vectors** | OpenStreetMap Contributors | [Geofabrik Asia India Extract](https://download.geofabrik.de/asia/india.html) | Open Data Commons Open Database License (ODbL) | GeoJSON LineString (Highways, Rail) & Polygons (Water, Forest) |
| **AP Mee Bhoomi Data** | CCLA Andhra Pradesh | [Mee Bhoomi Portal](https://meebhoomi.ap.gov.in/) | Public Revenue Data | Cadastral Khata & Survey Parcels |
| **Karnataka Bhoomi** | Revenue Dept Karnataka | [Bhoomi Land Records](https://landrecords.karnataka.gov.in/) | Synthetic Demo Data based on Bhoomi Structure | Survey 123/2A, Acres+Guntas, Bhoomi Land Classes |
| **Maharashtra Mahabhulekh** | Mahabhumi 7/12 Portal | [Mahabhulekh Portal](https://bhulekh.mahabhumi.gov.in/) | Synthetic Demo Data based on Mahabhulekh Structure | Gat No 142/3, Hectares, 7/12 Extract #8812 |

---

## 🛡️ 3. Offline & Connectivity Fallback Procedures

In case of internet disruption during the live demo:

### A. Progressive Web App (PWA) Offline Engine
- All 1,000 land parcels, 14-stage workflow states, LGD directory records, and GeoJSON boundaries are locally cached using Service Worker and **IndexedDB (`BhumiSetuOfflineDB`)**.
- The PWA operates completely offline at `http://localhost:5173`.
- Field submissions made in offline mode queue locally in IndexedDB and display background sync status badges (`PENDING_SYNC`).

### B. Static Build Local Server Launch
If node process needs to be restarted:
```bash
# Production Bundle Build
npx vite build

# Run Local Preview Server
npx vite preview --port 5173
```

### C. Immediate Role Switch Fallback
- If a role session is locked, hover over the **User Account Badge** in the header to trigger the instant 1-click Role Switcher menu.
- Alternatively, click **"Switch Role Session"** in the sidebar footer to jump to `/login`.

---

## 📐 4. System Architectural Architecture & Technology Stack Summary

- **Frontend Core**: React 18, TypeScript, Vite, Tailwind CSS, Lucide React Icons.
- **GIS Mapping Engine**: Leaflet 1.9, React-Leaflet, PostGIS Client-Side Spatial Service (`spatialService.ts`).
- **AI & Analytics**: Custom XGBoost Classifier (`projectDelayRiskModel.ts`), SHAP Feature Attribution (`featureExtractor.ts`), What-If Policy Simulator (`policySimulatorService.ts`).
- **Data Persistence & Cache**: Service Worker (`sw.js`), Web App Manifest (`manifest.json`), IndexedDB (`indexedDbService.ts`), Seed Data Stores.
- **Security & Integrity**: Role-Based Access Control (`roleConfig.ts`), Verhoeff Aadhaar Checksum Algorithm (`verhoeff.ts`), Immutable SHA-256 Event Logger (`auditService.ts`).
