import { useState } from 'react';
import { GlobalShell } from './components/layout/GlobalShell';
import { type ScreenTab } from './components/Sidebar';
import { NationalCommandCenter } from './components/NationalCommandCenter';
import { ProjectDigitalTwin } from './components/ProjectDigitalTwin';
import { GISLandIntelligence } from './components/GISLandIntelligence';
import { GeoIntelligence } from './components/GeoIntelligence';
import { PolicyIntelligence } from './components/PolicyIntelligence';
import { SmartLandRecords } from './components/SmartLandRecords';
import { ProposalWizard } from './components/ProposalWizard';
import { WorkflowEngine } from './components/WorkflowEngine';
import { WorkflowDesigner } from './components/admin/WorkflowDesigner';
import { SmartDocumentAI } from './components/SmartDocumentAI';
import { CompensationCenter } from './components/CompensationCenter';
import { RRCenter } from './components/RRCenter';
import { PossessionChecklist } from './components/PossessionChecklist';
import { ObjectionHearingCenter } from './components/ObjectionHearingCenter';
import { SIAHub } from './components/SIAHub';
import { LegalBlockerCenter } from './components/LegalBlockerCenter';
import { EncumbranceManagement } from './components/EncumbranceManagement';
import { ReadinessCenter } from './components/ReadinessCenter';
import { GamificationCenter } from './components/gamification/GamificationCenter';
import { ActionCenter } from './components/ActionCenter';
import { MobileFieldPWA } from './components/MobileFieldPWA';
import { CitizenPortal } from './components/CitizenPortal';
import { AnalyticsMIS } from './components/AnalyticsMIS';
import { AdminGovernance } from './components/AdminGovernance';
import { AdapterDashboard } from './components/admin/AdapterDashboard';
import { DigiLockerESignCenter } from './components/profile/DigiLockerESignCenter';
import { HumanReviewWorkspace } from './components/landRecords/HumanReviewWorkspace';
import { OfficialDataCatalog } from './components/dataCatalog/OfficialDataCatalog';
import { ReportStudio } from './components/reports/ReportStudio';
import { NotificationStudio } from './components/notifications/NotificationStudio';
import { AuditTrail } from './components/AuditTrail';
import { AIRiskCenter } from './components/AIRiskCenter';
import { AlertsCenter } from './components/AlertsCenter';
import { LoginScreen } from './components/LoginScreen';
import { UserSession } from './auth/types';
import { authService } from './auth/authService';
import { ROLE_CONFIG } from './auth/roleConfig';
import { ProtectedTab } from './authorization/ProtectedTab';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { Error404 } from './components/common/Error404';
import { Error403 } from './components/common/Error403';
import { Error500 } from './components/common/Error500';
import { GlobalSearchModal } from './components/search/GlobalSearchModal';
import { AccessRequestQueue } from './components/admin/AccessRequestQueue';
import { AccessRequestReviewWorkspace } from './components/admin/AccessRequestReviewWorkspace';
import { DemoControlPanel } from './components/admin/DemoControlPanel';
import { OfficerAccessRequestPage } from './components/auth/OfficerAccessRequestPage';
import { ShieldAlert, X } from 'lucide-react';

export function App() {
  const [currentUser, setCurrentUser] = useState<UserSession>(authService.getCurrentUser());
  const [currentTab, setCurrentTab] = useState<ScreenTab>('command-center');
  const [activeProjectId, setActiveProjectId] = useState<string>('proj-nh48');
  const [selectedParcelId, setSelectedParcelId] = useState<string>('p-10293');
  const [showAlertsModal, setShowAlertsModal] = useState<boolean>(false);
  const [showGlobalSearch, setShowGlobalSearch] = useState<boolean>(false);
  const [selectedAccessRequestId, setSelectedAccessRequestId] = useState<string | null>(null);
  const [showDemoBenchModal, setShowDemoBenchModal] = useState<boolean>(false);
  const [showOfficerRequestPortal, setShowOfficerRequestPortal] = useState<boolean>(false);

  const handleSelectDemoUser = (user: UserSession) => {
    authService.setCurrentUser(user);
    setCurrentUser(user);
    const defaultTab = ROLE_CONFIG[user.role]?.defaultTab || 'command-center';
    setCurrentTab(defaultTab as ScreenTab);
  };

  const handleSelectProject = (projId: string) => {
    setActiveProjectId(projId);
    setCurrentTab('project-twin');
  };

  const handleSelectParcel = (parcelId: string) => {
    setSelectedParcelId(parcelId);
    setCurrentTab('gis-map');
  };

  const handleNavigateHome = () => {
    const defaultTab = ROLE_CONFIG[currentUser.role]?.defaultTab || 'command-center';
    setCurrentTab(defaultTab as ScreenTab);
  };

  // Breadcrumb Context Mapper
  const getBreadcrumbs = (tab: ScreenTab): string[] => {
    switch (tab) {
      case 'command-center':
        return ['National Overview', 'Command Center'];
      case 'project-twin':
        return ['Projects', 'Andhra Pradesh', 'Guntur Sector', 'NH-48 Corridor Expansion'];
      case 'gis-map':
        return ['GIS Land Intelligence', 'PostGIS Cadastral Layer', 'Parcel Registry'];
      case 'geo-intelligence':
        return ['Geospatial Intelligence Studio', 'SIH 26015 Remote Sensing', 'Environmental Analysis & Field Images'];
      case 'policy-intelligence':
        return ['Policy & Research Intelligence', 'SIH 26019 Platform', 'Evidence-Based Governance & Simulator'];
      case 'land-records':
        return ['Smart Land Records Intelligence', 'SIH 26018 AI Digitization', '15-Field Extraction & Validation Studio'];
      case 'proposals':
        return ['Statutory Proposals', 'Scrutiny Wizard'];
      case 'workflow':
        return ['Statutory Acquisition Workflow', '14-Stage SLA Tracker'];
      case 'workflow-designer':
        return ['Admin Governance', 'Configurable Workflow Designer', 'State Templates & Rules Engine'];
      case 'documents':
        return ['Smart Document AI', 'OCR Conflict Diff Viewer'];
      case 'compensation':
        return ['Compensation Command Center', 'DBT Disbursement Funnel'];
      case 'rr-center':
        return ['Rehabilitation & Resettlement', 'Affected Family Entitlements'];
      case 'possession':
        return ['Physical Possession Checklist', 'Handover Certificate'];
      case 'objections':
        return ['Objection & Hearing Management', 'RFCTLARR Sec 15-23 Studio'];
      case 'sia':
        return ['Social Impact Assessment', 'Public Consultation & Gram Sabha'];
      case 'legal':
        return ['Legal Blocker Board', 'Court Case & Stay Order Tracker'];
      case 'encumbrances':
        return ['Encumbrance & Mortgage Management', 'Sub-Registrar Dues & NOC Resolution'];
      case 'readiness':
        return ['Acquisition Readiness Score', 'Statutory 6-Parameter Audit Engine'];
      case 'leaderboard':
        return ['Performance Gamification', 'District & Officer Leaderboards', '7 Achievement Badges Studio'];
      case 'action-center':
        return ['Executive Action Center', 'What-If Recovery Simulator'];
      case 'field-pwa':
        return ['Field Operations Mobile PWA', 'Offline Queue Status'];
      case 'citizen':
        return ['Citizen Transparency Portal', 'Public Parcel Status Lookup'];
      case 'analytics':
        return ['National MIS Analytics', 'State Performance Index'];
      case 'admin':
        return ['RBAC Governance', 'Jurisdiction Scope Matrix'];
      case 'access-requests':
        return ['Authorizing Officer Governance', 'Official Access Requests', 'Identity Scrutiny & RBAC Provisioning'];
      case 'adapters':
        return ['Admin Governance', 'Government API Adapters', 'Health & Sandbox Studio'];
      case 'digilocker-esign':
        return ['Admin Governance', 'DigiLocker & e-Sign Integration', 'Vault & PKI Studio'];
      case 'review':
        return ['Land Record Intelligence', 'Human Review Queue', '3-Column Scrutiny Workspace'];
      case 'data-catalog':
        return ['Governance & Audit', 'Official Land Data Catalog', 'Statutory Datasets & ISRO Remote Sensing'];
      case 'reports':
        return ['Executive MIS & Report Builder', 'Statutory 10 Pre-built Library', 'Custom Studio'];
      case 'audit':
        return ['Immutable Audit Trail', 'Event Stream'];
      case 'alerts-center':
        return ['Automated Alerts', 'SLA Breach & Escalation Center'];
      default:
        return ['National Overview'];
    }
  };

  if (currentTab === 'login') {
    return (
      <LoginScreen
        onLoginSuccess={(user) => {
          handleSelectDemoUser(user);
        }}
      />
    );
  }

  return (
    <GlobalShell
      currentTab={currentTab}
      onSelectTab={setCurrentTab}
      currentUser={currentUser}
      onSelectDemoUser={handleSelectDemoUser}
      unreadAlertsCount={17}
      onOpenAlerts={() => setShowAlertsModal(true)}
      onOpenSearch={() => setShowGlobalSearch(true)}
      breadcrumbs={getBreadcrumbs(currentTab)}
    >
      {currentTab === 'command-center' && (
        <ProtectedTab
          user={currentUser}
          tabId="command-center"
          tabTitle="National Command Center"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="National Command Center" onGoBack={handleNavigateHome}>
            <NationalCommandCenter
              onSelectProject={handleSelectProject}
              onNavigateTab={setCurrentTab}
              currentUser={currentUser}
            />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'project-twin' && (
        <ProtectedTab
          user={currentUser}
          tabId="project-twin"
          tabTitle="Project Digital Twin"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="Project Digital Twin" onGoBack={handleNavigateHome}>
            <ProjectDigitalTwin
              projectId={activeProjectId}
              onNavigateTab={setCurrentTab}
              onSelectParcel={handleSelectParcel}
            />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'ai' && (
        <ProtectedTab
          user={currentUser}
          tabId="ai"
          tabTitle="AI Risk Center"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="AI Risk Center" onGoBack={handleNavigateHome}>
            <AIRiskCenter
              onNavigateTab={setCurrentTab}
              onSelectProject={handleSelectProject}
            />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'gis-map' && (
        <ProtectedTab
          user={currentUser}
          tabId="gis-map"
          tabTitle="GIS Land Intelligence"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="GIS Land Intelligence" onGoBack={handleNavigateHome}>
            <GISLandIntelligence
              selectedParcelId={selectedParcelId}
              onNavigateTab={setCurrentTab}
            />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'geo-intelligence' && (
        <ProtectedTab
          user={currentUser}
          tabId="geo-intelligence"
          tabTitle="Geospatial Intelligence Studio (SIH 26015)"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="Geospatial Intelligence Studio" onGoBack={handleNavigateHome}>
            <GeoIntelligence
              onNavigateTab={setCurrentTab}
              onSelectParcel={handleSelectParcel}
            />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'policy-intelligence' && (
        <ProtectedTab
          user={currentUser}
          tabId="policy-intelligence"
          tabTitle="Policy & Research Intelligence (SIH 26019)"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="Policy & Research Intelligence" onGoBack={handleNavigateHome}>
            <PolicyIntelligence
              onNavigateTab={setCurrentTab}
              currentUser={currentUser}
            />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'land-records' && (
        <ProtectedTab
          user={currentUser}
          tabId="land-records"
          tabTitle="Smart Land Record Intelligence (SIH 26018)"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="Smart Land Records Intelligence" onGoBack={handleNavigateHome}>
            <SmartLandRecords
              onNavigateTab={setCurrentTab}
              onSelectParcel={handleSelectParcel}
              currentUser={currentUser}
            />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'proposals' && (
        <ProtectedTab
          user={currentUser}
          tabId="proposals"
          tabTitle="Statutory Proposal Wizard"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="Statutory Proposal Wizard" onGoBack={handleNavigateHome}>
            <ProposalWizard onNavigateTab={setCurrentTab} currentUser={currentUser} />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'workflow' && (
        <ProtectedTab
          user={currentUser}
          tabId="workflow"
          tabTitle="Acquisition Workflow"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="Acquisition Workflow Engine" onGoBack={handleNavigateHome}>
            <WorkflowEngine onNavigateTab={setCurrentTab} currentUser={currentUser} />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'workflow-designer' && (
        <ProtectedTab
          user={currentUser}
          tabId="workflow-designer"
          tabTitle="Configurable Workflow Designer"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="Configurable Workflow Designer" onGoBack={handleNavigateHome}>
            <WorkflowDesigner user={currentUser} onNavigateTab={setCurrentTab} />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'documents' && (
        <ProtectedTab
          user={currentUser}
          tabId="documents"
          tabTitle="Smart Document AI"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="Smart Document AI" onGoBack={handleNavigateHome}>
            <SmartDocumentAI onNavigateTab={setCurrentTab} />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'compensation' && (
        <ProtectedTab
          user={currentUser}
          tabId="compensation"
          tabTitle="Compensation Center"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="Compensation Center" onGoBack={handleNavigateHome}>
            <CompensationCenter onNavigateTab={setCurrentTab} currentUser={currentUser} />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'rr-center' && (
        <ProtectedTab
          user={currentUser}
          tabId="rr-center"
          tabTitle="R&R Management Center"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="R&R Management Center" onGoBack={handleNavigateHome}>
            <RRCenter onNavigateTab={setCurrentTab} />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'possession' && (
        <ProtectedTab
          user={currentUser}
          tabId="possession"
          tabTitle="Physical Possession Checklist"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="Physical Possession Checklist" onGoBack={handleNavigateHome}>
            <PossessionChecklist onNavigateTab={setCurrentTab} currentUser={currentUser} />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'objections' && (
        <ProtectedTab
          user={currentUser}
          tabId="objections"
          tabTitle="Objection & Hearing Management"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="Objection & Hearing Management" onGoBack={handleNavigateHome}>
            <ObjectionHearingCenter user={currentUser} />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'sia' && (
        <ProtectedTab
          user={currentUser}
          tabId="sia"
          tabTitle="Social Impact Assessment"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="Social Impact Assessment" onGoBack={handleNavigateHome}>
            <SIAHub user={currentUser} />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'legal' && (
        <ProtectedTab
          user={currentUser}
          tabId="legal"
          tabTitle="Legal Blocker Board"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="Legal Blocker Board" onGoBack={handleNavigateHome}>
            <LegalBlockerCenter user={currentUser} />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'encumbrances' && (
        <ProtectedTab
          user={currentUser}
          tabId="encumbrances"
          tabTitle="Encumbrance & Mortgage Management"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="Encumbrance Management" onGoBack={handleNavigateHome}>
            <EncumbranceManagement onNavigateTab={setCurrentTab} currentUser={currentUser} />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'readiness' && (
        <ProtectedTab
          user={currentUser}
          tabId="readiness"
          tabTitle="Acquisition Readiness Score Engine"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="Acquisition Readiness Score" onGoBack={handleNavigateHome}>
            <ReadinessCenter user={currentUser} onNavigateTab={setCurrentTab} />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'leaderboard' && (
        <ProtectedTab
          user={currentUser}
          tabId="leaderboard"
          tabTitle="Performance Gamification & Leaderboards"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="Performance Gamification & Leaderboards" onGoBack={handleNavigateHome}>
            <GamificationCenter user={currentUser} onNavigateTab={setCurrentTab} />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'action-center' && (
        <ProtectedTab
          user={currentUser}
          tabId="action-center"
          tabTitle="Executive Action Center"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="Executive Action Center" onGoBack={handleNavigateHome}>
            <ActionCenter onNavigateTab={setCurrentTab} />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'field-pwa' && (
        <ProtectedTab
          user={currentUser}
          tabId="field-pwa"
          tabTitle="Mobile Field Operations PWA"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="Mobile Field Operations PWA" onGoBack={handleNavigateHome}>
            <MobileFieldPWA onNavigateTab={setCurrentTab} />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'citizen' && (
        <ProtectedTab
          user={currentUser}
          tabId="citizen"
          tabTitle="Citizen Public Portal"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="Citizen Transparency Portal" onGoBack={handleNavigateHome}>
            <CitizenPortal onNavigateTab={setCurrentTab} />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'analytics' && (
        <ProtectedTab
          user={currentUser}
          tabId="analytics"
          tabTitle="National Analytics & MIS"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="National Analytics & MIS" onGoBack={handleNavigateHome}>
            <AnalyticsMIS />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'admin' && (
        <ProtectedTab
          user={currentUser}
          tabId="admin"
          tabTitle="RBAC Governance & Scope Matrix"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="RBAC Governance & Scope Matrix" onGoBack={handleNavigateHome}>
            <AdminGovernance />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'access-requests' && (
        <ProtectedTab
          user={currentUser}
          tabId="access-requests"
          tabTitle="Officer Access Requests & Identity Scrutiny"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="Officer Access Requests" onGoBack={handleNavigateHome}>
            {selectedAccessRequestId ? (
              <AccessRequestReviewWorkspace
                requestId={selectedAccessRequestId}
                currentUser={currentUser}
                onBackToQueue={() => setSelectedAccessRequestId(null)}
                onLoginAsApprovedOfficer={(user) => {
                  handleSelectDemoUser(user);
                  setSelectedAccessRequestId(null);
                }}
              />
            ) : (
              <AccessRequestQueue
                currentUser={currentUser}
                onSelectRequest={(reqId) => setSelectedAccessRequestId(reqId)}
                onOpenNewRequestModal={() => setShowOfficerRequestPortal(true)}
                onOpenDemoBench={() => setShowDemoBenchModal(true)}
              />
            )}
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'adapters' && (
        <ProtectedTab
          user={currentUser}
          tabId="adapters"
          tabTitle="Government API Adapters"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="Government API Integration Adapters" onGoBack={handleNavigateHome}>
            <AdapterDashboard user={currentUser} onNavigateTab={setCurrentTab} />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'audit' && (
        <ProtectedTab
          user={currentUser}
          tabId="audit"
          tabTitle="Immutable Audit Trail"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="Immutable Audit Trail" onGoBack={handleNavigateHome}>
            <AuditTrail currentUser={currentUser} />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'alerts-center' && (
        <ProtectedTab
          user={currentUser}
          tabId="alerts-center"
          tabTitle="Automated Alerts & Escalation Center"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="Alerts & Escalation Center" onGoBack={handleNavigateHome}>
            <AlertsCenter onNavigateTab={setCurrentTab} />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'notifications' && (
        <ProtectedTab
          user={currentUser}
          tabId="notifications"
          tabTitle="Notification & Transparency Studio"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="Notification & Transparency Studio" onGoBack={handleNavigateHome}>
            <NotificationStudio />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'digilocker-esign' && (
        <ProtectedTab
          user={currentUser}
          tabId="digilocker-esign"
          tabTitle="DigiLocker & e-Sign Integration"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="DigiLocker & e-Sign Integration" onGoBack={handleNavigateHome}>
            <DigiLockerESignCenter onNavigateTab={setCurrentTab} />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'review' && (
        <ProtectedTab
          user={currentUser}
          tabId="review"
          tabTitle="Human Review Queue & Scrutiny"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="Human Review Queue" onGoBack={handleNavigateHome}>
            <HumanReviewWorkspace onNavigateTab={setCurrentTab} />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {currentTab === 'data-catalog' && (
        <ProtectedTab
          user={currentUser}
          tabId="data-catalog"
          tabTitle="Official Government Land Data Catalog"
          onNavigateHome={handleNavigateHome}
        >
          <ErrorBoundary fallbackTitle="Official Data Catalog" onGoBack={handleNavigateHome}>
            <OfficialDataCatalog />
          </ErrorBoundary>
        </ProtectedTab>
      )}

      {/* Fallback 404 Page when Tab requested is invalid */}
      {!['command-center', 'project-twin', 'ai', 'gis-map', 'geo-intelligence', 'policy-intelligence', 'land-records', 'review', 'proposals', 'workflow', 'workflow-designer', 'documents', 'compensation', 'rr-center', 'possession', 'objections', 'sia', 'legal', 'encumbrances', 'readiness', 'leaderboard', 'action-center', 'field-pwa', 'citizen', 'analytics', 'admin', 'access-requests', 'adapters', 'digilocker-esign', 'data-catalog', 'reports', 'notifications', 'audit', 'alerts-center', 'login'].includes(currentTab) && (
        <Error404 onNavigateTab={setCurrentTab} requestedRoute={`/${currentTab}`} />
      )}

      {/* Global Urgent Alerts Modal */}
      {showAlertsModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 relative">
            <button
              onClick={() => setShowAlertsModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 border-b border-slate-800 pb-3">
              <ShieldAlert className="w-6 h-6 text-red-400" />
              <div>
                <h3 className="text-base font-black text-white">NATIONAL URGENT ALERTS CENTER</h3>
                <p className="text-xs text-slate-400">17 Critical items requiring immediate executive intervention</p>
              </div>
            </div>

            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1 text-xs">
              <div className="bg-red-950/40 border border-red-800 p-3 rounded-xl flex justify-between items-center">
                <div>
                  <div className="font-bold text-red-200">NH-48 Guntur Expansion</div>
                  <div className="text-[11px] text-slate-300">18 Ownership title dispute parcels overdue for Award</div>
                </div>
                <button
                  onClick={() => {
                    setShowAlertsModal(false);
                    handleSelectProject('proj-nh48');
                  }}
                  className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded"
                >
                  Resolve →
                </button>
              </div>

              <div className="bg-amber-950/40 border border-amber-800 p-3 rounded-xl flex justify-between items-center">
                <div>
                  <div className="font-bold text-amber-200">Bhogapuram Airport Project</div>
                  <div className="text-[11px] text-slate-300">High Court Stay Injunction on 12 parcels</div>
                </div>
                <button
                  onClick={() => {
                    setShowAlertsModal(false);
                    setCurrentTab('action-center');
                  }}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded"
                >
                  Action →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Global Search Modal Overlay (Ctrl+K Launcher) */}
      <GlobalSearchModal
        isOpen={showGlobalSearch}
        onClose={() => setShowGlobalSearch(false)}
        onSelectEntity={(entity) => {
          if (entity.entityType === 'PROJECT') setCurrentTab('project-twin');
          else if (entity.entityType === 'PARCEL') setCurrentTab('gis-map');
          else if (entity.entityType === 'DOCUMENT') setCurrentTab('documents');
          else if (entity.entityType === 'NOTIFICATION') setCurrentTab('notifications');
          else if (entity.entityType === 'OBJECTION') setCurrentTab('objections');
          else if (entity.entityType === 'BENEFICIARY') setCurrentTab('compensation');
        }}
      />

      {/* Demonstration Scenario Control Bench Modal */}
      {showDemoBenchModal && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="max-w-4xl w-full my-8">
            <DemoControlPanel
              currentUser={currentUser}
              onSelectRequest={(reqId) => {
                setSelectedAccessRequestId(reqId);
                setShowDemoBenchModal(false);
                setCurrentTab('access-requests');
              }}
              onLoginAsUser={(u) => {
                handleSelectDemoUser(u);
                setShowDemoBenchModal(false);
              }}
              onClose={() => setShowDemoBenchModal(false)}
            />
          </div>
        </div>
      )}

      {/* Officer Access Request Portal Modal */}
      {showOfficerRequestPortal && (
        <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-md z-50 flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="w-full max-w-5xl my-4">
            <OfficerAccessRequestPage
              onBackToLogin={() => setShowOfficerRequestPortal(false)}
              onNavigateToQueue={() => {
                setShowOfficerRequestPortal(false);
                setCurrentTab('access-requests');
              }}
            />
          </div>
        </div>
      )}
    </GlobalShell>
  );
}

export default App;
