import { useEffect, useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts';
import { evaluateCandidatesForRole } from '../engine/roleMatcher';
import type { CandidateRecord, JobRole, PageId } from '../types';
import { EmptyState } from '../components/EmptyState';

interface CandidateComparisonPageProps {
  candidates: CandidateRecord[];
  roles: JobRole[];
  selectedRoleId: string;
  onSelectRole: (roleId: string) => void;
  onNavigate: (page: PageId) => void;
  onSwitchToDemo: () => void;
}

export function CandidateComparisonPage({
  candidates,
  roles,
  selectedRoleId,
  onSelectRole,
  onNavigate,
  onSwitchToDemo,
}: CandidateComparisonPageProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    candidates.slice(0, 3).map((c) => c.id)
  );

  useEffect(() => {
    const valid = selectedIds.filter((id) => candidates.some((c) => c.id === id));
    if (valid.length < Math.min(2, candidates.length)) {
      setSelectedIds(candidates.slice(0, Math.min(3, candidates.length)).map((c) => c.id));
    } else if (valid.length !== selectedIds.length) {
      setSelectedIds(valid);
    }
  }, [candidates, selectedIds]);

  const activeRole = roles.find((r) => r.id === selectedRoleId) ?? roles[0];

  const comparedCandidates = useMemo(
    () => candidates.filter((c) => selectedIds.includes(c.id)),
    [candidates, selectedIds]
  );

  const matchResultsMap = useMemo(() => {
    if (!activeRole || candidates.length === 0) return new Map();
    const results = evaluateCandidatesForRole(candidates, activeRole);
    return new Map(results.map((r) => [r.candidateId, r]));
  }, [candidates, activeRole]);

  const toggleCandidate = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 2) return prev; // keep at least 2 when comparing
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  if (candidates.length === 0) {
    return (
      <EmptyState
        title="No candidates available to compare"
        description="Upload at least two PDF or DOCX resumes to compare education, technical skills, domain predictions, and role-matching scores side by side."
        onNavigate={onNavigate}
        onSwitchToDemo={onSwitchToDemo}
      />
    );
  }

  if (candidates.length < 2) {
    return (
      <EmptyState
        title="Need at least two candidates to compare"
        description="Currently only one uploaded resume is present in this session. Upload one more resume or switch to Synthetic Demo Data to use side-by-side comparison."
        onNavigate={onNavigate}
        onSwitchToDemo={onSwitchToDemo}
      />
    );
  }

  const chartData = comparedCandidates.map((c) => {
    const match = matchResultsMap.get(c.id);
    return {
      name: c.name.split(' ')[0],
      keywordScore: match?.keywordScore ?? 0,
      tfidfCosineScore: match?.tfidfCosineScore ?? 0,
      skillCount: c.allSkills.length,
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-[#FFF1F2]">
            Side-by-Side Candidate Comparison
          </h2>
          <p className="text-sm text-[#D6BFC5]">
            Select 2 to 4 candidates and benchmark them against a target role.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="compare-role-select" className="text-xs text-[#D6BFC5]">
            Target Role:
          </label>
          <select
            id="compare-role-select"
            value={activeRole?.id ?? ''}
            onChange={(e) => onSelectRole(e.target.value)}
            className="rounded-lg border border-[#57303D] bg-[#25121A] px-3 py-2 text-xs font-medium text-[#FFF1F2] focus:border-[#E63946] focus:outline-none"
          >
            {roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Multi-Select Candidate Bar */}
      <section className="rounded-xl border border-[#57303D] bg-[#25121A] p-4 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[#FFF1F2]">
            Select Candidates ({selectedIds.length} selected · min 2, max 4)
          </span>
          <span className="text-[#D6BFC5]">Click to toggle selection</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {candidates.map((c) => {
            const isSelected = selectedIds.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => toggleCandidate(c.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[#E63946] bg-[#650D1B] text-[#FFF1F2]'
                    : 'border-[#57303D] bg-[#321923] text-[#D6BFC5] hover:border-[#FF6B6B]/60 hover:text-[#FFF1F2]'
                }`}
              >
                {c.name}
              </button>
            );
          })}
        </div>
      </section>

      {/* Score & Skill Coverage Comparison Chart */}
      <section className="rounded-xl border border-[#57303D] bg-[#321923] p-5">
        <div className="mb-4">
          <h3 className="font-display text-base font-semibold text-[#FFF1F2]">
            Matching & Skill Comparison ({activeRole?.title})
          </h3>
          <p className="text-xs text-[#D6BFC5]">
            Comparing Keyword Match %, TF-IDF Cosine Similarity %, and total extracted skills
          </p>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 16, left: -12, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#57303D" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: '#FFF1F2', fontSize: 12 }}
                axisLine={{ stroke: '#57303D' }}
              />
              <YAxis
                tick={{ fill: '#D6BFC5', fontSize: 11 }}
                axisLine={{ stroke: '#57303D' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#25121A',
                  borderColor: '#57303D',
                  borderRadius: '8px',
                  color: '#FFF1F2',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar
                dataKey="keywordScore"
                name="Keyword Match %"
                fill="#E63946"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="tfidfCosineScore"
                name="TF-IDF Cosine %"
                fill="#FF6B6B"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="skillCount"
                name="Total Extracted Skills"
                fill="#FBBF24"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Side-by-Side Comparison Matrix Table */}
      <section className="rounded-xl border border-[#57303D] bg-[#321923] p-5 overflow-x-auto">
        <h3 className="mb-4 font-display text-base font-semibold text-[#FFF1F2]">
          Detailed Comparison Matrix
        </h3>
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#57303D] text-[#D6BFC5]">
              <th className="py-2.5 pr-4 font-medium w-44">Dimension</th>
              {comparedCandidates.map((c) => (
                <th key={c.id} className="py-2.5 px-3 font-semibold text-[#FFF1F2] min-w-[200px]">
                  {c.name}{' '}
                  <span className="font-mono font-normal text-[#D6BFC5]">({c.id})</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#57303D]/60">
            <tr>
              <td className="py-3 pr-4 font-medium text-[#D6BFC5]">Predicted Domain</td>
              {comparedCandidates.map((c) => (
                <td key={c.id} className="py-3 px-3 text-[#FF6B6B] font-medium">
                  {c.domainClassification.predictedDomain}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-3 pr-4 font-medium text-[#D6BFC5]">Education</td>
              {comparedCandidates.map((c) => (
                <td key={c.id} className="py-3 px-3 text-[#FFF1F2]">
                  {c.education[0] ?? 'Not detected'}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-3 pr-4 font-medium text-[#D6BFC5]">Experience Level</td>
              {comparedCandidates.map((c) => (
                <td key={c.id} className="py-3 px-3 text-[#FFF1F2]">
                  {c.experienceLevel}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-3 pr-4 font-medium text-[#D6BFC5]">Keyword Match Score</td>
              {comparedCandidates.map((c) => {
                const m = matchResultsMap.get(c.id);
                return (
                  <td
                    key={c.id}
                    className="py-3 px-3 font-mono tabular-nums font-semibold text-[#34D399]"
                  >
                    {(m?.keywordScore ?? 0).toFixed(1)}%
                  </td>
                );
              })}
            </tr>
            <tr>
              <td className="py-3 pr-4 font-medium text-[#D6BFC5]">TF-IDF Cosine Score</td>
              {comparedCandidates.map((c) => {
                const m = matchResultsMap.get(c.id);
                return (
                  <td
                    key={c.id}
                    className="py-3 px-3 font-mono tabular-nums font-semibold text-[#FF6B6B]"
                  >
                    {(m?.tfidfCosineScore ?? 0).toFixed(1)}%
                  </td>
                );
              })}
            </tr>
            <tr>
              <td className="py-3 pr-4 font-medium text-[#D6BFC5]">Matched Skills</td>
              {comparedCandidates.map((c) => {
                const m = matchResultsMap.get(c.id);
                return (
                  <td key={c.id} className="py-3 px-3 text-[#FFF1F2] leading-relaxed">
                    {m?.matchedSkills.length ? m.matchedSkills.join(' · ') : 'None'}
                  </td>
                );
              })}
            </tr>
            <tr>
              <td className="py-3 pr-4 font-medium text-[#D6BFC5]">Missing Skills</td>
              {comparedCandidates.map((c) => {
                const m = matchResultsMap.get(c.id);
                return (
                  <td key={c.id} className="py-3 px-3 text-[#D6BFC5] leading-relaxed">
                    {m?.missingSkills.length ? m.missingSkills.join(' · ') : 'None'}
                  </td>
                );
              })}
            </tr>
            <tr>
              <td className="py-3 pr-4 font-medium text-[#D6BFC5]">All Technical Skills</td>
              {comparedCandidates.map((c) => (
                <td key={c.id} className="py-3 px-3 text-[#D6BFC5] leading-relaxed">
                  {c.allSkills.join(' · ')}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </section>

      {/* Candidate Profile Summaries */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {comparedCandidates.map((c) => {
          const m = matchResultsMap.get(c.id);
          return (
            <div
              key={c.id}
              className="rounded-xl border border-[#57303D] bg-[#321923] p-5 space-y-2.5"
            >
              <div className="flex items-baseline justify-between">
                <h4 className="font-display text-base font-semibold text-[#FFF1F2]">
                  {c.name}
                </h4>
                <span className="font-mono text-xs tabular-nums text-[#FF6B6B]">
                  {c.allSkills.length} skills
                </span>
              </div>
              <div className="text-xs text-[#D6BFC5]">
                {c.domainClassification.predictedDomain} · {c.experienceLevel}
              </div>
              <p className="text-xs leading-relaxed text-[#FFF1F2]">
                {c.projects[0] || c.experience[0] || c.education[0] || 'No summary lines found.'}
              </p>
              <div className="border-t border-[#57303D] pt-2.5 text-xs text-[#D6BFC5]">
                Role fit for <strong className="text-[#FFF1F2]">{activeRole?.title}</strong>:{' '}
                <span className="font-mono text-[#34D399]">
                  {(m?.keywordScore ?? 0).toFixed(1)}% keyword
                </span>{' '}
                /{' '}
                <span className="font-mono text-[#FF6B6B]">
                  {(m?.tfidfCosineScore ?? 0).toFixed(1)}% TF-IDF
                </span>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
