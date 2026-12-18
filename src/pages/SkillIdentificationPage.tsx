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
import {
  SKILL_CATEGORIES,
  type CandidateRecord,
  type PageId,
  type SkillCategory,
} from '../types';
import { EmptyState } from '../components/EmptyState';

interface SkillIdentificationPageProps {
  candidates: CandidateRecord[];
  onNavigate: (page: PageId) => void;
  onSwitchToDemo: () => void;
}

export function SkillIdentificationPage({
  candidates,
  onNavigate,
  onSwitchToDemo,
}: SkillIdentificationPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | SkillCategory>('All');
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);

  const skillStats = useMemo(() => {
    const map = new Map<
      string,
      {
        skill: string;
        category: SkillCategory;
        candidateCount: number;
        totalMentions: number;
        evidenceItems: Array<{
          candidateId: string;
          candidateName: string;
          matchedTerm: string;
          lineSnippet: string;
        }>;
      }
    >();

    for (const candidate of candidates) {
      for (const ev of candidate.skillEvidence) {
        if (selectedCategory !== 'All' && ev.category !== selectedCategory) continue;
        const entry = map.get(ev.skill) ?? {
          skill: ev.skill,
          category: ev.category,
          candidateCount: 0,
          totalMentions: 0,
          evidenceItems: [],
        };
        entry.candidateCount += 1;
        entry.totalMentions += ev.occurrences;
        entry.evidenceItems.push({
          candidateId: candidate.id,
          candidateName: candidate.name,
          matchedTerm: ev.matchedTerm,
          lineSnippet: ev.lineSnippet,
        });
        map.set(ev.skill, entry);
      }
    }

    return Array.from(map.values()).sort(
      (a, b) => b.candidateCount - a.candidateCount || b.totalMentions - a.totalMentions
    );
  }, [candidates, selectedCategory]);

  const activeSkillDetail =
    skillStats.find((s) => s.skill === selectedSkill) ?? skillStats[0] ?? null;

  const topChartData = useMemo(
    () =>
      skillStats.slice(0, 12).map((item) => ({
        skill: item.skill,
        candidates: item.candidateCount,
      })),
    [skillStats]
  );

  if (candidates.length === 0) {
    return (
      <EmptyState
        title="No resumes analysed for skill identification"
        description="Upload candidate resumes to run NLP skill dictionary extraction across all 9 technical skill categories."
        onNavigate={onNavigate}
        onSwitchToDemo={onSwitchToDemo}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h2 className="font-display text-xl font-bold text-[#FFF1F2]">
          Technical Skill Identification & Taxonomy
        </h2>
        <p className="text-sm text-[#D6BFC5]">
          Dictionary-normalized skill extraction across 9 technical categories with exact resume line evidence.
        </p>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#57303D] bg-[#25121A] p-2">
        <button
          type="button"
          onClick={() => {
            setSelectedCategory('All');
            setSelectedSkill(null);
          }}
          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
            selectedCategory === 'All'
              ? 'bg-[#E63946] text-[#FFF1F2]'
              : 'text-[#D6BFC5] hover:bg-[#321923] hover:text-[#FFF1F2]'
          }`}
        >
          All Categories
        </button>
        {SKILL_CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => {
              setSelectedCategory(category);
              setSelectedSkill(null);
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              selectedCategory === category
                ? 'bg-[#E63946] text-[#FFF1F2]'
                : 'text-[#D6BFC5] hover:bg-[#321923] hover:text-[#FFF1F2]'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Frequency Chart + Evidence Inspector */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-[#57303D] bg-[#321923] p-5 lg:col-span-6">
          <div className="mb-4 flex items-baseline justify-between">
            <div>
              <h3 className="font-display text-base font-semibold text-[#FFF1F2]">
                Skill Frequency ({selectedCategory})
              </h3>
              <p className="text-xs text-[#D6BFC5]">
                Number of candidates possessing each extracted skill
              </p>
            </div>
            <span className="font-mono text-xs tabular-nums text-[#FF6B6B]">
              {skillStats.length} skills
            </span>
          </div>

          {topChartData.length > 0 ? (
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={topChartData}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 20, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#57303D" horizontal={false} />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fill: '#D6BFC5', fontSize: 11 }}
                    axisLine={{ stroke: '#57303D' }}
                  />
                  <YAxis
                    type="category"
                    dataKey="skill"
                    width={120}
                    tick={{ fill: '#FFF1F2', fontSize: 11 }}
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
                    dataKey="candidates"
                    name="Candidates"
                    fill="#E63946"
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-[#D6BFC5]">
              No skills detected in {selectedCategory} across current candidates.
            </div>
          )}
        </section>

        {/* Skill Directory & Resume Evidence */}
        <section className="rounded-xl border border-[#57303D] bg-[#321923] p-5 lg:col-span-6 space-y-4">
          <div>
            <h3 className="font-display text-base font-semibold text-[#FFF1F2]">
              Resume Evidence Inspector
            </h3>
            <p className="text-xs text-[#D6BFC5]">
              Select any detected skill to verify the exact resume text where it appeared
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
            {skillStats.map((item) => {
              const isSelected = activeSkillDetail?.skill === item.skill;
              return (
                <button
                  key={item.skill}
                  type="button"
                  onClick={() => setSelectedSkill(item.skill)}
                  className={`rounded-md border px-2.5 py-1 text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#E63946] bg-[#650D1B] text-[#FFF1F2]'
                      : 'border-[#57303D] bg-[#25121A] text-[#D6BFC5] hover:border-[#FF6B6B]/60 hover:text-[#FFF1F2]'
                  }`}
                >
                  {item.skill}{' '}
                  <span className="font-mono tabular-nums text-[#FF6B6B]">
                    ({item.candidateCount})
                  </span>
                </button>
              );
            })}
          </div>

          {activeSkillDetail ? (
            <div className="space-y-2.5 border-t border-[#57303D] pt-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#FFF1F2]">
                  Evidence for {activeSkillDetail.skill}
                </span>
                <span className="text-[#D6BFC5]">{activeSkillDetail.category}</span>
              </div>
              <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                {activeSkillDetail.evidenceItems.map((ev, idx) => (
                  <div
                    key={`${ev.candidateId}-${idx}`}
                    className="rounded-lg border border-[#57303D]/80 bg-[#25121A] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[#FFF1F2]">
                        {ev.candidateName} ({ev.candidateId})
                      </span>
                      <span className="font-mono text-[11px] text-[#FF6B6B]">
                        Matched: "{ev.matchedTerm}"
                      </span>
                    </div>
                    <p className="mt-1 text-[#D6BFC5] leading-relaxed">
                      "{ev.lineSnippet}"
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-[#D6BFC5]">
              No skill evidence found for this category filter.
            </div>
          )}
        </section>
      </div>

      {/* Candidate-wise Skill Matrix */}
      <section className="rounded-xl border border-[#57303D] bg-[#321923] p-5 space-y-3">
        <div>
          <h3 className="font-display text-base font-semibold text-[#FFF1F2]">
            Candidate-wise Skill Matrix
          </h3>
          <p className="text-xs text-[#D6BFC5]">
            Breakdown of identified skills per candidate
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#57303D] text-[#D6BFC5]">
                <th className="py-2.5 pr-4 font-medium">Candidate</th>
                <th className="py-2.5 px-3 font-medium text-right">Total</th>
                <th className="py-2.5 pl-4 font-medium">
                  {selectedCategory === 'All'
                    ? 'Identified Technical Skills'
                    : `${selectedCategory} Skills`}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#57303D]/60">
              {candidates.map((c) => {
                const skills =
                  selectedCategory === 'All'
                    ? c.allSkills
                    : c.skillsByCategory[selectedCategory];
                return (
                  <tr key={c.id} className="hover:bg-[#25121A]">
                    <td className="py-3 pr-4 whitespace-nowrap">
                      <div className="font-medium text-[#FFF1F2]">{c.name}</div>
                      <div className="text-[11px] text-[#D6BFC5]">{c.id}</div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#FF6B6B]">
                      {skills.length}
                    </td>
                    <td className="py-3 pl-4 text-[#D6BFC5] leading-relaxed">
                      {skills.length > 0 ? (
                        skills.join(' · ')
                      ) : (
                        <span className="italic text-[#D6BFC5]/60">None detected</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
