export type PageId =
  | 'dashboard'
  | 'upload'
  | 'analysis'
  | 'skills'
  | 'domains'
  | 'matching'
  | 'comparison'
  | 'reports';

export type DataSourceMode = 'demo' | 'uploaded';

export const SKILL_CATEGORIES = [
  'Programming Languages',
  'Web Technologies',
  'Frameworks',
  'Databases',
  'AI and Machine Learning',
  'Cyber Security',
  'Cloud and DevOps',
  'UI/UX Tools',
  'Development Tools',
] as const;

export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

export const DOMAINS = [
  'Artificial Intelligence and Machine Learning',
  'Web Development',
  'Cyber Security',
  'UI/UX Design',
] as const;

export type DomainName = (typeof DOMAINS)[number];

export interface SkillEvidence {
  skill: string;
  category: SkillCategory;
  matchedTerm: string;
  lineSnippet: string;
  occurrences: number;
}

export interface DomainScoreDetail {
  domain: DomainName;
  rawPoints: number;
  sharePercent: number;
  matchedSkills: string[];
}

export interface DomainClassification {
  predictedDomain: DomainName;
  method: string;
  explanation: string;
  topMarginPoints: number;
  breakdown: DomainScoreDetail[];
}

export interface CandidateRecord {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  education: string[];
  skillsByCategory: Record<SkillCategory, string[]>;
  allSkills: string[];
  skillEvidence: SkillEvidence[];
  certifications: string[];
  projects: string[];
  experience: string[];
  experienceLevel: string;
  rawText: string;
  fileName: string;
  fileType: 'pdf' | 'docx' | 'synthetic';
  sourceType: 'synthetic-demo' | 'uploaded-resume';
  analyzedAt: string;
  domainClassification: DomainClassification;
}

export interface JobRole {
  id: string;
  title: string;
  domain: DomainName;
  experienceTarget: string;
  summary: string;
  requiredSkills: string[];
  preferredSkills: string[];
  responsibilities: string[];
  descriptionText: string;
}

export interface LearningSuggestion {
  skill: string;
  category: SkillCategory;
  recommendation: string;
}

export interface RoleMatchResult {
  candidateId: string;
  candidateName: string;
  roleId: string;
  roleTitle: string;
  keywordScore: number;
  tfidfCosineScore: number;
  compositeReferenceScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  preferredMatched: string[];
  suggestedLearningAreas: LearningSuggestion[];
}

export interface QueuedResumeFile {
  id: string;
  file: File;
  name: string;
  sizeBytes: number;
  extension: 'pdf' | 'docx' | 'invalid';
  validationError?: string;
}

export interface UploadBatchResultItem {
  fileName: string;
  fileType: 'pdf' | 'docx' | 'unknown';
  sizeBytes: number;
  status: 'ok' | 'error' | 'duplicate';
  error?: string;
  candidateId?: string;
  candidateName?: string;
}
