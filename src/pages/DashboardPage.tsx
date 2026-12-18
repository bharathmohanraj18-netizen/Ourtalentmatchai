import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Upload, FileSearch, Target, FileDown, ArrowRight } from 'lucide-react';
import {
  DOMAINS,
  type CandidateRecord,
  type DataSourceMode,
  type JobRole,
  type PageId,
} from '../types';
import { evaluateCandidatesForRole } from '../engine/roleMatcher';
import { EmptyState } from '../components/EmptyState';

interface DashboardPageProps {
  candidates: CandidateRecord[];
  roles: JobRole[];
  dataSourceMode: DataSourceMode;
  onNavigate: (page: PageId) => void;
  onSelectCandidate: (candidateId: string) => void;
  onSwitchToDemo: () => void;
}

const DOMAIN_CHART_COLORS = ['#E63946', '#FF6B6B', '#B91C32', '#FBBF24'];

export function DashboardPage({
  candidates,
  roles,
  dataSourceMode,
  onNavigate,
  onSelectCandidate,
  onSwitchToDemo,
}: DashboardPageProps) {
  const analytics = useMemo(() => {
    if (candidates.length === 0) {
      return {
        uniqueSkillsCount: 0,
        activeDomainsCount: 0,
        avgBestScore: 0,
        domainData: DOMAINS.map((d) => ({ domain: d, short: d.split(' ')[0], count: 0 })),
        roleOverview: roles.map((r) => ({
          role: r.title,
          avgKeyword: 0,
          avgTfidf: 0,
          topScore: 0,
        })),
        recentCandidates: [] as Array<{
          candidate: CandidateRecord;
          bestRole: string;
          bestScore: number;
          keywordScore: number;
          tfidfScore: number;
        }>,
        scoreBuckets: [] as Array<{ range: string; candidates: number }>,
      };
    }

    const skillSet = new Set<string>();
    const domainCounts = new Map<string, number>();
    for (const d of DOMAINS) domainCounts.set(d, 0);

    for (const c of candidates) {
      for (const s of c.allSkills) skillSet.add(s);
      const predicted = c.domainClassification.predictedDomain;
      domainCounts.set(predicted, (domainCounts.get(predicted) ?? 0) + 1);
    }

    const domainData = DOMAINS.map((domain) => {
      const shortMap: Record<string, string> = {
        'Artificial Intelligence and Machine Learning': 'AI & ML',
        'Web Development': 'Web Dev',
        'Cyber Security': 'Security',
        'UI/UX Design': 'UI/UX',
      };
      return {
        domain,
        short: shortMap[domain] ?? domain,
        count: domainCounts.get(domain) ?? 0,
      };
    });

    const roleOverview = roles.map((role) => {
      const results = evaluateCandidatesForRole(candidates, role);
      const avgKeyword =
        results.reduce((sum, r) => sum + r.keywordScore, 0) / (results.length || 1);
      const avgTfidf =
        results.reduce((sum, r) => sum + r.tfidfCosineScore, 0) / (results.length || 1);
      const topScore = results[0]?.compositeReferenceScore ?? 0;
      return {
        role: role.title,
        avgKeyword: Math.round(avgKeyword * 10) / 10,
        avgTfidf: Math.round(avgTfidf * 10) / 10,
        topScore: Math.round(topScore * 10) / 10,
      };
    });

    // Compute best matching role per candidate
    const allRoleMatches = roles.map((role) => ({
      role,
      results: evaluateCandidatesForRole(candidates, role),
    }));

    const candidateBest = candidates.map((candidate) => {
      let bestRole = roles[0]?.title ?? '';
      let bestScore = 0;
      let keywordScore = 0;
      let tfidfScore = 0;

      for (const entry of allRoleMatches) {
        const match = entry.results.find((r) => r.candidateId === candidate.id);
        if (match && match.compositeReferenceScore >= bestScore) {
          bestScore = match.compositeReferenceScore;
          bestRole = entry.role.title;
          keywordScore = match.keywordScore;
          tfidfScore = match.tfidfCosineScore;
        }
      }

      return {
        candidate,
        bestRole,
        bestScore: Math.round(bestScore * 10) / 10,
        keywordScore,
        tfidfScore,
      };
    });

    const avgBestScore =
      candidateBest.reduce((sum, item) => sum + item.bestScore, 0) /
      (candidateBest.length || 1);

    const buckets = [
      { range: '0–25%', min: 0, max: 25, candidates: 0 },
      { range: '25–50%', min: 25, max: 50, candidates: 0 },
      { range: '50–75%', min: 50, max: 75, candidates: 0 },
      { range: '75–100%', min: 75, max: 101, candidates: 0 },
    ];
    for (const item of candidateBest) {
      const bucket = buckets.find((b) => item.bestScore >= b.min && item.bestScore < b.max);
      if (bucket) bucket.candidates += 1;
    }

    return {
      uniqueSkillsCount: skillSet.size,
      activeDomainsCount: domainData.filter((d) => d.count > 0).length,
      avgBestScore: Math.round(avgBestScore * 10) / 10,
      domainData,
      roleOverview,
      recentCandidates: candidateBest.slice(0, 8),
      scoreBuckets: buckets.map(({ range, candidates: count }) => ({
        range,
        candidates: count,
      })),
    };
  }, [candidates, roles]);

  return (
    <div className="space-y-6">
      {/* Welcome Hero Banner */}
      <section className="rounded-xl border border-[#57303D] bg-gradient-to-br from-[#321923] via-[#25121A] to-[#650D1B]/45 p-6 sm:p-7">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#D6BFC5]">
              <span>TalentMatch AI Recruitment Workspace</span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#FF6B6B]">
                {dataSourceMode === 'demo' ? 'DEMO DATA MODE' : 'UPLOADED RESUME MODE'}
              </span>
            </div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#FFF1F2] sm:text-3xl text-balance">
              Intelligent Resume Analysis & Candidate Skill Matching
            </h2>
            <p className="text-sm leading-relaxed text-[#D6BFC5]">
              Extract candidate profiles from PDF and DOCX resumes, classify technical domains using transparent skill evidence, compute deterministic keyword and TF-IDF cosine similarity scores, and export recruiter-ready reports.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('upload')}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#E63946] px-4 py-2.5 text-xs font-semibold text-[#FFF1F2] transition-colors hover:bg-[#B91C32] whitespace-nowrap cursor-pointer"
            >
              <Upload className="h-4 w-4" />
              Upload Resume
            </button>
            <button
              type="button"
              onClick={() => onNavigate('analysis')}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#57303D] bg-[#25121A] px-4 py-2.5 text-xs font-semibold text-[#FFF1F2] transition-colors hover:border-[#E63946]/70 hover:bg-[#321923] whitespace-nowrap cursor-pointer"
            >
              <FileSearch className="h-4 w-4 text-[#FF6B6B]" />
              Analyse Candidates
            </button>
            <button
              type="button"
              onClick={() => onNavigate('matching')}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#57303D] bg-[#25121A] px-4 py-2.5 text-xs font-semibold text-[#FFF1F2] transition-colors hover:border-[#E63946]/70 hover:bg-[#321923] whitespace-nowrap cursor-pointer"
            >
              <Target className="h-4 w-4 text-[#FF6B6B]" />
              Explore Role Matching
            </button>
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#57303D] bg-[#25121A] px-4 py-2.5 text-xs font-semibold text-[#FFF1F2] transition-colors hover:border-[#E63946]/70 hover:bg-[#321923] whitespace-nowrap cursor-pointer"
            >
              <FileDown className="h-4 w-4 text-[#FF6B6B]" />
              View Reports
            </button>
          </div>
        </div>
      </section>

      {/* Live KPI Metrics */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-xl border border-[#57303D] bg-[#321923] p-4">
          <div className="text-xs text-[#D6BFC5]">Total Resumes Analysed</div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#FFF1F2]">
            {candidates.length}
          </div>
          <div className="mt-1 text-xs text-[#D6BFC5]">
            {dataSourceMode === 'demo' ? 'Synthetic demo set' : 'Current session'}
          </div>
        </div>
        <div className="rounded-xl border border-[#57303D] bg-[#321923] p-4">
          <div className="text-xs text-[#D6BFC5]">Total Candidates</div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#FFF1F2]">
            {candidates.length}
          </div>
          <div className="mt-1 text-xs text-[#D6BFC5]">Active profiles</div>
        </div>
        <div className="rounded-xl border border-[#57303D] bg-[#321923] p-4">
          <div className="text-xs text-[#D6BFC5]">Technical Skills Identified</div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#FF6B6B]">
            {analytics.uniqueSkillsCount}
          </div>
          <div className="mt-1 text-xs text-[#D6BFC5]">Across 9 categories</div>
        </div>
        <div className="rounded-xl border border-[#57303D] bg-[#321923] p-4">
          <div className="text-xs text-[#D6BFC5]">Active Domains</div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#FFF1F2]">
            {analytics.activeDomainsCount} / 4
          </div>
          <div className="mt-1 text-xs text-[#D6BFC5]">Engineering tracks</div>
        </div>
        <div className="col-span-2 sm:col-span-1 rounded-xl border border-[#57303D] bg-[#321923] p-4">
          <div className="text-xs text-[#D6BFC5]">Average Match Score</div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#34D399]">
            {analytics.avgBestScore.toFixed(1)}%
          </div>
          <div className="mt-1 text-xs text-[#D6BFC5]">Best role alignment</div>
        </div>
      </section>

      {candidates.length === 0 ? (
        <EmptyState
          title="No uploaded resumes analysed yet"
          description="You are currently viewing Uploaded Resume Mode. Upload one or more PDF or DOCX resumes to view live skill analytics, domain distributions, and role-matching charts, or switch back to Demo Data."
          onNavigate={onNavigate}
          onSwitchToDemo={onSwitchToDemo}
        />
      ) : (
        <>
          {/* Charts Row */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Domain Distribution */}
            <div className="rounded-xl border border-[#57303D] bg-[#321923] p-5 lg:col-span-5">
              <div className="mb-4 flex items-baseline justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-semibold text-[#FFF1F2]">
                    Domain Distribution
                  </h3>
                  <p className="text-xs text-[#D6BFC5]">
                    Candidate share across classified tracks
                  </p>
                </div>
                <span className="font-mono text-xs tabular-nums text-[#D6BFC5]">
                  {candidates.length} total
                </span>
              </div>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.domainData}
                      dataKey="count"
                      nameKey="short"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={82}
                      paddingAngle={3}
                      stroke="#170B10"
                      strokeWidth={2}
                    >
                      {analytics.domainData.map((_, idx) => (
                        <Cell
                          key={idx}
                          fill={DOMAIN_CHART_COLORS[idx % DOMAIN_CHART_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#25121A',
                        borderColor: '#57303D',
                        borderRadius: '8px',
                        color: '#FFF1F2',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-[#57303D] pt-3">
                {analytics.domainData.map((d, idx) => (
                  <div key={d.domain} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-[#D6BFC5] truncate">
                      <span
                        className="inline-block h-2.5 w-2.5 shrink-0 rounded-xs"
                        style={{
                          backgroundColor:
                            DOMAIN_CHART_COLORS[idx % DOMAIN_CHART_COLORS.length],
                        }}
                      />
                      <span className="truncate">{d.short}</span>
                    </span>
                    <span className="font-mono tabular-nums font-medium text-[#FFF1F2]">
                      {d.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Candidate Score Distribution & Role Overview */}
            <div className="rounded-xl border border-[#57303D] bg-[#321923] p-5 lg:col-span-7">
              <div className="mb-4 flex items-baseline justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-semibold text-[#FFF1F2]">
                    Role Matching Overview
                  </h3>
                  <p className="text-xs text-[#D6BFC5]">
                    Average Keyword Match % vs. TF-IDF Cosine Similarity % across intern roles
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('matching')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#FF6B6B] hover:text-[#FFF1F2] whitespace-nowrap cursor-pointer"
                >
                  Open matcher
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={analytics.roleOverview}
                    margin={{ top: 8, right: 12, left: -12, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#57303D" vertical={false} />
                    <XAxis
                      dataKey="role"
                      tick={{ fill: '#D6BFC5', fontSize: 11 }}
                      axisLine={{ stroke: '#57303D' }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fill: '#D6BFC5', fontSize: 11 }}
                      axisLine={{ stroke: '#57303D' }}
                      tickLine={false}
                      unit="%"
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
                    <Bar
                      dataKey="avgKeyword"
                      name="Avg Keyword Match %"
                      fill="#E63946"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="avgTfidf"
                      name="Avg TF-IDF Cosine %"
                      fill="#FF6B6B"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          {/* Candidate Distribution + Recent Analysis Table */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Candidate Distribution by Match Tier */}
            <div className="rounded-xl border border-[#57303D] bg-[#321923] p-5 lg:col-span-4">
              <div className="mb-4">
                <h3 className="font-display text-base font-semibold text-[#FFF1F2]">
                  Candidate Score Distribution
                </h3>
                <p className="text-xs text-[#D6BFC5]">
                  Grouped by highest composite role match
                </p>
              </div>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={analytics.scoreBuckets}
                    margin={{ top: 8, right: 8, left: -16, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#57303D" vertical={false} />
                    <XAxis
                      dataKey="range"
                      tick={{ fill: '#D6BFC5', fontSize: 11 }}
                      axisLine={{ stroke: '#57303D' }}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#D6BFC5', fontSize: 11 }}
                      axisLine={{ stroke: '#57303D' }}
                      tickLine={false}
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
                    <Bar
                      dataKey="candidates"
                      name="Candidates"
                      fill="#B91C32"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Candidate Activity & Analysis Results */}
            <div className="rounded-xl border border-[#57303D] bg-[#321923] p-5 lg:col-span-8">
              <div className="mb-4 flex items-baseline justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-semibold text-[#FFF1F2]">
                    Recent Candidate Analysis Results
                  </h3>
                  <p className="text-xs text-[#D6BFC5]">
                    Select a candidate row to inspect extracted details and skill evidence
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('analysis')}
                  className="text-xs font-medium text-[#FF6B6B] hover:text-[#FFF1F2] whitespace-nowrap cursor-pointer"
                >
                  View all ({candidates.length})
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#57303D] text-[#D6BFC5]">
                      <th className="py-2.5 pr-3 font-medium">Candidate</th>
                      <th className="py-2.5 px-3 font-medium">Predicted Domain</th>
                      <th className="py-2.5 px-3 font-medium">Top Role Fit</th>
                      <th className="py-2.5 px-3 font-medium text-right">Skills</th>
                      <th className="py-2.5 pl-3 font-medium text-right">Keyword / TF-IDF</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#57303D]/60">
                    {analytics.recentCandidates.map(
                      ({ candidate, bestRole, keywordScore, tfidfScore }) => (
                        <tr
                          key={candidate.id}
                          onClick={() => {
                            onSelectCandidate(candidate.id);
                            onNavigate('analysis');
                          }}
                          className="transition-colors hover:bg-[#25121A] cursor-pointer"
                        >
                          <td className="py-3 pr-3">
                            <div className="font-medium text-[#FFF1F2]">{candidate.name}</div>
                            <div className="text-[11px] text-[#D6BFC5]">
                              {candidate.id} ·{' '}
                              {candidate.sourceType === 'synthetic-demo'
                                ? 'SYNTHETIC DEMO'
                                : candidate.fileName}
                            </div>
                          </td>
                          <td className="py-3 px-3 text-[#D6BFC5]">
                            {candidate.domainClassification.predictedDomain}
                          </td>
                          <td className="py-3 px-3 text-[#FFF1F2]">{bestRole}</td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums text-[#FFF1F2]">
                            {candidate.allSkills.length}
                          </td>
                          <td className="py-3 pl-3 text-right font-mono tabular-nums">
                            <span className="text-[#34D399]">{keywordScore.toFixed(1)}%</span>
                            <span className="text-[#57303D]"> / </span>
                            <span className="text-[#FF6B6B]">{tfidfScore.toFixed(1)}%</span>
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
