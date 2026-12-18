import { useMemo, useState } from 'react';
import { FileSpreadsheet, FileDown } from 'lucide-react';
import { evaluateCandidatesForRole } from '../engine/roleMatcher';
import {
  downloadCandidateComparisonReport,
  downloadDomainClassificationReport,
  downloadIndividualCandidateReport,
  downloadResumeExtractionReport,
  downloadRoleMatchingReport,
  downloadSkillAnalysisReport,
} from '../engine/reportGenerator';
import type {
  CandidateRecord,
  DataSourceMode,
  JobRole,
  PageId,
} from '../types';
import { EmptyState } from '../components/EmptyState';

interface ReportsPageProps {
  candidates: CandidateRecord[];
  roles: JobRole[];
  dataSourceMode: DataSourceMode;
  onNavigate: (page: PageId) => void;
  onSwitchToDemo: () => void;
}

export function ReportsPage({
  candidates,
  roles,
  dataSourceMode,
  onNavigate,
  onSwitchToDemo,
}: ReportsPageProps) {
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>(
    candidates[0]?.id ?? ''
  );
  const [selectedRoleId, setSelectedRoleId] = useState<string>(roles[0]?.id ?? '');
  const [compareIds, setCompareIds] = useState<string[]>(() =>
    candidates.slice(0, 3).map((c) => c.id)
  );
  const [lastExportMessage, setLastExportMessage] = useState<string | null>(null);

  const activeCandidate =
    candidates.find((c) => c.id === selectedCandidateId) ?? candidates[0];
  const activeRole = roles.find((r) => r.id === selectedRoleId) ?? roles[0];

  const roleResults = useMemo(() => {
    if (!activeRole || candidates.length === 0) return [];
    return evaluateCandidatesForRole(candidates, activeRole);
  }, [candidates, activeRole]);

  const activeCandidateAllRoles = useMemo(() => {
    if (!activeCandidate) return [];
    return roles
      .map((r) => {
        const res = evaluateCandidatesForRole([activeCandidate], r);
        return res[0];
      })
      .filter(Boolean);
  }, [activeCandidate, roles]);

  if (candidates.length === 0) {
    return (
      <EmptyState
        title="No data available to export"
        description="Upload candidate resumes or switch to Synthetic Demo Data to generate downloadable CSV and red-themed PDF recruitment reports."
        onNavigate={onNavigate}
        onSwitchToDemo={onSwitchToDemo}
      />
    );
  }

  const notifyExport = (label: string, format: 'CSV' | 'PDF') => {
    setLastExportMessage(`Downloaded ${label} (${format}) successfully.`);
  };

  const toggleCompareCandidate = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 2) return prev;
        return prev.filter((item) => item !== id);
      }
      return [...prev.slice(-3), id];
    });
  };

  const comparedCandidates = candidates.filter((c) =>
    (compareIds.length >= 2 ? compareIds : candidates.slice(0, 2).map((x) => x.id)).includes(
      c.id
    )
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h2 className="font-display text-xl font-bold text-[#FFF1F2]">
          Downloadable Recruitment Reports
        </h2>
        <p className="text-sm text-[#D6BFC5]">
          Export structured CSV spreadsheets and red-themed PDF reports directly from the active{' '}
          {dataSourceMode === 'demo' ? 'SYNTHETIC DEMO DATA' : 'Uploaded Session'} dataset.
        </p>
      </div>

      {lastExportMessage && (
        <div className="rounded-xl border border-[#34D399]/50 bg-[#25121A] px-4 py-3 text-xs text-[#34D399]">
          {lastExportMessage}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* 1. Individual Candidate Report */}
        <section className="rounded-xl border border-[#57303D] bg-[#321923] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div>
              <h3 className="font-display text-base font-semibold text-[#FFF1F2]">
                01. Individual Candidate Report
              </h3>
              <p className="mt-1 text-xs text-[#D6BFC5]">
                Complete extracted profile, education, certifications, projects, and role scores for one applicant.
              </p>
            </div>
            <div>
              <label htmlFor="report-candidate" className="block text-xs text-[#D6BFC5] mb-1">
                Select Candidate:
              </label>
              <select
                id="report-candidate"
                value={activeCandidate?.id ?? ''}
                onChange={(e) => setSelectedCandidateId(e.target.value)}
                className="w-full rounded-lg border border-[#57303D] bg-[#170B10] px-3 py-2 text-xs text-[#FFF1F2] focus:border-[#E63946] focus:outline-none"
              >
                {candidates.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.id})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (!activeCandidate) return;
                downloadIndividualCandidateReport(
                  activeCandidate,
                  activeCandidateAllRoles,
                  'csv',
                  dataSourceMode
                );
                notifyExport(`Individual Report (${activeCandidate.name})`, 'CSV');
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-[#57303D] bg-[#25121A] px-3.5 py-2 text-xs font-medium text-[#FFF1F2] hover:border-[#E63946] cursor-pointer"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-[#34D399]" />
              Download CSV
            </button>
            <button
              type="button"
              onClick={() => {
                if (!activeCandidate) return;
                downloadIndividualCandidateReport(
                  activeCandidate,
                  activeCandidateAllRoles,
                  'pdf',
                  dataSourceMode
                );
                notifyExport(`Individual Report (${activeCandidate.name})`, 'PDF');
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-[#E63946] px-3.5 py-2 text-xs font-semibold text-[#FFF1F2] hover:bg-[#B91C32] cursor-pointer"
            >
              <FileDown className="h-3.5 w-3.5" />
              Download PDF
            </button>
          </div>
        </section>

        {/* 2. Resume Extraction Report */}
        <section className="rounded-xl border border-[#57303D] bg-[#321923] p-5 flex flex-col justify-between gap-4">
          <div>
            <h3 className="font-display text-base font-semibold text-[#FFF1F2]">
              02. Resume Extraction Report
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#D6BFC5]">
              Roster table summarizing extracted names, emails, phone numbers, primary education, experience level, and skill counts for all {candidates.length} candidates.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                downloadResumeExtractionReport(candidates, 'csv', dataSourceMode);
                notifyExport('Resume Extraction Report', 'CSV');
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-[#57303D] bg-[#25121A] px-3.5 py-2 text-xs font-medium text-[#FFF1F2] hover:border-[#E63946] cursor-pointer"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-[#34D399]" />
              Download CSV
            </button>
            <button
              type="button"
              onClick={() => {
                downloadResumeExtractionReport(candidates, 'pdf', dataSourceMode);
                notifyExport('Resume Extraction Report', 'PDF');
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-[#E63946] px-3.5 py-2 text-xs font-semibold text-[#FFF1F2] hover:bg-[#B91C32] cursor-pointer"
            >
              <FileDown className="h-3.5 w-3.5" />
              Download PDF
            </button>
          </div>
        </section>

        {/* 3. Skill Analysis Report */}
        <section className="rounded-xl border border-[#57303D] bg-[#321923] p-5 flex flex-col justify-between gap-4">
          <div>
            <h3 className="font-display text-base font-semibold text-[#FFF1F2]">
              03. Skill Analysis Report
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#D6BFC5]">
              Frequency and category distribution across all 9 technical skill categories, listing pool coverage percentages and matching candidates.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                downloadSkillAnalysisReport(candidates, 'csv', dataSourceMode);
                notifyExport('Skill Analysis Report', 'CSV');
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-[#57303D] bg-[#25121A] px-3.5 py-2 text-xs font-medium text-[#FFF1F2] hover:border-[#E63946] cursor-pointer"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-[#34D399]" />
              Download CSV
            </button>
            <button
              type="button"
              onClick={() => {
                downloadSkillAnalysisReport(candidates, 'pdf', dataSourceMode);
                notifyExport('Skill Analysis Report', 'PDF');
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-[#E63946] px-3.5 py-2 text-xs font-semibold text-[#FFF1F2] hover:bg-[#B91C32] cursor-pointer"
            >
              <FileDown className="h-3.5 w-3.5" />
              Download PDF
            </button>
          </div>
        </section>

        {/* 4. Domain Classification Report */}
        <section className="rounded-xl border border-[#57303D] bg-[#321923] p-5 flex flex-col justify-between gap-4">
          <div>
            <h3 className="font-display text-base font-semibold text-[#FFF1F2]">
              04. Domain Classification Report
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#D6BFC5]">
              Predicted engineering domains, evidence point margins, and matched keyword signals across all candidates.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                downloadDomainClassificationReport(candidates, 'csv', dataSourceMode);
                notifyExport('Domain Classification Report', 'CSV');
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-[#57303D] bg-[#25121A] px-3.5 py-2 text-xs font-medium text-[#FFF1F2] hover:border-[#E63946] cursor-pointer"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-[#34D399]" />
              Download CSV
            </button>
            <button
              type="button"
              onClick={() => {
                downloadDomainClassificationReport(candidates, 'pdf', dataSourceMode);
                notifyExport('Domain Classification Report', 'PDF');
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-[#E63946] px-3.5 py-2 text-xs font-semibold text-[#FFF1F2] hover:bg-[#B91C32] cursor-pointer"
            >
              <FileDown className="h-3.5 w-3.5" />
              Download PDF
            </button>
          </div>
        </section>

        {/* 5. Role Matching Report */}
        <section className="rounded-xl border border-[#57303D] bg-[#321923] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div>
              <h3 className="font-display text-base font-semibold text-[#FFF1F2]">
                05. Role Matching Report
              </h3>
              <p className="mt-1 text-xs text-[#D6BFC5]">
                Ranked candidate scores combining Keyword Match %, TF-IDF Cosine Similarity %, matched skills, and missing skills for a chosen role.
              </p>
            </div>
            <div>
              <label htmlFor="report-role" className="block text-xs text-[#D6BFC5] mb-1">
                Target Role:
              </label>
              <select
                id="report-role"
                value={activeRole?.id ?? ''}
                onChange={(e) => setSelectedRoleId(e.target.value)}
                className="w-full rounded-lg border border-[#57303D] bg-[#170B10] px-3 py-2 text-xs text-[#FFF1F2] focus:border-[#E63946] focus:outline-none"
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (!activeRole) return;
                downloadRoleMatchingReport(activeRole, roleResults, 'csv', dataSourceMode);
                notifyExport(`Role Matching (${activeRole.title})`, 'CSV');
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-[#57303D] bg-[#25121A] px-3.5 py-2 text-xs font-medium text-[#FFF1F2] hover:border-[#E63946] cursor-pointer"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-[#34D399]" />
              Download CSV
            </button>
            <button
              type="button"
              onClick={() => {
                if (!activeRole) return;
                downloadRoleMatchingReport(activeRole, roleResults, 'pdf', dataSourceMode);
                notifyExport(`Role Matching (${activeRole.title})`, 'PDF');
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-[#E63946] px-3.5 py-2 text-xs font-semibold text-[#FFF1F2] hover:bg-[#B91C32] cursor-pointer"
            >
              <FileDown className="h-3.5 w-3.5" />
              Download PDF
            </button>
          </div>
        </section>

        {/* 6. Candidate Comparison Report */}
        <section className="rounded-xl border border-[#57303D] bg-[#321923] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div>
              <h3 className="font-display text-base font-semibold text-[#FFF1F2]">
                06. Candidate Comparison Report
              </h3>
              <p className="mt-1 text-xs text-[#D6BFC5]">
                Side-by-side comparison of 2–4 selected candidates for {activeRole?.title}.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
              {candidates.map((c) => {
                const isSelected = comparedCandidates.some((x) => x.id === c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleCompareCandidate(c.id)}
                    className={`rounded-md border px-2.5 py-1 text-[11px] transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#E63946] bg-[#650D1B] text-[#FFF1F2]'
                        : 'border-[#57303D] bg-[#170B10] text-[#D6BFC5]'
                    }`}
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={comparedCandidates.length < 2}
              onClick={() => {
                if (!activeRole) return;
                downloadCandidateComparisonReport(
                  activeRole,
                  comparedCandidates,
                  roleResults,
                  'csv',
                  dataSourceMode
                );
                notifyExport('Candidate Comparison Report', 'CSV');
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-[#57303D] bg-[#25121A] px-3.5 py-2 text-xs font-medium text-[#FFF1F2] hover:border-[#E63946] disabled:opacity-50 cursor-pointer"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-[#34D399]" />
              Download CSV
            </button>
            <button
              type="button"
              disabled={comparedCandidates.length < 2}
              onClick={() => {
                if (!activeRole) return;
                downloadCandidateComparisonReport(
                  activeRole,
                  comparedCandidates,
                  roleResults,
                  'pdf',
                  dataSourceMode
                );
                notifyExport('Candidate Comparison Report', 'PDF');
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-[#E63946] px-3.5 py-2 text-xs font-semibold text-[#FFF1F2] hover:bg-[#B91C32] disabled:opacity-50 cursor-pointer"
            >
              <FileDown className="h-3.5 w-3.5" />
              Download PDF
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
