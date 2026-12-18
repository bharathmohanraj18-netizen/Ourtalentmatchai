import { SKILL_CATEGORIES, type SkillCategory, type SkillEvidence } from '../types';

export interface SkillDefinition {
  canonical: string;
  category: SkillCategory;
  aliases: string[];
  learningTip: string;
}

export const SKILL_DICTIONARY: SkillDefinition[] = [
  // 1. Programming Languages
  {
    canonical: 'Python',
    category: 'Programming Languages',
    aliases: ['python', 'python3', 'python 3'],
    learningTip: 'Master Python data structures, OOP, and virtual environments for scripting and ML workflows.',
  },
  {
    canonical: 'JavaScript',
    category: 'Programming Languages',
    aliases: ['javascript', 'js', 'es6', 'ecmascript'],
    learningTip: 'Strengthen modern ES6+ JavaScript, async/await, and DOM manipulation.',
  },
  {
    canonical: 'TypeScript',
    category: 'Programming Languages',
    aliases: ['typescript', 'ts'],
    learningTip: 'Learn static type annotations, interfaces, and strict compiler checks in TypeScript.',
  },
  {
    canonical: 'Java',
    category: 'Programming Languages',
    aliases: ['java', 'core java', 'java 17', 'java 11'],
    learningTip: 'Practice Java collections, concurrency, and enterprise backend fundamentals.',
  },
  {
    canonical: 'C++',
    category: 'Programming Languages',
    aliases: ['c++', 'cpp'],
    learningTip: 'Review C++ STL, memory management, and algorithmic problem solving.',
  },
  {
    canonical: 'C',
    category: 'Programming Languages',
    aliases: ['c programming', 'ansi c'],
    learningTip: 'Build foundations in pointers, systems programming, and memory layout in C.',
  },
  {
    canonical: 'SQL',
    category: 'Programming Languages',
    aliases: ['sql', 't-sql', 'pl/sql'],
    learningTip: 'Practice joins, window functions, indexing, and query optimization in SQL.',
  },
  {
    canonical: 'Go',
    category: 'Programming Languages',
    aliases: ['golang', 'go language'],
    learningTip: 'Explore Go goroutines, channels, and lightweight HTTP microservices.',
  },
  {
    canonical: 'Bash',
    category: 'Programming Languages',
    aliases: ['bash', 'shell scripting', 'zsh', 'powershell'],
    learningTip: 'Automate system administration and security checks using Bash and shell pipelines.',
  },
  {
    canonical: 'R',
    category: 'Programming Languages',
    aliases: ['r programming', 'rstudio'],
    learningTip: 'Practice statistical modeling and data visualization with R and tidyverse.',
  },
  {
    canonical: 'PHP',
    category: 'Programming Languages',
    aliases: ['php'],
    learningTip: 'Review server-side scripting and secure input validation in PHP.',
  },

  // 2. Web Technologies
  {
    canonical: 'HTML5',
    category: 'Web Technologies',
    aliases: ['html', 'html5', 'semantic html'],
    learningTip: 'Focus on semantic HTML5 elements, forms, and accessible document structure.',
  },
  {
    canonical: 'CSS3',
    category: 'Web Technologies',
    aliases: ['css', 'css3', 'flexbox', 'css grid', 'sass', 'scss'],
    learningTip: 'Master CSS Grid, Flexbox, custom properties, and responsive layouts.',
  },
  {
    canonical: 'Tailwind CSS',
    category: 'Web Technologies',
    aliases: ['tailwind', 'tailwind css', 'tailwindcss'],
    learningTip: 'Build rapid, consistent design tokens and responsive layouts using Tailwind CSS.',
  },
  {
    canonical: 'REST APIs',
    category: 'Web Technologies',
    aliases: ['rest', 'rest api', 'rest apis', 'restful', 'restful apis', 'http'],
    learningTip: 'Design resource-oriented REST endpoints with proper status codes and validation.',
  },
  {
    canonical: 'GraphQL',
    category: 'Web Technologies',
    aliases: ['graphql', 'apollo'],
    learningTip: 'Learn GraphQL schemas, resolvers, and strongly typed client queries.',
  },
  {
    canonical: 'WebSockets',
    category: 'Web Technologies',
    aliases: ['websocket', 'websockets', 'socket.io'],
    learningTip: 'Implement bi-directional real-time communication with WebSockets.',
  },
  {
    canonical: 'Responsive Design',
    category: 'Web Technologies',
    aliases: ['responsive design', 'responsive web design', 'mobile-first'],
    learningTip: 'Design adaptive breakpoints and fluid grids for desktop and mobile viewports.',
  },
  {
    canonical: 'Web Accessibility',
    category: 'Web Technologies',
    aliases: ['accessibility', 'wcag', 'a11y', 'aria'],
    learningTip: 'Apply WCAG AA contrast, keyboard navigation, and semantic ARIA landmarks.',
  },
  {
    canonical: 'OAuth 2.0 / JWT',
    category: 'Web Technologies',
    aliases: ['oauth', 'oauth2', 'oauth 2.0', 'jwt', 'json web token'],
    learningTip: 'Understand token-based authentication, OAuth 2.0 flows, and secure session handling.',
  },

  // 3. Frameworks
  {
    canonical: 'React',
    category: 'Frameworks',
    aliases: ['react', 'reactjs', 'react.js'],
    learningTip: 'Build modular React components with hooks, state management, and performance tuning.',
  },
  {
    canonical: 'Next.js',
    category: 'Frameworks',
    aliases: ['next.js', 'nextjs'],
    learningTip: 'Explore server rendering, routing, and full-stack patterns in Next.js.',
  },
  {
    canonical: 'Node.js',
    category: 'Frameworks',
    aliases: ['node.js', 'nodejs', 'node'],
    learningTip: 'Develop scalable asynchronous backend services and APIs using Node.js.',
  },
  {
    canonical: 'Express.js',
    category: 'Frameworks',
    aliases: ['express', 'express.js', 'expressjs'],
    learningTip: 'Structure Express middleware, routing, error handlers, and request validation.',
  },
  {
    canonical: 'Django',
    category: 'Frameworks',
    aliases: ['django', 'django rest framework'],
    learningTip: 'Learn Django ORM, authentication, and REST API serialization.',
  },
  {
    canonical: 'Flask',
    category: 'Frameworks',
    aliases: ['flask'],
    learningTip: 'Create lightweight Python APIs and model-serving endpoints using Flask.',
  },
  {
    canonical: 'FastAPI',
    category: 'Frameworks',
    aliases: ['fastapi'],
    learningTip: 'Build high-speed typed Python APIs with Pydantic validation in FastAPI.',
  },
  {
    canonical: 'Streamlit',
    category: 'Frameworks',
    aliases: ['streamlit'],
    learningTip: 'Prototype interactive Python data and ML dashboards rapidly using Streamlit.',
  },
  {
    canonical: 'Angular',
    category: 'Frameworks',
    aliases: ['angular'],
    learningTip: 'Learn component architecture, dependency injection, and RxJS in Angular.',
  },
  {
    canonical: 'Vue.js',
    category: 'Frameworks',
    aliases: ['vue', 'vue.js', 'vuejs'],
    learningTip: 'Build reactive interfaces with Vue Composition API and component state.',
  },
  {
    canonical: 'Spring Boot',
    category: 'Frameworks',
    aliases: ['spring boot', 'spring'],
    learningTip: 'Develop production Java microservices and REST controllers with Spring Boot.',
  },

  // 4. Databases
  {
    canonical: 'PostgreSQL',
    category: 'Databases',
    aliases: ['postgresql', 'postgres'],
    learningTip: 'Master relational schema design, ACID transactions, and indexing in PostgreSQL.',
  },
  {
    canonical: 'MySQL',
    category: 'Databases',
    aliases: ['mysql'],
    learningTip: 'Practice normalized schema design and relational queries in MySQL.',
  },
  {
    canonical: 'MongoDB',
    category: 'Databases',
    aliases: ['mongodb', 'mongo', 'mongoose'],
    learningTip: 'Model document collections, aggregation pipelines, and indexes in MongoDB.',
  },
  {
    canonical: 'SQLite',
    category: 'Databases',
    aliases: ['sqlite'],
    learningTip: 'Use lightweight embedded relational storage effectively with SQLite.',
  },
  {
    canonical: 'Redis',
    category: 'Databases',
    aliases: ['redis'],
    learningTip: 'Implement caching, rate limiting, and pub/sub queues using Redis.',
  },
  {
    canonical: 'Firebase Firestore',
    category: 'Databases',
    aliases: ['firebase', 'firestore'],
    learningTip: 'Design NoSQL document collections and security rules in Firebase Firestore.',
  },

  // 5. AI and Machine Learning
  {
    canonical: 'Scikit-learn',
    category: 'AI and Machine Learning',
    aliases: ['scikit-learn', 'sklearn', 'scikit learn'],
    learningTip: 'Build classification, regression, clustering, and TF-IDF pipelines in Scikit-learn.',
  },
  {
    canonical: 'Pandas',
    category: 'AI and Machine Learning',
    aliases: ['pandas'],
    learningTip: 'Master DataFrame cleaning, grouping, merging, and exploratory analysis with Pandas.',
  },
  {
    canonical: 'NumPy',
    category: 'AI and Machine Learning',
    aliases: ['numpy'],
    learningTip: 'Use vectorized matrix operations and numerical arrays with NumPy.',
  },
  {
    canonical: 'TensorFlow',
    category: 'AI and Machine Learning',
    aliases: ['tensorflow', 'keras'],
    learningTip: 'Train neural networks and export inference models with TensorFlow / Keras.',
  },
  {
    canonical: 'PyTorch',
    category: 'AI and Machine Learning',
    aliases: ['pytorch', 'torch'],
    learningTip: 'Implement custom tensor models and training loops in PyTorch.',
  },
  {
    canonical: 'Natural Language Processing',
    category: 'AI and Machine Learning',
    aliases: ['nlp', 'natural language processing', 'spacy', 'nltk'],
    learningTip: 'Apply tokenization, lemmatization, NER, and text classification in NLP.',
  },
  {
    canonical: 'TF-IDF',
    category: 'AI and Machine Learning',
    aliases: ['tf-idf', 'tfidf', 'term frequency'],
    learningTip: 'Weight domain terms cleanly across document corpora using TF-IDF vectorization.',
  },
  {
    canonical: 'Cosine Similarity',
    category: 'AI and Machine Learning',
    aliases: ['cosine similarity'],
    learningTip: 'Measure vector alignment between resumes and job descriptions via cosine similarity.',
  },
  {
    canonical: 'Machine Learning',
    category: 'AI and Machine Learning',
    aliases: ['machine learning', 'supervised learning', 'unsupervised learning', 'xgboost', 'random forest'],
    learningTip: 'Practice cross-validation, evaluation metrics (F1, ROC-AUC), and model selection.',
  },
  {
    canonical: 'Deep Learning',
    category: 'AI and Machine Learning',
    aliases: ['deep learning', 'neural networks', 'cnn', 'rnn', 'transformers', 'hugging face'],
    learningTip: 'Explore neural architectures, fine-tuning, and transfer learning.',
  },
  {
    canonical: 'Computer Vision',
    category: 'AI and Machine Learning',
    aliases: ['computer vision', 'opencv', 'yolo', 'image classification'],
    learningTip: 'Build image preprocessing and object detection pipelines with OpenCV.',
  },
  {
    canonical: 'Data Visualization',
    category: 'AI and Machine Learning',
    aliases: ['matplotlib', 'seaborn', 'plotly', 'data visualization'],
    learningTip: 'Communicate model insights clearly with Matplotlib, Seaborn, or Plotly.',
  },

  // 6. Cyber Security
  {
    canonical: 'Network Security',
    category: 'Cyber Security',
    aliases: ['network security', 'tcp/ip', 'ids', 'ips', 'vpn'],
    learningTip: 'Study TCP/IP packet flow, intrusion detection, and network segmentation.',
  },
  {
    canonical: 'Penetration Testing',
    category: 'Cyber Security',
    aliases: ['penetration testing', 'pentesting', 'ethical hacking', 'red teaming'],
    learningTip: 'Practice structured reconnaissance, exploitation, and remediation reporting.',
  },
  {
    canonical: 'OWASP Top 10',
    category: 'Cyber Security',
    aliases: ['owasp', 'owasp top 10', 'sql injection', 'xss', 'csrf'],
    learningTip: 'Learn to identify and mitigate injection, XSS, broken auth, and SSRF risks.',
  },
  {
    canonical: 'Kali Linux',
    category: 'Cyber Security',
    aliases: ['kali linux', 'kali'],
    learningTip: 'Gain fluency with Kali Linux security auditing workflows.',
  },
  {
    canonical: 'Wireshark',
    category: 'Cyber Security',
    aliases: ['wireshark', 'packet analysis'],
    learningTip: 'Inspect network traffic captures and detect anomalies in Wireshark.',
  },
  {
    canonical: 'Nmap',
    category: 'Cyber Security',
    aliases: ['nmap', 'port scanning'],
    learningTip: 'Conduct authorized host discovery and service enumeration with Nmap.',
  },
  {
    canonical: 'Burp Suite',
    category: 'Cyber Security',
    aliases: ['burp suite', 'burpsuite'],
    learningTip: 'Intercept and test web application requests for vulnerabilities using Burp Suite.',
  },
  {
    canonical: 'SIEM / Log Analysis',
    category: 'Cyber Security',
    aliases: ['siem', 'splunk', 'wazuh', 'log analysis', 'soc'],
    learningTip: 'Correlate security alerts and triage incidents in a SIEM console.',
  },
  {
    canonical: 'Vulnerability Assessment',
    category: 'Cyber Security',
    aliases: ['vulnerability assessment', 'nessus', 'openvas', 'cve'],
    learningTip: 'Prioritize CVEs and validate remediation across hosts and web apps.',
  },
  {
    canonical: 'Cryptography',
    category: 'Cyber Security',
    aliases: ['cryptography', 'encryption', 'tls', 'ssl', 'pki', 'hashing'],
    learningTip: 'Understand symmetric/asymmetric encryption, hashing, and TLS certificates.',
  },
  {
    canonical: 'Incident Response',
    category: 'Cyber Security',
    aliases: ['incident response', 'threat hunting', 'digital forensics', 'malware analysis'],
    learningTip: 'Practice containment, forensic triage, and post-incident review workflows.',
  },

  // 7. Cloud and DevOps
  {
    canonical: 'AWS',
    category: 'Cloud and DevOps',
    aliases: ['aws', 'amazon web services', 'ec2', 's3', 'lambda'],
    learningTip: 'Deploy and secure cloud workloads using core AWS compute, IAM, and storage services.',
  },
  {
    canonical: 'Docker',
    category: 'Cloud and DevOps',
    aliases: ['docker', 'containers', 'dockerfile'],
    learningTip: 'Containerize applications reproducibly using multi-stage Dockerfiles.',
  },
  {
    canonical: 'Kubernetes',
    category: 'Cloud and DevOps',
    aliases: ['kubernetes', 'k8s'],
    learningTip: 'Learn container orchestration, deployments, and health probes in Kubernetes.',
  },
  {
    canonical: 'CI/CD',
    category: 'Cloud and DevOps',
    aliases: ['ci/cd', 'cicd', 'github actions', 'jenkins', 'gitlab ci'],
    learningTip: 'Automate linting, testing, and deployment pipelines with GitHub Actions.',
  },
  {
    canonical: 'Linux',
    category: 'Cloud and DevOps',
    aliases: ['linux', 'ubuntu', 'centos', 'debian'],
    learningTip: 'Strengthen Linux permissions, systemd services, networking, and CLI proficiency.',
  },
  {
    canonical: 'Google Cloud',
    category: 'Cloud and DevOps',
    aliases: ['gcp', 'google cloud', 'cloud run'],
    learningTip: 'Explore managed container hosting and IAM controls on Google Cloud.',
  },
  {
    canonical: 'Azure',
    category: 'Cloud and DevOps',
    aliases: ['azure', 'microsoft azure'],
    learningTip: 'Learn cloud resource management and identity services on Azure.',
  },

  // 8. UI/UX Tools
  {
    canonical: 'Figma',
    category: 'UI/UX Tools',
    aliases: ['figma'],
    learningTip: 'Master Figma Auto Layout, components, variants, and interactive prototypes.',
  },
  {
    canonical: 'Adobe XD',
    category: 'UI/UX Tools',
    aliases: ['adobe xd'],
    learningTip: 'Create interactive screen flows and design handoff specs in Adobe XD.',
  },
  {
    canonical: 'Wireframing',
    category: 'UI/UX Tools',
    aliases: ['wireframing', 'wireframes', 'low-fidelity'],
    learningTip: 'Sketch user journeys and information hierarchy quickly through wireframes.',
  },
  {
    canonical: 'Prototyping',
    category: 'UI/UX Tools',
    aliases: ['prototyping', 'interactive prototypes', 'prototype'],
    learningTip: 'Validate interaction flows early with clickable high-fidelity prototypes.',
  },
  {
    canonical: 'User Research',
    category: 'UI/UX Tools',
    aliases: ['user research', 'ux research', 'user interviews', 'personas', 'journey mapping'],
    learningTip: 'Conduct structured user interviews, synthesize insights, and map user journeys.',
  },
  {
    canonical: 'Usability Testing',
    category: 'UI/UX Tools',
    aliases: ['usability testing', 'a/b testing', 'heuristic evaluation'],
    learningTip: 'Run moderated usability tests and apply Nielsen heuristics to spot friction.',
  },
  {
    canonical: 'Design Systems',
    category: 'UI/UX Tools',
    aliases: ['design system', 'design systems', 'ui kit', 'style guide', 'tokens'],
    learningTip: 'Build scalable component libraries with consistent spacing, color, and typography tokens.',
  },
  {
    canonical: 'Information Architecture',
    category: 'UI/UX Tools',
    aliases: ['information architecture', 'user flows', 'sitemap', 'card sorting'],
    learningTip: 'Structure intuitive navigation hierarchies through card sorting and user flows.',
  },
  {
    canonical: 'Sketch / Framer',
    category: 'UI/UX Tools',
    aliases: ['sketch', 'framer', 'invision', 'miro'],
    learningTip: 'Use collaborative whiteboarding and interactive motion tools for design exploration.',
  },

  // 9. Development Tools
  {
    canonical: 'Git',
    category: 'Development Tools',
    aliases: ['git', 'version control'],
    learningTip: 'Practice branching, rebasing, pull requests, and clean commit histories with Git.',
  },
  {
    canonical: 'GitHub',
    category: 'Development Tools',
    aliases: ['github'],
    learningTip: 'Collaborate with pull requests, code reviews, and issue tracking on GitHub.',
  },
  {
    canonical: 'VS Code',
    category: 'Development Tools',
    aliases: ['vs code', 'vscode', 'visual studio code'],
    learningTip: 'Improve debugging and productivity with extensions and workspace tooling in VS Code.',
  },
  {
    canonical: 'Jupyter Notebook',
    category: 'Development Tools',
    aliases: ['jupyter', 'jupyter notebook', 'google colab'],
    learningTip: 'Document reproducible experiments and charts clearly inside Jupyter Notebooks.',
  },
  {
    canonical: 'Postman',
    category: 'Development Tools',
    aliases: ['postman', 'insomnia', 'swagger'],
    learningTip: 'Test API contracts, auth headers, and edge cases systematically in Postman.',
  },
  {
    canonical: 'Pytest / Jest',
    category: 'Development Tools',
    aliases: ['pytest', 'jest', 'vitest', 'unit testing', 'selenium', 'cypress'],
    learningTip: 'Write automated unit and integration tests to catch regressions early.',
  },
  {
    canonical: 'Vite / Webpack',
    category: 'Development Tools',
    aliases: ['vite', 'webpack', 'npm', 'pip'],
    learningTip: 'Understand modern frontend bundling, dependency management, and build optimization.',
  },
];

const SKILL_LOOKUP_MAP = new Map<string, SkillDefinition>();
for (const def of SKILL_DICTIONARY) {
  SKILL_LOOKUP_MAP.set(def.canonical.toLowerCase(), def);
  for (const alias of def.aliases) {
    SKILL_LOOKUP_MAP.set(alias.toLowerCase(), def);
  }
}

export function getSkillDefinition(skillName: string): SkillDefinition | undefined {
  return SKILL_LOOKUP_MAP.get(skillName.trim().toLowerCase());
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildAliasPattern(alias: string): RegExp {
  const escaped = escapeRegex(alias);
  // Handle symbols like C++ or C# or Node.js cleanly without breaking on word boundaries
  const startsWord = /^[a-z0-9]/i.test(alias);
  const endsWord = /[a-z0-9]$/i.test(alias);
  const prefix = startsWord ? '(?<![a-z0-9])' : '';
  const suffix = endsWord ? '(?![a-z0-9+#])' : '';
  return new RegExp(`${prefix}${escaped}${suffix}`, 'gi');
}

export interface ExtractedSkillsResult {
  skillsByCategory: Record<SkillCategory, string[]>;
  allSkills: string[];
  skillEvidence: SkillEvidence[];
}

export function extractSkillsFromText(rawText: string): ExtractedSkillsResult {
  const skillsByCategory: Record<SkillCategory, string[]> = {
    'Programming Languages': [],
    'Web Technologies': [],
    Frameworks: [],
    Databases: [],
    'AI and Machine Learning': [],
    'Cyber Security': [],
    'Cloud and DevOps': [],
    'UI/UX Tools': [],
    'Development Tools': [],
  };

  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const skillEvidence: SkillEvidence[] = [];
  const seenSkills = new Set<string>();

  for (const def of SKILL_DICTIONARY) {
    let totalMatches = 0;
    let firstMatchedTerm = '';
    let firstSnippet = '';

    for (const line of lines) {
      for (const alias of def.aliases) {
        const pattern = buildAliasPattern(alias);
        const matches = line.match(pattern);
        if (matches && matches.length > 0) {
          totalMatches += matches.length;
          if (!firstMatchedTerm) {
            firstMatchedTerm = matches[0];
            firstSnippet = line.length > 150 ? `${line.slice(0, 147)}...` : line;
          }
        }
      }
    }

    if (totalMatches > 0 && !seenSkills.has(def.canonical)) {
      seenSkills.add(def.canonical);
      skillsByCategory[def.category].push(def.canonical);
      skillEvidence.push({
        skill: def.canonical,
        category: def.category,
        matchedTerm: firstMatchedTerm,
        lineSnippet: firstSnippet,
        occurrences: totalMatches,
      });
    }
  }

  const allSkills: string[] = [];
  for (const category of SKILL_CATEGORIES) {
    skillsByCategory[category] = Array.from(new Set(skillsByCategory[category]));
    allSkills.push(...skillsByCategory[category]);
  }

  return {
    skillsByCategory,
    allSkills: Array.from(new Set(allSkills)),
    skillEvidence,
  };
}
