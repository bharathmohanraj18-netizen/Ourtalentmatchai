import { useMemo, useState } from 'react';
import {
  Search,
  Mail,
  Phone,
  GraduationCap,
  Award,
  Briefcase,
  FolderGit2,
  FileText,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { SKILL_CATEGORIES, type CandidateRecord, type PageId } from '../types';
import { EmptyState } from '../components/EmptyState';

interface ResumeAnalysisPageProps {
  candidates: CandidateRecord[];
  selectedCandidateId: string;
  onSelectCandidate: (id: string) => void;
  onNavigate: (page: PageId) => void;
  onSwitchToDemo: () => void;
}

export function ResumeAnalysisPage({
  candidates,
  selectedCandidateId,
  onSelectCandidate,
  onNavigate,
  onSwitchToDemo,
}: ResumeAnalysisPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showRawText, setShowRawText] = useState(false);

  const filteredCandidates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return candidates;
    return candidates.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        c.allSkills.some((s) => s.toLowerCase().includes(q)) ||
        c.domainClassification.predictedDomain.toLowerCase().includes(q)
    );
  }, [candidates, searchQuery]);

  const activeCandidate =
    candidates.find((c) => c.id === selectedCandidateId) ??
    filteredCandidates[0] ??
    candidates[0];

  if (candidates.length === 0) {
    return (
      <EmptyState
        title="No resumes available to inspect"
        description="Upload PDF or DOCX resumes to view extracted contact details, education, categorized skills, projects, certifications, and raw document text."
        onNavigate={onNavigate}
        onSwitchToDemo={onSwitchToDemo}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Candidate Selector Column */}
      <aside className="rounded-xl border border-[#57303D] bg-[#321923] p-4 lg:col-span-4 space-y-3 self-start">
        <div>
          <h2 className="font-display text-base font-semibold text-[#FFF1F2]">
            Candidate Profiles ({filteredCandidates.length})
          </h2>
          <p className="text-xs text-[#D6BFC5]">
            Only factual fields extracted from resumes are shown
          </p>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#D6BFC5]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by name, skill, or domain..."
            className="w-full rounded-lg border border-[#57303D] bg-[#170B10] py-2 pl-9 pr-3 text-xs text-[#FFF1F2] placeholder-[#D6BFC5]/60 focus:border-[#E63946] focus:outline-none"
          />
        </div>

        <div className="max-h-[540px] space-y-1.5 overflow-y-auto pr-1">
          {filteredCandidates.map((c) => {
            const isSelected = activeCandidate?.id === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectCandidate(c.id)}
                className={`w-full rounded-lg border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[#E63946] bg-[#650D1B]/55 text-[#FFF1F2]'
                    : 'border-[#57303D]/70 bg-[#25121A] text-[#D6BFC5] hover:border-[#FF6B6B]/50 hover:text-[#FFF1F2]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-sm text-[#FFF1F2] truncate">{c.name}</span>
                  <span className="font-mono text-[11px] tabular-nums text-[#FF6B6B] shrink-0">
                    {c.allSkills.length} skills
                  </span>
                </div>
                <div className="mt-0.5 text-[11px] text-[#D6BFC5] truncate">
                  {c.id} · {c.domainClassification.predictedDomain}
                </div>
              </button>
            );
          })}
          {filteredCandidates.length === 0 && (
            <div className="py-6 text-center text-xs text-[#D6BFC5]">
              No candidates match "{searchQuery}".
            </div>
          )}
        </div>
      </aside>

      {/* Detailed Profile Card */}
      {activeCandidate && (
        <div className="space-y-6 lg:col-span-8">
          <section className="rounded-xl border border-[#57303D] bg-[#321923] p-6 space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-4 border-b border-[#57303D] pb-5 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#D6BFC5]">
                  <span className="font-mono">{activeCandidate.id}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {activeCandidate.sourceType === 'synthetic-demo'
                      ? 'SYNTHETIC DEMO DATA'
                      : `Uploaded (${activeCandidate.fileType.toUpperCase()})`}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeCandidate.fileName}</span>
                </div>
                <h2 className="mt-1 font-display text-2xl font-bold text-[#FFF1F2]">
                  {activeCandidate.name}
                </h2>
                <p className="mt-1 text-xs text-[#FF6B6B]">
                  {activeCandidate.domainClassification.predictedDomain} ·{' '}
                  {activeCandidate.experienceLevel}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowRawText((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-lg border border-[#57303D] bg-[#25121A] px-3.5 py-2 text-xs font-medium text-[#FFF1F2] transition-colors hover:border-[#E63946] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileText className="h-3.5 w-3.5 text-[#FF6B6B]" />
                {showRawText ? 'Hide Extracted Text' : 'View Extracted Text'}
                {showRawText ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            {/* Contact Info (never invented) */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-[#57303D] bg-[#25121A] p-3.5">
                <div className="flex items-center gap-2 text-xs text-[#D6BFC5]">
                  <Mail className="h-3.5 w-3.5 text-[#FF6B6B]" />
                  Email Address
                </div>
                <div className="mt-1 text-sm font-medium text-[#FFF1F2] break-all">
                  {activeCandidate.email ?? (
                    <span className="text-[#D6BFC5]/70 italic">Not found in resume</span>
                  )}
                </div>
              </div>
              <div className="rounded-lg border border-[#57303D] bg-[#25121A] p-3.5">
                <div className="flex items-center gap-2 text-xs text-[#D6BFC5]">
                  <Phone className="h-3.5 w-3.5 text-[#FF6B6B]" />
                  Phone Number
                </div>
                <div className="mt-1 font-mono text-sm font-medium text-[#FFF1F2]">
                  {activeCandidate.phone ?? (
                    <span className="font-sans text-[#D6BFC5]/70 italic">
                      Not found in resume
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Education & Certifications */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-[#FFF1F2]">
                  <GraduationCap className="h-4 w-4 text-[#FF6B6B]" />
                  Education
                </h3>
                {activeCandidate.education.length > 0 ? (
                  <ul className="space-y-1.5 text-xs leading-relaxed text-[#D6BFC5]">
                    {activeCandidate.education.map((edu, idx) => (
                      <li
                        key={idx}
                        className="rounded-lg border border-[#57303D]/70 bg-[#25121A] px-3 py-2 text-[#FFF1F2]"
                      >
                        {edu}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs italic text-[#D6BFC5]/70">
                    No formal education lines detected.
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-[#FFF1F2]">
                  <Award className="h-4 w-4 text-[#FF6B6B]" />
                  Certifications
                </h3>
                {activeCandidate.certifications.length > 0 ? (
                  <ul className="space-y-1.5 text-xs leading-relaxed text-[#D6BFC5]">
                    {activeCandidate.certifications.map((cert, idx) => (
                      <li
                        key={idx}
                        className="rounded-lg border border-[#57303D]/70 bg-[#25121A] px-3 py-2 text-[#FFF1F2]"
                      >
                        {cert}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs italic text-[#D6BFC5]/70">
                    No certifications listed in resume.
                  </p>
                )}
              </div>
            </div>

            {/* Categorized Technical Skills */}
            <div className="space-y-3">
              <div className="flex items-baseline justify-between">
                <h3 className="font-display text-sm font-semibold text-[#FFF1F2]">
                  Extracted Technical Skills
                </h3>
                <span className="font-mono text-xs tabular-nums text-[#D6BFC5]">
                  {activeCandidate.allSkills.length} unique skills
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {SKILL_CATEGORIES.map((category) => {
                  const skills = activeCandidate.skillsByCategory[category];
                  if (skills.length === 0) return null;
                  return (
                    <div
                      key={category}
                      className="rounded-lg border border-[#57303D]/70 bg-[#25121A] p-3.5"
                    >
                      <div className="text-xs font-medium text-[#FF6B6B]">{category}</div>
                      <div className="mt-1.5 text-xs leading-relaxed text-[#FFF1F2]">
                        {skills.join(' · ')}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Projects & Work Experience */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-[#FFF1F2]">
                  <FolderGit2 className="h-4 w-4 text-[#FF6B6B]" />
                  Projects
                </h3>
                {activeCandidate.projects.length > 0 ? (
                  <ul className="space-y-2 text-xs leading-relaxed text-[#D6BFC5]">
                    {activeCandidate.projects.map((proj, idx) => (
                      <li
                        key={idx}
                        className="rounded-lg border border-[#57303D]/70 bg-[#25121A] px-3 py-2 text-[#FFF1F2]"
                      >
                        {proj}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs italic text-[#D6BFC5]/70">
                    No dedicated projects section detected.
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-[#FFF1F2]">
                  <Briefcase className="h-4 w-4 text-[#FF6B6B]" />
                  Work Experience
                </h3>
                {activeCandidate.experience.length > 0 ? (
                  <ul className="space-y-2 text-xs leading-relaxed text-[#D6BFC5]">
                    {activeCandidate.experience.map((exp, idx) => (
                      <li
                        key={idx}
                        className="rounded-lg border border-[#57303D]/70 bg-[#25121A] px-3 py-2 text-[#FFF1F2]"
                      >
                        {exp}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs italic text-[#D6BFC5]/70">
                    No prior work experience section detected.
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Optional Extracted Raw Text Drawer */}
          {showRawText && (
            <section className="rounded-xl border border-[#57303D] bg-[#25121A] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-semibold text-[#FFF1F2]">
                  Raw Extracted Resume Text
                </h3>
                <span className="font-mono text-xs text-[#D6BFC5]">
                  {activeCandidate.rawText.length} characters
                </span>
              </div>
              <pre className="max-h-96 overflow-auto rounded-lg border border-[#57303D] bg-[#170B10] p-4 font-mono text-xs leading-relaxed text-[#D6BFC5] whitespace-pre-wrap">
                {activeCandidate.rawText}
              </pre>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
