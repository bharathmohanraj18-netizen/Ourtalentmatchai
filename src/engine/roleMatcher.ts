import type {
  CandidateRecord,
  JobRole,
  LearningSuggestion,
  RoleMatchResult,
} from '../types';
import { getSkillDefinition } from './skillDictionary';

const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'has', 'he',
  'in', 'is', 'it', 'its', 'of', 'on', 'or', 'that', 'the', 'to', 'was', 'were',
  'will', 'with', 'we', 'our', 'you', 'your', 'they', 'their', 'this', 'these',
  'those', 'can', 'should', 'would', 'into', 'using', 'used', 'use', 'build',
  'building', 'work', 'working', 'strong', 'good', 'knowledge', 'experience',
  'skills', 'skill', 'ability', 'role', 'intern', 'internship', 'candidate',
]);

/**
 * Text preprocessing:
 * 1. Lowercase normalization
 * 2. Punctuation cleaning (preserving +, #, . inside tokens like C++, C#, Node.js)
 * 3. Tokenization & English stopword removal
 */
export function preprocessAndTokenize(text: string): string[] {
  const normalized = text
    .toLowerCase()
    .replace(/c\+\+/g, 'cplusplus')
    .replace(/c#/g, 'csharp')
    .replace(/tf-idf/g, 'tfidf')
    .replace(/ui\/ux/g, 'uiux')
    .replace(/ci\/cd/g, 'cicd')
    .replace(/[^a-z0-9\s]/g, ' ');

  return normalized
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t));
}

function computeTfIdfVectors(documents: string[]): Array<Map<string, number>> {
  const tokenizedDocs = documents.map((doc) => preprocessAndTokenize(doc));
  const docCount = tokenizedDocs.length;

  const docFreq = new Map<string, number>();
  for (const tokens of tokenizedDocs) {
    const uniqueTokens = new Set(tokens);
    for (const token of uniqueTokens) {
      docFreq.set(token, (docFreq.get(token) ?? 0) + 1);
    }
  }

  return tokenizedDocs.map((tokens) => {
    const termCounts = new Map<string, number>();
    for (const token of tokens) {
      termCounts.set(token, (termCounts.get(token) ?? 0) + 1);
    }

    const totalTerms = tokens.length || 1;
    const vector = new Map<string, number>();
    let normSquared = 0;

    for (const [term, count] of termCounts.entries()) {
      const tf = count / totalTerms;
      const df = docFreq.get(term) ?? 0;
      const idf = Math.log((docCount + 1) / (df + 1)) + 1;
      const weight = tf * idf;
      vector.set(term, weight);
      normSquared += weight * weight;
    }

    const norm = Math.sqrt(normSquared) || 1;
    for (const [term, weight] of vector.entries()) {
      vector.set(term, weight / norm);
    }

    return vector;
  });
}

function cosineSimilarity(a: Map<string, number>, b: Map<string, number>): number {
  let dot = 0;
  for (const [term, weightA] of a.entries()) {
    const weightB = b.get(term);
    if (weightB !== undefined) {
      dot += weightA * weightB;
    }
  }
  return Math.max(0, Math.min(1, dot));
}

export function evaluateCandidatesForRole(
  candidates: CandidateRecord[],
  role: JobRole
): RoleMatchResult[] {
  if (candidates.length === 0) return [];

  // Build corpus with all candidate resumes + the selected role description
  const roleDoc = `${role.title} ${role.domain} ${role.summary} ${role.requiredSkills.join(' ')} ${role.preferredSkills.join(' ')} ${role.responsibilities.join(' ')} ${role.descriptionText}`;
  const candidateDocs = candidates.map(
    (c) => `${c.rawText} ${c.allSkills.join(' ')}`
  );

  const vectors = computeTfIdfVectors([roleDoc, ...candidateDocs]);
  const roleVector = vectors[0];

  return candidates
    .map((candidate, idx) => {
      const candidateVector = vectors[idx + 1];
      const candidateSkillSet = new Set(
        candidate.allSkills.map((s) => s.toLowerCase())
      );

      const matchedSkills: string[] = [];
      const missingSkills: string[] = [];

      for (const req of role.requiredSkills) {
        if (candidateSkillSet.has(req.toLowerCase())) {
          matchedSkills.push(req);
        } else {
          missingSkills.push(req);
        }
      }

      const preferredMatched = role.preferredSkills.filter((pref) =>
        candidateSkillSet.has(pref.toLowerCase())
      );

      const keywordScore =
        role.requiredSkills.length > 0
          ? Math.round((matchedSkills.length / role.requiredSkills.length) * 1000) / 10
          : 0;

      const rawCosine = cosineSimilarity(roleVector, candidateVector);
      const tfidfCosineScore = Math.round(rawCosine * 1000) / 10;

      const compositeReferenceScore =
        Math.round((keywordScore * 0.65 + tfidfCosineScore * 0.35) * 10) / 10;

      const suggestedLearningAreas: LearningSuggestion[] = missingSkills.map(
        (missingSkill) => {
          const def = getSkillDefinition(missingSkill);
          return {
            skill: missingSkill,
            category: def?.category ?? 'Development Tools',
            recommendation:
              def?.learningTip ??
              `Build a focused mini-project demonstrating ${missingSkill} aligned with ${role.title} tasks.`,
          };
        }
      );

      return {
        candidateId: candidate.id,
        candidateName: candidate.name,
        roleId: role.id,
        roleTitle: role.title,
        keywordScore,
        tfidfCosineScore,
        compositeReferenceScore,
        matchedSkills,
        missingSkills,
        preferredMatched,
        suggestedLearningAreas,
      };
    })
    .sort((a, b) => b.compositeReferenceScore - a.compositeReferenceScore);
}
