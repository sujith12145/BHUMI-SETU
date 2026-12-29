# BhumiSetu land acquisition register

The default workspace implements a local demonstration of [problem statement 26016](https://drive.google.com/file/d/1MGq7j_LCSyvlu-3xZ_oHhXbYok6yUokx/view?usp=drivesdk). See the [proposal](../output/pdf/BHUMI-SETU-Proposal.pdf) and [editable version](../output/BHUMI-SETU-Proposal.docx).

## Start the pilot

For the current Docker pilot, use the [quick start](../README.md#quick-start). The example below describes the archived demo.

Use Node 22.13 or newer with built-in SQLite. Run `npm ci` on a fresh checkout. On Windows double-click [Start-BhumiSetu.cmd](../scripts/windows/Start-BhumiSetu.cmd) in `scripts/windows` or run `npm run dev -- --host 127.0.0.1 --port 5174`. Open the URL shown by Vite. The API runs alongside the UI. Static hosting of the dist folder alone does not include the API. To exercise the production service worker locally, run `npm run build` followed by `npm run preview`.

## Try a case

1. Open **Help & tools → Explore the 12 ha example**. Guntur starts with 12 ha proposed, 10 notified, 8 awarded and 6 in possession. The parcel schedule shows both a housing obligation and a boundary objection.
2. Open **Land map → Boundaries → Show example**. Select an indicative parcel and open its case. Export the example as a GeoJSON template. User overlays are temporary. Field coordinates appear separately.
3. Choose **New proposal** and add a fictional project and one or more parcels. Use a survey number unique within the village. Count a family only once per project. The user who enters counts is responsible for deduplication.
4. Submit, then follow **Next action** to switch demo roles and approve or return the case. Record a survey, notification and award. Record the payment and any R&R delivery. Resolve objections or stays before advancing. Each parcel needs its own possession record before the project can close.
5. In **Documents**, upload the same filename in the same case or parcel scope to add a version. Files are limited to PDF, JPEG and PNG up to 3 MiB. The **History** tab records decisions. **Audit log** lists workflow events across projects.
6. In **Filters**, change the dashboard metrics. In **Reports**, choose a grouping, filter cases, customise columns and save the view locally. Print or export to CSV. The cut-off is the current day in India. Acquisition is counted at award in this example. Payment totals subtract reversals.

## Local data and limits

The server initially creates 127 fictional projects in `.local-data/register.sqlite`. The role picker simulates access checks. State access is limited to Andhra Pradesh. The other pilot roles are nationwide. Documents, coordinates and local survey drafts are private test data only. This demo has no identity verification or encryption at rest. Keep it on loopback and use fictional records. Do not use real government or beneficiary data.

The register checks for changes every 15 seconds while visible and updates immediately after a local change. Before working offline, open the case online as Surveyor. An offline survey stays in IndexedDB until the server confirms it. Return to that case and parcel as Surveyor to sync or review a conflict. The local cache is browser-specific. GPS failures leave the position blank.

The current pilot uses in-app reminders and a historical duration comparison. It has no live state or treasury integration, official notifications, SMS dispatch, funds transfer, validated delay model or legal compliance certification. The map credits and licence are available via the map information button. The original specialist workspace remains available under **Help & tools** and uses separate sample data.

## Checks

- `npm test` runs the register HTTP tests and original project checks.
- `npm run typecheck` and `npm run build` check the application and build the browser bundle.
- `npm run test:mobile` exercises submission through closure in a temporary in-memory database. It needs Playwright and a Chromium browser. Set `BHUMI_PLAYWRIGHT_PATH` and `BHUMI_CHROME_PATH` when using external installations.

---

## Original specialist workspace notes

The historical notes below refer to the earlier prototype. Its technologies, demo routes, mock metrics and test totals differ from the default register described above.

### National Land Acquisition Intelligence, Monitoring & Decision Support System
> **“From Proposal to Possession — See. Understand. Predict. Act. Audit.”**

---

## 🏛️ Executive Summary

**BHUMI-SETU** is a national operational intelligence and decision-support platform designed to digitize, monitor, predict, and audit the end-to-end statutory land acquisition lifecycle across India (under the LARR Act 2013).

Instead of operating as a passive dashboard, BHUMI-SETU implements an operational feedback loop:
```text
                  SEE ➔ UNDERSTAND ➔ PREDICT ➔ ACT ➔ AUDIT
```

The system answers 7 core operational questions for executive officers:
1. **What is happening?** (National acquisition status & parcel digital twin)
2. **What is going wrong?** (Disputes, area mismatches, SLA breaches)
3. **Why is it going wrong?** (Explainable AI risk scoring engine)
4. **What will happen if nothing is done?** (Predicted completion delay in days)
5. **What action should the officer take?** (Prioritized administrative interventions)
6. **Who is responsible?** (Role & jurisdiction-scoped workflow task assignments)
7. **What changed after the action?** (Real-time delay reduction simulation & immutable audit log)

---

## 🎯 Demo Golden Path Walkthrough

To experience the full capability during a demonstration, follow this exact path:

1. **National Command Center (`/command-center`)**:
   - Inspect 1,284 national acquisition projects, ₹42,820 Cr budget, and 78.4% land acquired metrics.
2. **Geographic Drilldown**:
   - Click **Andhra Pradesh** ➔ Drilldown to **Guntur District** ➔ Open **NH-48 Corridor Expansion**.
3. **Project Digital Twin (`/projects/nh-48`)**:
   - Observe predicted completion delay (`+47 days`).
   - Click the prominent **`🤖 WHY IS THIS PROJECT DELAYED?`** button.
   - Inspect the 5 contributing risk factors (Ownership disputes 34%, Comp backlog 27%, R&R delay 19%, Document area mismatch 12%, Clearances 8%).
4. **GIS Land Intelligence (`/gis`)**:
   - Open GIS cadastral overlay map and select disputed parcel **`Survey No 128/2 (ULPIN-AP-GNT-1282)`**.
   - Inspect spatial boundary polygon, owner details, and dispute reasons.
5. **Smart Document AI (`/documents`)**:
   - Open scanned Title Deed `TITLE-DEED-1282.pdf`.
   - View the side-by-side **AI OCR Diff Comparison** highlighting the **0.36-acre discrepancy** between document (`5.18a`) and database record (`4.82a`).
6. **Compensation Command Center (`/compensation`)**:
   - Inspect the financial disbursement funnel and the **+354% Valuation Anomaly Flag** for Survey No 132/C.
7. **Field Operations PWA (`/field`)**:
   - Toggle to Mobile Field Officer view. Note the **IndexedDB Offline Queue Banner** (`12 records pending sync`).
8. **Action Center & What-If Recovery Simulator (`/action-center`)**:
   - Adjust the **Deploy Additional Field Officers** slider (`2 ➔ 5 officers`) and **Reduce Compensation Backlog** slider.
   - Observe real-time delay reduction recalculation (**-28 Days Saved**).
9. **Immutable Audit Log (`/audit`)**:
   - View the append-only audit trail logging all officer decisions with digital hashes.

---

## 🏗️ Architecture & Technology Stack

```text
                     Frontend (Next.js / React + Tailwind CSS + Lucide + Leaflet)
                                                  │
                                          REST / GeoJSON API
                                                  │
                    Backend (FastAPI Modular Server + PostGIS Engine + AI Models)
                                                  │
                       ┌──────────────────────────┼──────────────────────────┐
                       │                          │                          │
              PostgreSQL + PostGIS           Redis Cache               Document Store / S3
          (Spatial Parcels & Workflows)   (SLA & Analytics)         (PDFs & OCR Artifacts)
```

### Stack Breakdown
- **UI Framework**: React / Next.js, TypeScript, Tailwind CSS, Lucide Icons
- **GIS Mapping Engine**: Leaflet & React-Leaflet with PostGIS GeoJSON vector layers
- **AI & Explainable Risk**: Python Scikit-Learn / XGBoost delay predictor & PaddleOCR diff parser
- **State Management & Offline**: IndexedDB PWA offline queue + TanStack Query

---

## 🤖 Explainable AI Scoring Formula

Risk predictions use a deterministic, explainable scoring model weighted across 7 statutory factors:

$$\text{Risk Score} = (F_{\text{disputes}} \times 0.25) + (F_{\text{comp}} \times 0.20) + (F_{\text{doc}} \times 0.15) + (F_{\text{notif}} \times 0.15) + (F_{\text{rr}} \times 0.10) + (F_{\text{court}} \times 0.10) + (F_{\text{hist}} \times 0.05)$$

### Risk Bands
- **0 – 30**: LOW RISK (On Track)
- **31 – 60**: MEDIUM RISK (Attention Required)
- **61 – 80**: HIGH RISK (Delayed)
- **81 – 100**: CRITICAL RISK (Immediate Executive Action)

---

## 🔐 Role-Based Access Control (RBAC) Matrix

BHUMI-SETU supports 12 statutory administrative roles scoped by role & jurisdiction:
- **Central Ministry Officer**: All-India Macro Command Scope
- **DoLR Administrator**: Statutory Workflow & Policy Configuration
- **State Administrator**: State Level Acquisition Monitoring (e.g. AP)
- **District Collector / Authority**: Award Declaration, Compensation Approval & High Court Stays
- **Land Acquisition Officer (LAO)**: Sector Acquisition Management
- **Revenue Officer (Tahsil)**: Mandal Cadastral Record & Boundary Verification
- **R&R Officer**: Family Resettlement Colony Housing Allotments
- **Finance Officer**: Treasury Sanction & Direct Benefit Transfer (DBT) Releases
- **Field Officer**: Mobile GPS Geo-Tagging & Spot Photo Evidence Collection
- **Auditor / Vigilance**: Immutable Audit Log & Solatium Anomaly Scrutiny
- **Citizen / Landowner**: Public Status Lookup & Grievance Filing

---

## 💻 Local Development & Terminal Execution Commands

### 1. Prerequisites
- **Node.js**: `v18+` or `v20+`
- **Package Manager**: `npm`
- **Python** *(Optional, for FastAPI Backend Gateway)*: `3.10+` or `3.11+`

---

### 2. Quick Start (Web Application)

```bash
# 1. Install dependencies
npm install

# 2. Start Vite local development server
npm run dev
```

> **Live Application URL**: [`http://localhost:5173`](http://localhost:5173)

---

### 3. Automated Verification & Test Commands

BHUMI-SETU features **168 automated verification tests** across statutory business rules, RBAC role boundaries, and identity onboarding:

```bash
# Run ALL test suites sequentially (Case Engine + RBAC Matrix + Access Requests)
npm test

# 1. Statutory Case Engine & Business Rules (50/50 Tests)
npm run test:case-engine

# 2. RBAC Matrix Role Boundaries & Capability Checks (72/72 Tests)
npm run test:rbac

# 3. Officer Identity Verification & Access Approval Workflow (46/46 Tests)
npm run test:access-requests
```

---

### 4. Production Build & Linting

```bash
# Typecheck TypeScript definitions
npm run typecheck

# Lint source files with oxlint
npm run lint

# Compile optimized production bundle
npm run build

# Preview production build locally
npm run preview
```

---

### 5. Backend API Gateway & Health Check

```bash
# Verify Python backend syntax & compilation
python -m py_compile backend/app/api/acquisition_cases.py backend/app/main.py

# Verify FastAPI Gateway & PostgreSQL connection status
python -c "from backend.app.main import fastapi_app; print(fastapi_app.get_system_health())"
```

---

### 6. Golden Demonstration Personas

In demonstration mode, you can quickly switch roles using the top-bar profile selector or sign in using any of the following pre-configured demonstration accounts:

| Administrative Role | Username | Password | Jurisdiction | Default Workspace |
| :--- | :--- | :--- | :--- | :--- |
| **Central Ministry Officer** | `central_officer` | `Demo@2026` | National (All-India) | National Command Center |
| **State Administrator** | `ap_state_admin` | `Demo@2026` | Andhra Pradesh | State Analytics |
| **District Collector / CALA** | `guntur_collector` | `Demo@2026` | Guntur District | Action Center & Overrides |
| **Land Acquisition Officer** | `guntur_lao` | `Demo@2026` | Guntur Sector | Statutory Workflow & Hearings |
| **Revenue Officer / Tahsildar** | `revenue_officer` | `Demo@2026` | Tadikonda & Mangalagiri | Land Records Hub & Split-Screen |
| **R&R Officer** | `rr_officer` | `Demo@2026` | Guntur R&R Colonies | Resettlement & Plots |
| **Finance Officer** | `finance_officer` | `Demo@2026` | Guntur Treasury | Compensation & PFMS DBT |
| **Project Agency (NHAI)** | `project_agency` | `Demo@2026` | NH-48 Sector | Project Proposals & Requisitions |
| **Field Cadastral Surveyor** | `field_officer` | `Demo@2026` | Guntur Squad #3 | Field Mobile PWA (Offline Sync) |
| **National Auditor (CAG)** | `national_auditor` | `Demo@2026` | CAG Audit Cell | Immutable Audit Trail & Hashes |
| **Citizen Beneficiary** | `citizen_demo` | `Demo@2026` | Public Portal | Citizen Claim & Grievance Portal |

