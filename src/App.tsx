import { useEffect, useState } from 'react';
import { Layout } from './components/Layout';
import { DEMO_CANDIDATES, JOB_ROLES } from './data/demoData';
import { CandidateComparisonPage } from './pages/CandidateComparisonPage';
import { DashboardPage } from './pages/DashboardPage';
import { DomainClassificationPage } from './pages/DomainClassificationPage';
import { ReportsPage } from './pages/ReportsPage';
import { ResumeAnalysisPage } from './pages/ResumeAnalysisPage';
import { ResumeUploadPage } from './pages/ResumeUploadPage';
import { RoleMatchingPage } from './pages/RoleMatchingPage';
import { SkillIdentificationPage } from './pages/SkillIdentificationPage';
import type { CandidateRecord, DataSourceMode, PageId } from './types';

const STORAGE_KEY_UPLOADED = 'talentmatch_uploaded_candidates_v1';

function loadStoredUploadedCandidates(): CandidateRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_UPLOADED);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CandidateRecord[]) : [];
  } catch {
    return [];
  }
}

export function App() {
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [uploadedCandidates, setUploadedCandidates] = useState<CandidateRecord[]>(() =>
    loadStoredUploadedCandidates()
  );
  const [dataSourceMode, setDataSourceMode] = useState<DataSourceMode>(() =>
    loadStoredUploadedCandidates().length > 0 ? 'uploaded' : 'demo'
  );
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>(
    DEMO_CANDIDATES[0]?.id ?? ''
  );
  const [selectedRoleId, setSelectedRoleId] = useState<string>(JOB_ROLES[0]?.id ?? '');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_UPLOADED, JSON.stringify(uploadedCandidates));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [uploadedCandidates]);

  const activeCandidates =
    dataSourceMode === 'demo' ? DEMO_CANDIDATES : uploadedCandidates;

  const handleAddAnalyzedCandidates = (newCandidates: CandidateRecord[]) => {
    setUploadedCandidates((prev) => [...prev, ...newCandidates]);
    setDataSourceMode('uploaded');
    if (newCandidates[0]) {
      setSelectedCandidateId(newCandidates[0].id);
    }
  };

  const handleClearUploaded = () => {
    setUploadedCandidates([]);
    try {
      localStorage.removeItem(STORAGE_KEY_UPLOADED);
    } catch {
      // Ignore storage errors
    }
    setSelectedCandidateId(DEMO_CANDIDATES[0]?.id ?? '');
  };

  const handleModeChange = (mode: DataSourceMode) => {
    setDataSourceMode(mode);
    const nextPool = mode === 'demo' ? DEMO_CANDIDATES : uploadedCandidates;
    setSelectedCandidateId(nextPool[0]?.id ?? '');
  };

  return (
    <Layout
      activePage={activePage}
      onNavigate={setActivePage}
      dataSourceMode={dataSourceMode}
      onModeChange={handleModeChange}
      demoCount={DEMO_CANDIDATES.length}
      uploadedCount={uploadedCandidates.length}
      onClearUploaded={handleClearUploaded}
    >
      {activePage === 'dashboard' && (
        <DashboardPage
          candidates={activeCandidates}
          roles={JOB_ROLES}
          dataSourceMode={dataSourceMode}
          onNavigate={setActivePage}
          onSelectCandidate={setSelectedCandidateId}
          onSwitchToDemo={() => handleModeChange('demo')}
        />
      )}

      {activePage === 'upload' && (
        <ResumeUploadPage
          existingUploaded={uploadedCandidates}
          onAddAnalyzedCandidates={handleAddAnalyzedCandidates}
          onClearUploaded={handleClearUploaded}
          onNavigate={setActivePage}
        />
      )}

      {activePage === 'analysis' && (
        <ResumeAnalysisPage
          candidates={activeCandidates}
          selectedCandidateId={selectedCandidateId}
          onSelectCandidate={setSelectedCandidateId}
          onNavigate={setActivePage}
          onSwitchToDemo={() => handleModeChange('demo')}
        />
      )}

      {activePage === 'skills' && (
        <SkillIdentificationPage
          candidates={activeCandidates}
          onNavigate={setActivePage}
          onSwitchToDemo={() => handleModeChange('demo')}
        />
      )}

      {activePage === 'domains' && (
        <DomainClassificationPage
          candidates={activeCandidates}
          onNavigate={setActivePage}
          onSwitchToDemo={() => handleModeChange('demo')}
        />
      )}

      {activePage === 'matching' && (
        <RoleMatchingPage
          candidates={activeCandidates}
          roles={JOB_ROLES}
          selectedRoleId={selectedRoleId}
          onSelectRole={setSelectedRoleId}
          onNavigate={setActivePage}
          onSwitchToDemo={() => handleModeChange('demo')}
        />
      )}

      {activePage === 'comparison' && (
        <CandidateComparisonPage
          candidates={activeCandidates}
          roles={JOB_ROLES}
          selectedRoleId={selectedRoleId}
          onSelectRole={setSelectedRoleId}
          onNavigate={setActivePage}
          onSwitchToDemo={() => handleModeChange('demo')}
        />
      )}

      {activePage === 'reports' && (
        <ReportsPage
          candidates={activeCandidates}
          roles={JOB_ROLES}
          dataSourceMode={dataSourceMode}
          onNavigate={setActivePage}
          onSwitchToDemo={() => handleModeChange('demo')}
        />
      )}
    </Layout>
  );
}

export default App;
