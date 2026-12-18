import { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { Info } from 'lucide-react';
import { DOMAINS, type CandidateRecord, type PageId } from '../types';
import { EmptyState } from '../components/EmptyState';

interface DomainClassificationPageProps {
  candidates: CandidateRecord[];
  onNavigate: (page: PageId) => void;
  onSwitchToDemo: () => void;
}

export function DomainClassificationPage({
  candidates,
  onNavigate,
  onSwitchToDemo,
}: DomainClassificationPageProps) {
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>(
    candidates[0]?.id ?? ''
  );

  const activeCandidate =
    candidates.find((c) => c.id === selectedCandidateId) ?? candidates[0];

  const domainCounts = useMemo(() => {
    return DOMAINS.map((domain) => {
      const members = candidates.filter(
        (c) => c.domainClassification.predictedDomain === domain
      );
      return {
        domain,
        short:
          domain === 'Artificial Intelligence and Machine Learning'
            ? 'AI & ML'
            : domain === 'Web Development'
            ? 'Web Dev'
            : domain === 'Cyber Security'
            ? 'Cyber Security'
            : 'UI/UX Design',
        count: members.length,
      };
    });
  }, [candidates]);

  if (candidates.length === 0) {
    return (
      <EmptyState
        title="No candidates to classify"
        description="Upload candidate resumes to classify profiles into AI/ML, Web Development, Cyber Security, or UI/UX Design with inspectable skill evidence."
        onNavigate={onNavigate}
        onSwitchToDemo={onSwitchToDemo}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h2 className="font-display text-xl font-bold text-[#FFF1F2]">
          Domain Classification & Evidence Inspection
        </h2>
        <p className="text-sm text-[#D6BFC5]">
          Profiles are classified across four engineering tracks using a transparent weighted skill-evidence rule model.
        </p>
      </div>

      {/* Domain Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {domainCounts.map((item) => (
          <div
            key={item.domain}
            className="rounded-xl border border-[#57303D] bg-[#321923] p-4"
          >
            <div className="text-xs text-[#D6BFC5] truncate" title={item.domain}>
              {item.domain}
            </div>
            <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#FFF1F2]">
              {item.count}
            </div>
            <div className="mt-1 text-xs text-[#FF6B6B]">
              {candidates.length > 0
                ? `${((item.count / candidates.length) * 100).toFixed(1)}% of pool`
                : '0%'}
            </div>
          </div>
        ))}
      </section>

      {/* Classification Method Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-[#57303D] bg-[#25121A] p-4 text-xs leading-relaxed text-[#D6BFC5]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B6B]" />
        <div>
          <span className="font-semibold text-[#FFF1F2]">
            Classification Methodology:
          </span>{' '}
          TalentMatch AI uses a deterministic <strong className="text-[#FFF1F2]">Weighted Skill-Evidence Rule Classifier</strong> rather than an unverified black-box model. Each domain accumulates weighted points from matched core skills (+4), secondary skills (+1 to +3), and resume text signals. No fabricated ML probability is reported.
        </div>
      </div>

      {/* Candidate List + Detailed Evidence Inspector */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-[#57303D] bg-[#321923] p-5 lg:col-span-6 space-y-3">
          <div>
            <h3 className="font-display text-base font-semibold text-[#FFF1F2]">
              Candidate Domain Assignments
            </h3>
            <p className="text-xs text-[#D6BFC5]">
              Click any candidate row to inspect the scoring evidence behind their classification
            </p>
          </div>
          <div className="max-h-[440px] overflow-y-auto divide-y divide-[#57303D]/60">
            {candidates.map((c) => {
              const isSelected = activeCandidate?.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCandidateId(c.id)}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-3 text-left text-xs transition-colors cursor-pointer ${
                    isSelected ? 'bg-[#650D1B]/50' : 'hover:bg-[#25121A]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-medium text-[#FFF1F2] truncate">{c.name}</div>
                    <div className="mt-0.5 text-[11px] text-[#D6BFC5] truncate">
                      {c.domainClassification.predictedDomain}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono tabular-nums text-[#FF6B6B]">
                      +{c.domainClassification.topMarginPoints} pts margin
                    </div>
                    <div className="text-[11px] text-[#D6BFC5]">
                      {c.domainClassification.breakdown[0]?.rawPoints ?? 0} evidence pts
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Evidence Inspector */}
        {activeCandidate && (
          <section className="rounded-xl border border-[#57303D] bg-[#321923] p-5 lg:col-span-6 space-y-4">
            <div className="border-b border-[#57303D] pb-4">
              <div className="text-xs text-[#D6BFC5]">
                {activeCandidate.id} · {activeCandidate.domainClassification.method}
              </div>
              <h3 className="mt-1 font-display text-lg font-bold text-[#FFF1F2]">
                {activeCandidate.name}
              </h3>
              <div className="mt-1 text-sm font-semibold text-[#FF6B6B]">
                Predicted Domain: {activeCandidate.domainClassification.predictedDomain}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#D6BFC5]">
                {activeCandidate.domainClassification.explanation}
              </p>
            </div>

            {/* Domain Score Chart for Active Candidate */}
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={activeCandidate.domainClassification.breakdown.map((b) => ({
                    domain:
                      b.domain === 'Artificial Intelligence and Machine Learning'
                        ? 'AI & ML'
                        : b.domain === 'Web Development'
                        ? 'Web Dev'
                        : b.domain === 'Cyber Security'
                        ? 'Security'
                        : 'UI/UX',
                    points: b.rawPoints,
                  }))}
                  margin={{ top: 8, right: 12, left: -16, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#57303D" vertical={false} />
                  <XAxis
                    dataKey="domain"
                    tick={{ fill: '#D6BFC5', fontSize: 11 }}
                    axisLine={{ stroke: '#57303D' }}
                  />
                  <YAxis
                    allowDecimals={false}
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
                  <Bar
                    dataKey="points"
                    name="Evidence Points"
                    fill="#E63946"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Breakdown Evidence per Domain */}
            <div className="space-y-2.5">
              {activeCandidate.domainClassification.breakdown.map((detail) => (
                <div
                  key={detail.domain}
                  className="rounded-lg border border-[#57303D]/70 bg-[#25121A] p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-[#FFF1F2]">{detail.domain}</span>
                    <span className="font-mono tabular-nums text-[#FF6B6B]">
                      {detail.rawPoints} pts ({detail.sharePercent.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="mt-1.5 text-[11px] leading-relaxed text-[#D6BFC5]">
                    {detail.matchedSkills.length > 0
                      ? detail.matchedSkills.join(' · ')
                      : 'No matching domain evidence detected'}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
