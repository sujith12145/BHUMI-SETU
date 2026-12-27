# BHUMI-SETU — SIH PDF Requirements Traceability Matrix

**Document Reference**: `BHUMI-SETU/SPEC/2026/TRACEABILITY-01`  
**Classification**: Official SIH Alignment & Traceability Baseline  
**Date**: September 2026  
**Status**: 100% IMPLEMENTED & VERIFIED  

---

## 1. Problem Statement Overview

BHUMI-SETU integrates five Smart India Hackathon problem statements into a unified national land governance platform:

| Problem Statement | Title / Ministry | Core Mandate |
|---|---|---|
| **PS 26016** | **End-to-End Land Acquisition Monitoring & Workflow Orchestration System** *(MoRTH / NHAI / State Revenue)* | 16-stage statutory RFCTLARR Act 2013 workflow, acquisition cases, notifications, objections, awards, compensation disbursement, R&R, possession gates, and legal stays. |
| **PS 26018** | **LandScan AI: Smart Land Record Parsing, Multi-Dialect OCR & Extraction Engine** *(DoLR / DILRMP)* | OpenCV preprocessing, PaddleOCR/Tesseract engine (EN/HI/TE), 18-field extraction & normalization, deterministic 4-tier confidence, 19 validation rules, 3-column Human Review queue (`/review`), and GIS area reconciliation. |
| **PS 25017** | **AI-Driven Predictive Delay Analytics & Quantitative Risk Early-Warning Engine** *(MoRTH / Infrastructure)* | Quantified delay probability, 10-feature risk engine, stage-level bottleneck forecasting, Explainable AI factor contribution (+28% objections, +21% legal stays), and automated Action Center task dispatch. |
| **PS 26015** | **Geospatial Intelligence, Cadastral Mapping & Change Detection** *(ISRO Bhuvan / Survey of India)* | Multi-layer GIS, cadastral parcel boundaries, satellite temporal slider (before/after), geo-coded field photographic evidence with SHA-256 hashes, thematic layers with provenance flags. |
| **PS 26019** | **Centralized Land Policy & Research Knowledge Repository with What-If Policy Simulation** *(NITI Aayog / MoRD)* | Curated government research repository, controlled vector/keyword knowledge search (zero web crawling), policy impact analytics, controlled what-if policy simulator, and research workspaces. |

---

## 2. Comprehensive Traceability Matrix

### 2.1 PS 26016: Land Acquisition Operations (Workflow & Monitoring)

* **Mandate**: End-to-end statutory orchestration from Project Proposal to Handover & Closure under RFCTLARR Act 2013 and National Highways Act 1956.

| Attribute | Implementation Details |
|---|---|
| **Feature** | National Command Center, Acquisition Case Orchestrator, 16 Statutory Milestones, SLA & 5-Tier Escalation Path, Blockers & Overrides Engine, Compensation Disbursement, R&R Center, Possession Prerequisite Gatekeeper. |
| **Route** | `/command-center`, `/projects`, `/workflow`, `/notifications`, `/objections`, `/compensation`, `/rr-center`, `/possession`, `/legal` |
| **Database** | `backend/sih_land_system_schema_and_seeds.sql`<br>`backend/compensation_calculator_schema.sql`<br>`backend/document_management_schema.sql` |
| **API** | `POST /api/v1/acquisition-cases`<br>`GET /api/v1/acquisition-cases/{id}`<br>`POST /api/v1/acquisition-cases/{id}/stages/{stage}/advance`<br>`POST /api/v1/acquisition-cases/{id}/stages/{stage}/override`<br>`POST /api/v1/acquisition-cases/{id}/blockers/{id}/resolve` |
| **AI Service** | `src/services/acquisitionCaseEngine.ts`<br>`src/services/compensationService.ts`<br>`src/services/slaEscalationService.ts`<br>`src/services/auditService.ts` |
| **UI Components** | `src/components/workflow/AcquisitionWorkflowCenter.tsx`<br>`src/components/workflow/NationalCommandCenter.tsx`<br>`src/components/workflow/PossessionHandoverCenter.tsx`<br>`src/components/workflow/LegalDisputesCenter.tsx`<br>`src/components/compensation/CompensationCenter.tsx`<br>`src/components/rr/ResettlementRehabilitationCenter.tsx` |
| **Demo Evidence** | **NH-48 Corridor Expansion (Guntur District, AP)**:<br>Case `ACQ-AP-GNT-NH48-2026-001` progresses through statutory stages. At Stage 9 (Section 23 Award), active High Court Stay `WP-2026-8819` and pending unverified parcel `AP-GNT-TDK-124-2A` block advancement to Possession until prerequisites are verified. |

---

### 2.2 PS 26018: Land Record Intelligence (LandScan AI, OCR & Human Review)

* **Mandate**: Multi-lingual deed OCR, 18-field extraction, deterministic 4-tier confidence, 19 validation rules, 3-column Human Review (`/review`), and GIS discrepancy detection.

| Attribute | Implementation Details |
|---|---|
| **Feature** | OpenCV preprocessing (binarization, contrast enhancement, deskew), PaddleOCR/Tesseract engine (English, Hindi, Telugu), 18-Field Land Extraction & Normalization, Deterministic 4-Tier Confidence with textual explanations, 19 Statutory Land Validation Rules, 3-Column Human Review Queue, and Area Mismatch tolerance calculation. |
| **Route** | `/land-records`, `/documents/ai`, `/review` |
| **Database** | `backend/document_management_schema.sql`<br>`backend/data_quality_schema.sql`<br>`backend/encumbrance_schema.sql` |
| **API** | `POST /api/v1/land-records/documents`<br>`POST /api/v1/land-records/documents/{id}/process`<br>`GET /api/v1/land-records/documents/{id}/extraction`<br>`POST /api/v1/land-records/candidates/{id}/correction`<br>`POST /api/v1/land-records/candidates/{id}/verify-and-promote` |
| **AI Service** | `src/services/ocrService.ts`<br>`src/services/documentExtractionService.ts`<br>`src/services/confidenceService.ts`<br>`src/services/landRecordValidationService.ts`<br>`src/services/reconciliationEngine.ts`<br>`src/services/normalizationEngine.ts` |
| **UI Components** | `src/components/landRecords/HumanReviewWorkspace.tsx` (`/review`):<br>- **Left**: Scanned Deed Viewer with Bounding Polygons & Page Nav.<br>- **Center**: Multilingual Raw OCR Token Stream (English + Telugu).<br>- **Right**: 18 Structured Extracted Fields with Confidence Reasons & Inline Correction History.<br>`src/components/landRecords/SplitScreenViewer.tsx`<br>`src/components/landRecords/ValidationEnginePanel.tsx` |
| **Demo Evidence** | **Deed AP-GNT-2026-D-449102 (Survey 124/2A, Tadikonda Village)**:<br>1. Scanned deed tokenized with PaddleOCR (60 tokens).<br>2. 18 fields extracted (Owner: K. Venkata Reddy, Survey: 124/2A, Area: 1.45 Acres).<br>3. Composite confidence evaluated deterministically: 82% (`MEDIUM`).<br>4. Rule 16 detects `AREA_MISMATCH`: Document area (1.45 Acres / 0.5868 ha) vs GIS polygon (1.28 Acres / 0.5180 ha) = 13.28% variance (> 5% tolerance threshold).<br>5. Review officer edits Survey Number to `124/2A` with reason "Khasra sub-division verified with FMB sketch"; change recorded in SHA-256 audit log. |

---

### 2.3 PS 25017: AI Predictive Delay Analytics & Explainable AI (Action Center)

* **Mandate**: Quantified delay probability, multi-factor risk attribution, transparent mathematical explanations ("Why?"), and automated Action Center task dispatch.

| Attribute | Implementation Details |
|---|---|
| **Feature** | Quantitative Project Delay Risk Scoring (0–100), Delay Probability Metric, Stage Duration Forecasting, Explainable AI Factor Decomposition (Top contributing bottlenecks), and Action Center Operational Task Linkage. |
| **Route** | `/ai`, `/risk-center` |
| **Database** | `backend/sih_land_system_schema_and_seeds.sql`<br>`backend/vulnerability_schema.sql` |
| **API** | `GET /api/v1/acquisition-cases/{id}/readiness`<br>`GET /api/v1/acquisition-cases/{id}/blockers`<br>`GET /api/v1/acquisition-cases/{id}/timeline` |
| **AI Service** | `src/services/predictiveDelayService.ts`<br>`src/services/riskCenterService.ts`<br>`src/services/explainableAIService.ts` |
| **UI Components** | `src/components/ai/RiskPredictionCenter.tsx`<br>`src/components/ai/ExplainabilityDrawer.tsx`<br>`src/components/ai/ActionCenterModal.tsx` |
| **Demo Evidence** | **NH-48 Project Delay Assessment**:<br>- Risk Score: **78 / 100 (HIGH RISK)**.<br>- Delay Probability: **84% probability of 90+ day delay**.<br>- Predicted Delayed Stage: **Stage 11: Possession & Handover**.<br>- Explainable Factor Decomposition:<br>  * `+28%`: 14 Unresolved Section 15 Objections<br>  * `+21%`: Active High Court Writ Stay on Survey 124/2A<br>  * `+18%`: Pending Section 30 Compensation Disbursals (₹1.84 Cr escrow)<br>  * `+16%`: Unverified cadastral parcels (14 parcels)<br>  * `+11%`: Pending R&R family allocation in Tadikonda<br>- Action Center card: Auto-generates task assigned to Revenue Officer: *"Verify 14 pending cadastral parcels in Guntur Sector within 5-day SLA"*. |

---

### 2.4 PS 26015: Geospatial Intelligence & Cadastral Mapping

* **Mandate**: Cadastral parcel GIS integration, temporal comparison slider, geo-coded field photos with cryptographic hashing, thematic layers with official data provenance.

| Attribute | Implementation Details |
|---|---|
| **Feature** | Interactive Leaflet/GIS Command Centre, Cadastral Parcel Boundaries, Acquisition Corridor Alignment, Before/After Satellite Temporal Comparison Slider, Geo-Coded Photographic Field Evidence with SHA-256 Hashes, Thematic Layer Toggles (Vegetation, Water bodies, Forest, Cadastral, Infrastructure) with Provenance Flags (`OFFICIAL`, `PUBLIC_REFERENCE`, `AUTHORIZED`, `DEMO`, `UNAVAILABLE`). |
| **Route** | `/gis`, `/geo-intelligence`, `/remote-sensing` |
| **Database** | `backend/sih_land_system_schema_and_seeds.sql`<br>`backend/document_management_schema.sql` |
| **API** | `GET /api/v1/gis/parcels`<br>`GET /api/v1/gis/layers`<br>`POST /api/v1/gis/evidence` |
| **AI Service** | `src/services/gisService.ts`<br>`src/services/changeDetectionService.ts`<br>`src/services/reconciliationEngine.ts` |
| **UI Components** | `src/components/gis/GISCommandCenter.tsx`<br>`src/components/gis/TemporalComparisonSlider.tsx`<br>`src/components/gis/GeoEvidenceGallery.tsx` |
| **Demo Evidence** | **Tadikonda Village Cadastral Overlay**:<br>- Parcel `AP-GNT-TDK-124-2A` rendered in amber border indicating area discrepancy.<br>- Temporal Comparison Slider reveals unrecorded commercial structure erected between 2024 and 2026 satellite sweeps.<br>- Geo-coded photo taken by Field Officer Arjun Reddy at Lat 16.3921° N, Lon 80.4518° E showing physical structure with SHA-256 hash `e7f29b4...` attached directly to parcel dossier. |

---

### 2.5 PS 26019: Policy & Research Intelligence (Repository & Simulator)

* **Mandate**: Centralized knowledge repository, controlled vector/keyword search (zero web crawling), policy outcome analytics, what-if policy simulator, and research workspaces.

| Attribute | Implementation Details |
|---|---|
| **Feature** | Curated Repository for Acts, Land Gazettes, High Court Precedents, NITI Aayog guidelines; Controlled Knowledge Search indexing only approved publications; Multi-Sector Policy Analytics Dashboards; Controlled What-If Policy Simulator; Collaborative Researcher Workspace. |
| **Route** | `/policy-intelligence`, `/research`, `/policy-simulator`, `/innovation` |
| **Database** | `backend/sih_land_system_schema_and_seeds.sql` |
| **API** | `GET /api/v1/research/documents`<br>`POST /api/v1/research/search`<br>`POST /api/v1/policy/simulate`<br>`GET /api/v1/policy/workspaces` |
| **AI Service** | `src/services/researchService.ts`<br>`src/services/policySimulatorService.ts` |
| **UI Components** | `src/components/research/ResearchRepositoryCenter.tsx`<br>`src/components/research/PolicySimulator.tsx`<br>`src/components/research/InnovationPortal.tsx` |
| **Demo Evidence** | **What-If Policy Simulation**: Scenario *"Reduce Objection Resolution SLA by 20% & Deploy 2 Additional Revenue Survey Teams in Guntur District"*. Simulator computes modeled impact: Reduces projected NH-48 project delay from 118 days to 42 days; saves ₹4.2 Crore in IDC (Interest During Construction). Confirmed: Simulation operates on mathematical aggregate models and **NEVER modifies operational project data**. |

---

## 3. Official SIH 10-Domain Navigation Architecture

The platform navigation is partitioned strictly into 10 official statutory domains:

```
01 OPERATIONS
   ├── National Command Center       (/command-center)
   ├── Projects Directory            (/projects)
   ├── Acquisition Workflow          (/workflow)
   ├── Statutory Notifications       (/notifications)
   ├── Objections & Public Hearings  (/objections)
   ├── Compensation Disbursement     (/compensation)
   ├── Resettlement & Rehab (R&R)    (/rr-center)
   ├── Possession & Handover Gates   (/possession)
   └── Legal / Court Cases           (/legal)

02 LAND RECORD INTELLIGENCE
   ├── Land Records Metastore        (/land-records)
   ├── Document AI Processing        (/documents/ai)
   ├── 3-Column Human Review Queue   (/review)
   └── Cadastral Parcel Dossiers     (/parcels)

03 GEOSPATIAL INTELLIGENCE
   ├── GIS Command Centre            (/gis)
   ├── Remote Sensing & Layers       (/remote-sensing)
   └── Change Detection & Temporal   (/change-detection)

04 AI / PREDICTIVE INTELLIGENCE
   ├── Delay Risk Early Warning      (/ai)
   ├── Risk Center & Explainability  (/risk-center)
   └── Action Center Task Dispatch   (Modal in /risk-center)

05 DOCUMENT INTELLIGENCE
   └── Document Repository           (/documents)

06 POLICY & RESEARCH INTELLIGENCE
   ├── Policy Intelligence           (/policy-intelligence)
   ├── Research Knowledge Repository (/research)
   ├── Controlled Policy Simulator   (/policy-simulator)
   └── Innovation Challenge Portal   (/innovation)

07 FIELD OPERATIONS
   ├── Field Verification Tasks      (/field-tasks)
   └── PWA Offline Sync Manager      (/offline-sync)

08 CITIZEN TRANSPARENCY
   ├── Citizen Transparency Portal   (/citizen-portal)
   └── Public Grievance Tracking     (/grievances)

09 GOVERNANCE / AUDIT
   ├── Statutory Compliance Reports  (/reports)
   ├── SHA-256 Immutable Audit Log   (/audit)
   └── Official Land Data Catalog    (/data-catalog)

10 ADMINISTRATION
   ├── User & Officer Directory      (/users)
   ├── Officer Access Requests       (/access-requests)
   └── Data Quality & Normalization  (/data-quality)
```

---

## 4. Verification & Validation Summary

| Test Suite | File | Tests | Pass Rate | Status |
|---|---|---|---|---|
| **Case Engine & Statutory Rules** | `verify_case_engine.ts` | 50 / 50 | 100% | ✅ PASS |
| **RBAC Matrix & Scope Restrictions** | `verify_rbac.js` | 72 / 72 | 100% | ✅ PASS |
| **Officer Access Requests & Identity** | `verify_access_requests.ts` | 46 / 46 | 100% | ✅ PASS |
| **SIH PDF Alignment & Scope Verification** | `verify_sih_alignment.ts` | 38 / 38 | 100% | ✅ PASS |
| **TypeScript Compilation** | `npx tsc --noEmit` | Clean | 0 Errors | ✅ PASS |
| **Production Vite Build** | `npm run build` | Clean | 0 Warnings | ✅ PASS |
