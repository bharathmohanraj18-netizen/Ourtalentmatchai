import type { CandidateRecord } from '../types';
import { extractSkillsFromText } from './skillDictionary';
import { classifyCandidateDomain } from './domainClassifier';

const SECTION_HEADINGS: Record<string, RegExp> = {
  education: /^(education|academic background|academics|qualifications)\b/i,
  skills: /^(skills|technical skills|core competencies|tech stack|tools & technologies)\b/i,
  experience: /^(experience|work experience|internship|internships|employment history)\b/i,
  projects: /^(projects|key projects|academic projects|personal projects)\b/i,
  certifications: /^(certifications|certificates|licenses & certifications|achievements)\b/i,
  summary: /^(summary|objective|profile|about me)\b/i,
};

function cleanLine(line: string): string {
  return line.replace(/^[•●▪▫◦\-*]+\s*/, '').trim();
}

function detectSection(line: string): string | null {
  const normalized = line.replace(/[:\-–—]+$/, '').trim();
  if (normalized.length > 48) return null;
  for (const [section, regex] of Object.entries(SECTION_HEADINGS)) {
    if (regex.test(normalized)) {
      return section;
    }
  }
  return null;
}

function extractCandidateName(lines: string[], fileName: string): string {
  for (const line of lines.slice(0, 6)) {
    const cleaned = line.replace(/^(name|candidate)\s*:\s*/i, '').trim();
    if (!cleaned || cleaned.length < 3 || cleaned.length > 48) continue;
    if (/@|http|www\.|\d{5,}|resume|curriculum vitae|\bcv\b/i.test(cleaned)) continue;
    if (detectSection(cleaned)) continue;
    // Accept lines that look like a personal name (2-4 alphabetic words)
    const words = cleaned.split(/\s+/);
    if (
      words.length >= 2 &&
      words.length <= 4 &&
      words.every((w) => /^[A-Za-z][A-Za-z.'-]*$/.test(w))
    ) {
      return cleaned;
    }
  }

  // Fallback to cleaned filename without inventing unrelated names
  const baseName = fileName
    .replace(/\.(pdf|docx)$/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\b(resume|cv|final|updated)\b/gi, '')
    .trim();

  return baseName.length >= 2 ? baseName : fileName;
}

function extractEmail(rawText: string): string | null {
  const match = rawText.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  return match ? match[0] : null;
}

function extractPhone(rawText: string): string | null {
  const match = rawText.match(
    /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,5}\)?[\s.-]?)?\d{3,5}[\s.-]?\d{4,5}/
  );
  if (!match) return null;
  const digitsOnly = match[0].replace(/\D/g, '');
  if (digitsOnly.length < 10 || digitsOnly.length > 14) return null;
  // Avoid matching graduation year ranges like 2021-2025
  if (/^(19|20)\d{2}/.test(digitsOnly) && digitsOnly.length <= 8) return null;
  return match[0].trim();
}

function extractSections(lines: string[]): Record<string, string[]> {
  const sections: Record<string, string[]> = {
    education: [],
    skills: [],
    experience: [],
    projects: [],
    certifications: [],
    summary: [],
  };

  let currentSection: string | null = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    const detected = detectSection(line);
    if (detected) {
      currentSection = detected;
      continue;
    }
    if (currentSection && sections[currentSection]) {
      const cleaned = cleanLine(line);
      if (cleaned.length > 1) {
        sections[currentSection].push(cleaned);
      }
    }
  }

  return sections;
}

function inferEducationFallback(lines: string[]): string[] {
  const degreePattern =
    /\b(B\.?Tech|M\.?Tech|B\.?E\.?|M\.?E\.?|B\.?Sc|M\.?Sc|BCA|MCA|MBA|Bachelor|Master|Ph\.?D|Diploma|University|Institute of Technology|College)\b/i;
  return lines
    .filter((l) => degreePattern.test(l) && l.length <= 140)
    .map(cleanLine)
    .slice(0, 4);
}

function inferExperienceLevel(experienceLines: string[], rawText: string): string {
  const combined = `${experienceLines.join(' ')} ${rawText}`.toLowerCase();
  const yearMatches = combined.match(/(\d+)\+?\s*(?:years?|yrs?)\s+(?:of\s+)?experience/);
  if (yearMatches) {
    const yrs = Number(yearMatches[1]);
    if (yrs >= 3) return `${yrs}+ Years Experience`;
    if (yrs >= 1) return `${yrs}–2 Years Experience`;
  }
  if (experienceLines.length > 0 || /\bintern(ship)?\b/i.test(combined)) {
    return 'Internship / Entry-Level';
  }
  return 'Fresher / Student';
}

export function buildCandidateFromRawText(params: {
  id: string;
  rawText: string;
  fileName: string;
  fileType: 'pdf' | 'docx' | 'synthetic';
  sourceType: 'synthetic-demo' | 'uploaded-resume';
  overrideName?: string;
}): CandidateRecord {
  const normalizedText = params.rawText.replace(/\r\n/g, '\n').trim();
  const lines = normalizedText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const name = params.overrideName || extractCandidateName(lines, params.fileName);
  const email = extractEmail(normalizedText);
  const phone = extractPhone(normalizedText);

  const sections = extractSections(lines);
  const education =
    sections.education.length > 0
      ? sections.education.slice(0, 5)
      : inferEducationFallback(lines);

  const certifications = sections.certifications.slice(0, 6);
  const projects = sections.projects.slice(0, 8);
  const experience = sections.experience.slice(0, 8);
  const experienceLevel = inferExperienceLevel(experience, normalizedText);

  const { skillsByCategory, allSkills, skillEvidence } =
    extractSkillsFromText(normalizedText);

  const domainClassification = classifyCandidateDomain(allSkills, normalizedText);

  return {
    id: params.id,
    name,
    email,
    phone,
    education,
    skillsByCategory,
    allSkills,
    skillEvidence,
    certifications,
    projects,
    experience,
    experienceLevel,
    rawText: normalizedText,
    fileName: params.fileName,
    fileType: params.fileType,
    sourceType: params.sourceType,
    analyzedAt: new Date().toISOString(),
    domainClassification,
  };
}
