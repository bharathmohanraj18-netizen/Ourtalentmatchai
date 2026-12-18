import { DOMAINS, type DomainClassification, type DomainName, type DomainScoreDetail } from '../types';

interface DomainRuleSet {
  primarySkills: Record<string, number>;
  secondarySkills: Record<string, number>;
  textSignals: Array<{ term: string; weight: number }>;
}

const DOMAIN_RULES: Record<DomainName, DomainRuleSet> = {
  'Artificial Intelligence and Machine Learning': {
    primarySkills: {
      'Scikit-learn': 4,
      TensorFlow: 4,
      PyTorch: 4,
      'Natural Language Processing': 4,
      'Machine Learning': 4,
      'Deep Learning': 4,
      'Computer Vision': 4,
      'TF-IDF': 3,
      'Cosine Similarity': 3,
      Pandas: 3,
      NumPy: 3,
      'Jupyter Notebook': 2,
      'Data Visualization': 2,
    },
    secondarySkills: {
      Python: 2,
      SQL: 1,
      R: 2,
      FastAPI: 1,
      Flask: 1,
      Streamlit: 2,
    },
    textSignals: [
      { term: 'machine learning', weight: 2 },
      { term: 'neural network', weight: 2 },
      { term: 'predictive model', weight: 2 },
      { term: 'classification', weight: 1 },
      { term: 'regression', weight: 1 },
      { term: 'dataset', weight: 1 },
      { term: 'feature engineering', weight: 2 },
      { term: 'data science', weight: 2 },
    ],
  },
  'Web Development': {
    primarySkills: {
      React: 4,
      'Next.js': 4,
      'Node.js': 4,
      'Express.js': 4,
      HTML5: 3,
      CSS3: 3,
      'Tailwind CSS': 3,
      'REST APIs': 3,
      GraphQL: 3,
      Angular: 4,
      'Vue.js': 4,
      Django: 3,
      'Spring Boot': 3,
      TypeScript: 3,
      JavaScript: 3,
    },
    secondarySkills: {
      MongoDB: 2,
      PostgreSQL: 2,
      MySQL: 2,
      'Responsive Design': 2,
      'OAuth 2.0 / JWT': 2,
      WebSockets: 2,
      Docker: 1,
      Git: 1,
    },
    textSignals: [
      { term: 'full stack', weight: 2 },
      { term: 'full-stack', weight: 2 },
      { term: 'frontend', weight: 2 },
      { term: 'backend', weight: 2 },
      { term: 'web application', weight: 2 },
      { term: 'web developer', weight: 2 },
      { term: 'deployment', weight: 1 },
    ],
  },
  'Cyber Security': {
    primarySkills: {
      'Network Security': 4,
      'Penetration Testing': 4,
      'OWASP Top 10': 4,
      'Kali Linux': 4,
      Wireshark: 4,
      Nmap: 4,
      'Burp Suite': 4,
      'SIEM / Log Analysis': 4,
      'Vulnerability Assessment': 4,
      Cryptography: 3,
      'Incident Response': 4,
    },
    secondarySkills: {
      Linux: 2,
      Bash: 2,
      Python: 1,
      'OAuth 2.0 / JWT': 1,
    },
    textSignals: [
      { term: 'cyber security', weight: 3 },
      { term: 'cybersecurity', weight: 3 },
      { term: 'security analyst', weight: 2 },
      { term: 'threat', weight: 1 },
      { term: 'firewall', weight: 2 },
      { term: 'malware', weight: 2 },
      { term: 'vulnerability', weight: 2 },
      { term: 'soc', weight: 2 },
    ],
  },
  'UI/UX Design': {
    primarySkills: {
      Figma: 4,
      'Adobe XD': 4,
      Wireframing: 4,
      Prototyping: 4,
      'User Research': 4,
      'Usability Testing': 4,
      'Design Systems': 4,
      'Information Architecture': 4,
      'Sketch / Framer': 4,
    },
    secondarySkills: {
      'Web Accessibility': 2,
      'Responsive Design': 2,
      HTML5: 1,
      CSS3: 1,
    },
    textSignals: [
      { term: 'ui/ux', weight: 3 },
      { term: 'user experience', weight: 2 },
      { term: 'user interface', weight: 2 },
      { term: 'wireframe', weight: 2 },
      { term: 'case study', weight: 1 },
      { term: 'design thinking', weight: 2 },
      { term: 'persona', weight: 1 },
    ],
  },
};

export function classifyCandidateDomain(
  allSkills: string[],
  rawText: string
): DomainClassification {
  const lowerText = rawText.toLowerCase();
  const skillSet = new Set(allSkills);

  const breakdown: DomainScoreDetail[] = [];

  for (const domain of DOMAINS) {
    const rule = DOMAIN_RULES[domain];
    let rawPoints = 0;
    const matchedSkills: string[] = [];

    for (const [skill, weight] of Object.entries(rule.primarySkills)) {
      if (skillSet.has(skill)) {
        rawPoints += weight;
        matchedSkills.push(`${skill} (+${weight})`);
      }
    }

    for (const [skill, weight] of Object.entries(rule.secondarySkills)) {
      if (skillSet.has(skill)) {
        rawPoints += weight;
        matchedSkills.push(`${skill} (+${weight})`);
      }
    }

    for (const signal of rule.textSignals) {
      if (lowerText.includes(signal.term)) {
        rawPoints += signal.weight;
        matchedSkills.push(`"${signal.term}" (+${signal.weight})`);
      }
    }

    breakdown.push({
      domain,
      rawPoints,
      sharePercent: 0,
      matchedSkills,
    });
  }

  const totalPoints = breakdown.reduce((sum, item) => sum + item.rawPoints, 0);
  for (const item of breakdown) {
    item.sharePercent =
      totalPoints > 0 ? Math.round((item.rawPoints / totalPoints) * 1000) / 10 : 25;
  }

  breakdown.sort((a, b) => b.rawPoints - a.rawPoints);

  const top = breakdown[0];
  const second = breakdown[1];
  const topMarginPoints = top.rawPoints - (second?.rawPoints ?? 0);

  const explanation =
    totalPoints === 0
      ? 'No domain-specific skill or keyword signals were detected in this document. Assigned default fallback; inspect extracted text manually.'
      : `Classified as ${top.domain} because it scored ${top.rawPoints} weighted evidence points (${topMarginPoints} points ahead of ${second.domain} at ${second.rawPoints} points). Note: This is a transparent rule-based evidence score, not a trained ML probability.`;

  return {
    predictedDomain: top.domain,
    method: 'Transparent Weighted Skill-Evidence Classifier (Rule-Based)',
    explanation,
    topMarginPoints,
    breakdown,
  };
}
