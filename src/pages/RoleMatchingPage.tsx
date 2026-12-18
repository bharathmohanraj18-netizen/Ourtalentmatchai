import { useMemo, useState } from 'react';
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
import { CheckCircle2, XCircle, BookOpen, Info } from 'lucide-react';
import { evaluateCandidatesForRole } from '../engine/roleMatcher';
import type { CandidateRecord, JobRole, PageId } from '../types';
import { EmptyState } from '../components/EmptyState';

interface RoleMatchingPageProps {
  candidates: CandidateRecord[];
  roles: JobRole[];
  selectedRoleId: string;
  onSelectRole: (roleId: string) => void;
  onNavigate: (page: PageId) => void;
  onSwitchToDemo: () => void;
}

export function RoleMatchingPage({
  candidates,
  roles,
  selectedRoleId,
  onSelectRole,
  onNavigate,
  onSwitchToDemo,
}: RoleMatchingPageProps) {
  const activeRole = roles.find((r) => r.id === selectedRoleId) ?? roles[0];
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>('');

  const matchResults = useMemo(() => {
    if (!activeRole || candidates.length === 0) return [];
    return evaluateCandidatesForRole(candidates, activeRole);
  }, [candidates, activeRole]);

  const focusedMatch =
    matchResults.find((m) => m.candidateId === selectedCandidateId) ??
    matchResults[0] ??
    null;

  if (candidates.length === 0) {
    return (
      <EmptyState
        title="No candidates available for role matching"
        description="Upload PDF or DOCX resumes to compute deterministic Keyword Matching and TF-IDF Cosine Similarity scores against our four intern roles."
        onNavigate={onNavigate}
        onSwitchToDemo={onSwitchToDemo}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h2 className="font-display text-xl font-bold text-[#FFF1F2]">
          Role Matching & TF-IDF Similarity Engine
        </h2>
        <p className="text-sm text-[#D6BFC5]">
          Select a target internship role to rank candidates using exact Keyword Matching and TF-IDF Cosine Similarity.
        </p>
      </div>

      {/* Role Selector Tabs */}
      <div className="flex flex-wrap gap-2 rounded-xl border border-[#57303D] bg-[#25121A] p-2">
        {roles.map((role) => {
          const isSelected = activeRole?.id === role.id;
          return (
            <button
              key={role.id}
              type="button"
              onClick={() => {
                onSelectRole(role.id);
                setSelectedCandidateId('');
              }}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                isSelected
                  ? 'bg-[#E63946] text-[#FFF1F2]'
                  : 'text-[#D6BFC5] hover:bg-[#321923] hover:text-[#FFF1F2]'
              }`}
            >
              {role.title}
            </button>
          );
        })}
      </div>

      {/* Active Role Requirements Summary */}
      {activeRole && (
        <section className="rounded-xl border border-[#57303D] bg-[#321923] p-5 space-y-4">
          <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
            <div>
              <div className="text-xs text-[#FF6B6B]">
                {activeRole.domain} · {activeRole.experienceTarget}
              </div>
              <h3 className="mt-1 font-display text-lg font-bold text-[#FFF1F2]">
                {activeRole.title}
              </h3>
              <p className="mt-1 max-w-3xl text-xs leading-relaxed text-[#D6BFC5]">
                {activeRole.summary}
              </p>
            </div>
            <div className="text-xs text-[#D6BFC5] shrink-0">
              <span className="font-mono tabular-nums text-[#FFF1F2]">
                {activeRole.requiredSkills.length}
              </span>{' '}
              required skills ·{' '}
              <span className="font-mono tabular-nums text-[#FFF1F2]">
                {activeRole.preferredSkills.length}
              </span>{' '}
              preferred
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-[#57303D] pt-4 md:grid-cols-2">
            <div>
              <div className="text-xs font-medium text-[#FFF1F2]">Required Skills</div>
              <div className="mt-1 text-xs leading-relaxed text-[#D6BFC5]">
                {activeRole.requiredSkills.join(' · ')}
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-[#FFF1F2]">Preferred Skills</div>
              <div className="mt-1 text-xs leading-relaxed text-[#D6BFC5]">
                {activeRole.preferredSkills.join(' · ')}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Score Chart + Focused Skill Gap */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Top Candidates Grouped Bar Chart */}
        <section className="rounded-xl border border-[#57303D] bg-[#321923] p-5 lg:col-span-7">
          <div className="mb-4">
            <h3 className="font-display text-base font-semibold text-[#FFF1F2]">
              Keyword Score vs. TF-IDF Cosine Similarity
            </h3>
            <p className="text-xs text-[#D6BFC5]">
              Top 10 candidates ranked for {activeRole?.title} (both scores displayed separately)
            </p>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={matchResults.slice(0, 10).map((m) => ({
                  name: m.candidateName.split(' ')[0],
                  keywordScore: m.keywordScore,
                  tfidfCosineScore: m.tfidfCosineScore,
                }))}
                margin={{ top: 8, right: 12, left: -12, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#57303D" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#D6BFC5', fontSize: 11 }}
                  axisLine={{ stroke: '#57303D' }}
                />
                <YAxis
                  domain={[0, 100]}
                  unit="%"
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
                <Legend wrapperStyle={{ fontSize: '12px', color: '#D6BFC5' }} />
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
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Skill Gap & Learning Recommendations */}
        {focusedMatch && (
          <section className="rounded-xl border border-[#57303D] bg-[#321923] p-5 lg:col-span-5 space-y-4">
            <div className="border-b border-[#57303D] pb-3">
              <div className="text-xs text-[#D6BFC5]">
                Skill Gap Analysis · {focusedMatch.candidateId}
              </div>
              <h3 className="mt-0.5 font-display text-lg font-bold text-[#FFF1F2]">
                {focusedMatch.candidateName}
              </h3>

              <div className="mt-3 space-y-2.5">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[#D6BFC5]">Keyword Match Score</span>
                    <span className="font-mono tabular-nums font-semibold text-[#34D399]">
                      {focusedMatch.keywordScore.toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#170B10]">
                    <div
                      className="h-2 rounded-full bg-[#34D399]"
                      style={{ width: `${Math.min(100, focusedMatch.keywordScore)}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[#D6BFC5]">TF-IDF Cosine Similarity</span>
                    <span className="font-mono tabular-nums font-semibold text-[#FF6B6B]">
                      {focusedMatch.tfidfCosineScore.toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#170B10]">
                    <div
                      className="h-2 rounded-full bg-[#E63946]"
                      style={{ width: `${Math.min(100, focusedMatch.tfidfCosineScore)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <div className="flex items-center gap-1.5 font-medium text-[#34D399]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Matched Skills ({focusedMatch.matchedSkills.length})
                </div>
                <p className="mt-1 text-[#FFF1F2] leading-relaxed">
                  {focusedMatch.matchedSkills.length > 0
                    ? focusedMatch.matchedSkills.join(' · ')
                    : 'None of the required skills matched yet.'}
                </p>
              </div>

              <div>
                <div className="flex items-center gap-1.5 font-medium text-[#FF6B6B]">
                  <XCircle className="h-3.5 w-3.5" />
                  Missing Required Skills ({focusedMatch.missingSkills.length})
                </div>
                <p className="mt-1 text-[#D6BFC5] leading-relaxed">
                  {focusedMatch.missingSkills.length > 0
                    ? focusedMatch.missingSkills.join(' · ')
                    : 'All required skills for this role are present.'}
                </p>
              </div>

              {focusedMatch.suggestedLearningAreas.length > 0 && (
                <div className="border-t border-[#57303D] pt-3">
                  <div className="flex items-center gap-1.5 font-medium text-[#FBBF24]">
                    <BookOpen className="h-3.5 w-3.5" />
                    Suggested Learning Areas
                  </div>
                  <ul className="mt-2 max-h-40 space-y-2 overflow-y-auto pr-1">
                    {focusedMatch.suggestedLearningAreas.map((tip) => (
                      <li
                        key={tip.skill}
                        className="rounded-lg border border-[#57303D]/70 bg-[#25121A] p-2.5"
                      >
                        <div className="font-medium text-[#FFF1F2]">
                          {tip.skill} · {tip.category}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#D6BFC5]">
                          {tip.recommendation}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        )}
      </div>

      {/* Full Ranked Matching Table */}
      <section className="rounded-xl border border-[#57303D] bg-[#321923] p-5 space-y-3">
        <div>
          <h3 className="font-display text-base font-semibold text-[#FFF1F2]">
            All Candidates Ranked for {activeRole?.title}
          </h3>
          <p className="text-xs text-[#D6BFC5]">
            Click any row to inspect matched skills, missing skills, and learning recommendations
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#57303D] text-[#D6BFC5]">
                <th className="py-2.5 pr-3 font-medium">Rank</th>
                <th className="py-2.5 px-3 font-medium">Candidate</th>
                <th className="py-2.5 px-3 font-medium text-right">Keyword Match</th>
                <th className="py-2.5 px-3 font-medium text-right">TF-IDF Cosine</th>
                <th className="py-2.5 px-3 font-medium">Matched</th>
                <th className="py-2.5 pl-3 font-medium">Missing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#57303D]/60">
              {matchResults.map((row, idx) => {
                const isSelected = focusedMatch?.candidateId === row.candidateId;
                return (
                  <tr
                    key={row.candidateId}
                    onClick={() => setSelectedCandidateId(row.candidateId)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-[#650D1B]/45' : 'hover:bg-[#25121A]'
                    }`}
                  >
                    <td className="py-3 pr-3 font-mono tabular-nums text-[#D6BFC5]">
                      #{idx + 1}
                    </td>
                    <td className="py-3 px-3 font-medium text-[#FFF1F2] whitespace-nowrap">
                      {row.candidateName}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#34D399]">
                      {row.keywordScore.toFixed(1)}%
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#FF6B6B]">
                      {row.tfidfCosineScore.toFixed(1)}%
                    </td>
                    <td className="py-3 px-3 text-[#D6BFC5] max-w-xs truncate">
                      {row.matchedSkills.join(', ') || 'None'}
                    </td>
                    <td className="py-3 pl-3 text-[#D6BFC5] max-w-xs truncate">
                      {row.missingSkills.join(', ') || 'None'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Methodology & Algorithm Limitations */}
      <section className="rounded-xl border border-[#57303D] bg-[#25121A] p-5 space-y-2 text-xs leading-relaxed text-[#D6BFC5]">
        <div className="flex items-center gap-2 font-display text-sm font-semibold text-[#FFF1F2]">
          <Info className="h-4 w-4 text-[#FF6B6B]" />
          Calculation Methodology & Algorithm Limitations
        </div>
        <p>
          <strong className="text-[#FFF1F2]">1. Keyword Matching Score:</strong>{' '}
          Calculated as <span className="font-mono text-[#FFF1F2]">(Matched Required Skills / Total Required Skills) × 100</span> using dictionary-normalized skills extracted from the resume.
        </p>
        <p>
          <strong className="text-[#FFF1F2]">2. TF-IDF Cosine Similarity:</strong>{' '}
          All active resumes and the selected role description are lowercased, cleaned, tokenized, and filtered against English stopwords. Each document is transformed into an L2-normalized TF-IDF vector (<span className="font-mono text-[#FFF1F2]">tf × (log((N+1)/(df+1)) + 1)</span>), and cosine similarity measures angular overlap between the resume and role text.
        </p>
        <p>
          <strong className="text-[#FFF1F2]">Limitations & Human-in-the-Loop Policy:</strong>{' '}
          TF-IDF rewards lexical overlap and term frequency rather than deep semantic equivalence, and shorter resumes may yield different norms than verbose CVs. All scores serve strictly as decision-support signals—never as automated rejection criteria.
        </p>
      </section>
    </div>
  );
}
