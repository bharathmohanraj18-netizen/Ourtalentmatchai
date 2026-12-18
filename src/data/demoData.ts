import { buildCandidateFromRawText } from '../engine/resumeParser';
import type { CandidateRecord, JobRole } from '../types';

export const JOB_ROLES: JobRole[] = [
  {
    id: 'role-aiml-intern',
    title: 'AI/ML Intern',
    domain: 'Artificial Intelligence and Machine Learning',
    experienceTarget: 'Fresher / Final-Year Student / 0–1 Year',
    summary:
      'Assist the applied data science team with text preprocessing, feature engineering, predictive modeling, NLP skill pipelines, and evaluation dashboards.',
    requiredSkills: [
      'Python',
      'Pandas',
      'NumPy',
      'Scikit-learn',
      'Machine Learning',
      'Natural Language Processing',
      'TF-IDF',
      'SQL',
      'Git',
    ],
    preferredSkills: ['TensorFlow', 'PyTorch', 'Streamlit', 'Jupyter Notebook', 'Data Visualization'],
    responsibilities: [
      'Clean structured and unstructured text datasets using Python, Pandas, and NumPy.',
      'Build classification and similarity models with Scikit-learn, TF-IDF, and Cosine Similarity.',
      'Evaluate model accuracy and precision-recall trade-offs in Jupyter Notebooks.',
      'Collaborate using Git and document reproducible experiment workflows.',
    ],
    descriptionText:
      'AI ML Intern machine learning natural language processing python pandas numpy scikit-learn tfidf cosine similarity supervised classification feature engineering jupyter notebook sql data visualization model evaluation streamlit tensorflow pytorch git',
  },
  {
    id: 'role-web-intern',
    title: 'Web Development Intern',
    domain: 'Web Development',
    experienceTarget: 'Fresher / Final-Year Student / 0–1 Year',
    summary:
      'Build responsive, accessible frontend interfaces and clean RESTful backend APIs for modern SaaS web applications.',
    requiredSkills: [
      'HTML5',
      'CSS3',
      'JavaScript',
      'TypeScript',
      'React',
      'Node.js',
      'Express.js',
      'REST APIs',
      'SQL',
      'Git',
    ],
    preferredSkills: ['Tailwind CSS', 'PostgreSQL', 'MongoDB', 'Next.js', 'Postman'],
    responsibilities: [
      'Implement modular React and TypeScript user interfaces with responsive CSS layouts.',
      'Design and test Express.js REST APIs backed by PostgreSQL or MongoDB.',
      'Maintain clean Git branches, pull requests, and API documentation in Postman.',
      'Ensure cross-browser responsiveness and accessibility compliance.',
    ],
    descriptionText:
      'Web Development Intern full stack frontend backend html5 css3 javascript typescript react nextjs nodejs expressjs rest apis postgresql mongodb tailwind css responsive design sql git github postman web application',
  },
  {
    id: 'role-security-intern',
    title: 'Cyber Security Intern',
    domain: 'Cyber Security',
    experienceTarget: 'Fresher / Final-Year Student / 0–1 Year',
    summary:
      'Support vulnerability assessments, web application security testing, network traffic inspection, and SIEM log triage.',
    requiredSkills: [
      'Network Security',
      'OWASP Top 10',
      'Penetration Testing',
      'Wireshark',
      'Nmap',
      'Linux',
      'Bash',
      'Vulnerability Assessment',
      'Python',
    ],
    preferredSkills: ['Kali Linux', 'Burp Suite', 'SIEM / Log Analysis', 'Cryptography', 'Incident Response'],
    responsibilities: [
      'Perform authorized vulnerability scans and service enumeration with Nmap and Kali Linux.',
      'Inspect suspicious packet captures in Wireshark and triage SIEM security alerts.',
      'Test web endpoints against OWASP Top 10 vulnerabilities using Burp Suite.',
      'Automate log parsing and security checks using Python and Bash scripts.',
    ],
    descriptionText:
      'Cyber Security Intern network security owasp top 10 penetration testing vulnerability assessment wireshark nmap burp suite kali linux siem log analysis incident response cryptography linux bash python tcp ip',
  },
  {
    id: 'role-uiux-intern',
    title: 'UI/UX Intern',
    domain: 'UI/UX Design',
    experienceTarget: 'Fresher / Portfolio Candidate / 0–1 Year',
    summary:
      'Craft intuitive user journeys, wireframes, interactive Figma prototypes, and accessible component design systems.',
    requiredSkills: [
      'Figma',
      'Wireframing',
      'Prototyping',
      'User Research',
      'Usability Testing',
      'Design Systems',
      'Information Architecture',
      'Web Accessibility',
    ],
    preferredSkills: ['Adobe XD', 'Responsive Design', 'HTML5', 'CSS3', 'Sketch / Framer'],
    responsibilities: [
      'Conduct user interviews, persona synthesis, and heuristic usability testing.',
      'Translate complex workflows into low-fidelity wireframes and clickable Figma prototypes.',
      'Maintain reusable design system tokens, typography scales, and WCAG AA color contrast.',
      'Collaborate closely with frontend developers during responsive UI handoff.',
    ],
    descriptionText:
      'UI UX Intern user interface user experience figma adobe xd wireframing prototyping user research usability testing design systems information architecture accessibility wcag responsive design user flows case study',
  },
];

interface SyntheticSeed {
  id: string;
  name: string;
  fileName: string;
  rawText: string;
}

const SYNTHETIC_SEEDS: SyntheticSeed[] = [
  {
    id: 'DEMO-001',
    name: 'Arun Kumar',
    fileName: 'Arun_Resume_DEMO.docx',
    rawText: `Arun Kumar
arun.kumar.demo@example.com | +91 98401 22310

EDUCATION
B.Tech in Computer Science and Engineering, Anna University (2021 - 2025) | CGPA: 8.7/10

TECHNICAL SKILLS
Programming Languages: Python, SQL, C++
AI and Machine Learning: Scikit-learn, Pandas, NumPy, Natural Language Processing, TF-IDF, Cosine Similarity, Machine Learning, TensorFlow
Frameworks & Tools: Streamlit, Flask, Git, GitHub, Jupyter Notebook, Matplotlib

PROJECTS
Talent Screening NLP Pipeline: Built a resume-to-role matching engine using Python, TF-IDF vectorization, Cosine Similarity, and Scikit-learn with a Streamlit interface.
Customer Churn Classifier: Engineered tabular features with Pandas and NumPy to train Random Forest and XGBoost classifiers achieving 89% F1-score.

EXPERIENCE
Data Science Trainee, Meridian Analytics Lab (May 2024 - July 2024)
Preprocessed 12,000+ support tickets using NLP tokenization and built SQL reporting queries.

CERTIFICATIONS
Machine Learning Specialization (Coursera)
Python for Data Science and AI`,
  },
  {
    id: 'DEMO-002',
    name: 'Divya Krishnan',
    fileName: 'Divya_Resume_DEMO.docx',
    rawText: `Divya Krishnan
divya.krishnan.demo@example.com | +91 98402 44190

EDUCATION
B.E. in Information Technology, PSG College of Technology (2021 - 2025) | CGPA: 9.0/10

TECHNICAL SKILLS
Programming Languages: TypeScript, JavaScript, SQL, Python
Web Technologies: HTML5, CSS3, Tailwind CSS, REST APIs, Responsive Design, OAuth 2.0 / JWT
Frameworks: React, Next.js, Node.js, Express.js
Databases & Tools: PostgreSQL, MongoDB, Git, GitHub, Postman, Docker

PROJECTS
Campus Placement Portal: Developed a full-stack web application with React, TypeScript, Tailwind CSS, Node.js, Express.js, and PostgreSQL supporting JWT authentication.
Real-Time Task Tracker: Built REST APIs and responsive dashboard layouts with Next.js and MongoDB.

EXPERIENCE
Web Engineering Intern, Crescent Digital Systems (June 2024 - August 2024)
Delivered reusable React UI components, integrated REST APIs tested in Postman, and reduced bundle load time by 24%.

CERTIFICATIONS
Meta Front-End Developer Professional Certificate
Node.js & PostgreSQL Backend Essentials`,
  },
  {
    id: 'DEMO-003',
    name: 'Karthik Raj',
    fileName: 'Karthik_Resume_DEMO.docx',
    rawText: `Karthik Raj
karthik.raj.demo@example.com | +91 97890 11234

EDUCATION
B.Tech in Cyber Security & Networks, Amrita Vishwa Vidyapeetham (2021 - 2025) | CGPA: 8.5/10

TECHNICAL SKILLS
Security & Operations: Network Security, Penetration Testing, OWASP Top 10, Kali Linux, Wireshark, Nmap, Burp Suite, Vulnerability Assessment, SIEM / Log Analysis, Incident Response, Cryptography
Scripting & OS: Python, Bash, Linux, Git, Docker

PROJECTS
Web Vulnerability Scanner: Automated SQL Injection and XSS detection checks aligned with OWASP Top 10 using Python and Burp Suite test cases.
Home Lab SOC Telemetry Monitor: Configured Wazuh SIEM log analysis and Wireshark packet capture triage on Ubuntu Linux.

EXPERIENCE
Security Operations Intern, SentinelGrid InfoSec (May 2024 - July 2024)
Executed authorized Nmap enumeration, analyzed network packet anomalies, and documented CVE remediation steps.

CERTIFICATIONS
CompTIA Security+ (SY0-701)
Google Cybersecurity Professional Certificate`,
  },
  {
    id: 'DEMO-004',
    name: 'Priya Nair',
    fileName: 'Priya_Resume_DEMO.docx',
    rawText: `Priya Nair
priya.nair.demo@example.com | +91 98951 67210

EDUCATION
B.Des in Interaction Design, National Institute of Design (2021 - 2025) | GPA: 8.9/10

TECHNICAL SKILLS
UI/UX Tools: Figma, Adobe XD, Wireframing, Prototyping, User Research, Usability Testing, Design Systems, Information Architecture, Sketch / Framer
Web Foundations: HTML5, CSS3, Responsive Design, Web Accessibility

PROJECTS
FinHealth Mobile Onboarding Redesign: Conducted 18 user interviews, mapped information architecture, and built an interactive Figma design system and clickable prototype.
Accessible Healthcare Booking Portal: Audited WCAG AA contrast and keyboard flows, cutting task completion time by 34% in usability testing.

EXPERIENCE
Product Design Intern, Studio Kora Digital (May 2024 - August 2024)
Created wireframes, component variants in Figma, and developer handoff specifications for responsive web screens.

CERTIFICATIONS
Google UX Design Professional Certificate
Interaction Design Foundation — Accessibility for Web Design`,
  },
  {
    id: 'DEMO-005',
    name: 'Rahul Menon',
    fileName: 'Rahul_Resume_DEMO.docx',
    rawText: `Rahul Menon
rahul.menon.demo@example.com | +91 99470 55821

EDUCATION
B.Tech in Computer Science, NIT Calicut (2021 - 2025) | CGPA: 8.4/10

TECHNICAL SKILLS
Programming Languages: Python, JavaScript, SQL, Bash
AI & Web Stack: Scikit-learn, Pandas, NumPy, Deep Learning, PyTorch, FastAPI, React, Docker, Linux, Git, PostgreSQL

PROJECTS
Smart Document Classifier API: Trained a PyTorch and Scikit-learn text classifier served through FastAPI inside a Docker container with a React preview client.
SQL Query Assistant: Built an evaluation harness using Python, Pandas, and PostgreSQL.

EXPERIENCE
Software & ML Intern, Vayu Cloud Labs (June 2024 - August 2024)
Automated CI/CD model deployment scripts on Linux and built REST endpoints in FastAPI.

CERTIFICATIONS
AWS Certified Cloud Practitioner
DeepLearning.AI PyTorch Fundamentals`,
  },
  {
    id: 'DEMO-006',
    name: 'Aditya Sharma',
    fileName: 'Aditya_Sharma_DEMO.pdf',
    rawText: `Aditya Sharma
aditya.sharma.demo@example.com | +91 98112 30984

EDUCATION
M.Tech in Artificial Intelligence, IIIT Hyderabad (2023 - 2025) | CGPA: 9.2/10
B.Tech in Computer Science, DTU Delhi (2019 - 2023)

TECHNICAL SKILLS
Programming Languages: Python, SQL, R
AI and Machine Learning: PyTorch, TensorFlow, Scikit-learn, Natural Language Processing, Deep Learning, Computer Vision, TF-IDF, Cosine Similarity, Pandas, NumPy, Data Visualization
Tools & Cloud: Jupyter Notebook, Git, GitHub, Docker, AWS, Streamlit

PROJECTS
Medical Imaging Triage Model: Built a convolutional neural network in PyTorch and OpenCV for radiology classification.
Academic Paper Recommender: Implemented TF-IDF and Cosine Similarity search across 40,000 abstracts using Scikit-learn and Streamlit.

EXPERIENCE
Graduate ML Research Assistant, IIIT AI Lab (Jan 2024 - Present)
Published internal benchmark comparing NLP transformer embeddings with TF-IDF baselines.

CERTIFICATIONS
TensorFlow Developer Certificate`,
  },
  {
    id: 'DEMO-007',
    name: 'Meera Iyer',
    fileName: 'Meera_Iyer_DEMO.pdf',
    rawText: `Meera Iyer
meera.iyer.demo@example.com | +91 98409 77812

EDUCATION
B.E. in Computer Science, RV College of Engineering (2021 - 2025) | CGPA: 9.1/10

TECHNICAL SKILLS
Web & Frameworks: TypeScript, JavaScript, React, Next.js, Node.js, Express.js, HTML5, CSS3, Tailwind CSS, REST APIs, GraphQL, WebSockets
Databases & DevOps: PostgreSQL, Redis, Docker, CI/CD, Git, GitHub, Pytest / Jest

PROJECTS
Collaborative Code Whiteboard: Engineered real-time syncing using WebSockets, React, TypeScript, and Node.js with Redis session state.
E-Commerce Storefront API: Built GraphQL and REST APIs in Express.js backed by PostgreSQL with Jest integration tests.

EXPERIENCE
Full-Stack Developer Intern, Nimbus Commerce (May 2024 - July 2024)
Implemented responsive checkout views in Next.js and Tailwind CSS, improving Lighthouse accessibility score to 98.

CERTIFICATIONS
Full-Stack TypeScript Engineering Bootcamp`,
  },
  {
    id: 'DEMO-008',
    name: 'Rohan Verma',
    fileName: 'Rohan_Verma_DEMO.pdf',
    rawText: `Rohan Verma
rohan.verma.demo@example.com | +91 98204 61209

EDUCATION
B.Tech in Electronics & Communication, VNIT Nagpur (2021 - 2025) | CGPA: 8.2/10

TECHNICAL SKILLS
Cyber Security: Network Security, Penetration Testing, OWASP Top 10, Nmap, Wireshark, Kali Linux, Burp Suite, Vulnerability Assessment, Cryptography
Programming & Systems: Python, Bash, Linux, SQL, Git

PROJECTS
Automated Port & Service Auditor: Scripted Nmap and Python vulnerability checks producing structured JSON reports.
TLS & Certificate Audit Tool: Analyzed weak cipher suites across local test servers using OpenSSL and Wireshark.

EXPERIENCE
Cyber Security Trainee, ShieldWave Technologies (June 2024 - July 2024)
Assisted in black-box web security testing using Burp Suite and drafted OWASP Top 10 remediation guides.

CERTIFICATIONS
Certified Ethical Hacker (CEH) Candidate Training`,
  },
  {
    id: 'DEMO-009',
    name: 'Ananya Rao',
    fileName: 'Ananya_Rao_DEMO.pdf',
    rawText: `Ananya Rao
ananya.rao.demo@example.com | +91 99001 44560

EDUCATION
B.Des in User Experience Design, MIT Institute of Design (2021 - 2025) | CGPA: 8.8/10

TECHNICAL SKILLS
UI/UX Tools: Figma, Wireframing, Prototyping, User Research, Usability Testing, Design Systems, Information Architecture, Sketch / Framer
Web & Collaboration: Web Accessibility, Responsive Design, HTML5, CSS3, Git

PROJECTS
EdTech Quiz Flow Redesign: Conducted card sorting, built information architecture sitemaps, and validated clickable Figma prototypes with 14 students.
Design Token System: Standardized typography, spacing, and accessible dark-mode contrast tokens in Figma and Framer.

EXPERIENCE
UX Research Intern, BrightPath Learning (May 2024 - July 2024)
Facilitated moderated usability testing sessions and documented actionable UI improvements.

CERTIFICATIONS
Nielsen Norman Group UX Foundations Workshop`,
  },
  {
    id: 'DEMO-010',
    name: 'Sneha Patel',
    fileName: 'Sneha_Patel_DEMO.pdf',
    rawText: `Sneha Patel
sneha.patel.demo@example.com | +91 98251 89032

EDUCATION
B.Tech in Data Science, Nirma University (2021 - 2025) | CGPA: 8.9/10

TECHNICAL SKILLS
Programming Languages: Python, SQL
AI and Machine Learning: Pandas, NumPy, Scikit-learn, Machine Learning, Natural Language Processing, TF-IDF, Data Visualization
Databases & Tools: MySQL, PostgreSQL, Jupyter Notebook, Git, GitHub, Streamlit

PROJECTS
Retail Demand Forecasting Dashboard: Cleaned multi-year sales CSVs with Pandas and built interactive Plotly charts inside Streamlit.
Spam & Phishing SMS Classifier: Applied TF-IDF and Naive Bayes / Logistic Regression in Scikit-learn reaching 96% precision.

EXPERIENCE
Data Analytics Intern, Horizon Retail Tech (June 2024 - August 2024)
Built automated SQL KPI pipelines and Python anomaly checks.

CERTIFICATIONS
IBM Data Science Professional Certificate`,
  },
  {
    id: 'DEMO-011',
    name: 'Vikram Deshmukh',
    fileName: 'Vikram_Deshmukh_DEMO.pdf',
    rawText: `Vikram Deshmukh
vikram.deshmukh.demo@example.com | +91 98223 14567

EDUCATION
B.E. in Computer Engineering, COEP Technological University (2021 - 2025) | CGPA: 8.6/10

TECHNICAL SKILLS
Languages & Backend: Java, Spring Boot, JavaScript, TypeScript, SQL, Python
Web & Databases: React, REST APIs, PostgreSQL, MySQL, Docker, Kubernetes, CI/CD, Git, Postman

PROJECTS
Microservice Inventory Engine: Built Spring Boot REST APIs with PostgreSQL, Docker Compose, and GitHub Actions CI/CD.
Developer Telemetry Portal: Created a React dashboard consuming paginated REST metrics.

EXPERIENCE
Backend Engineering Intern, FinCore Systems (May 2024 - July 2024)
Wrote unit tests, optimized SQL joins, and verified API endpoints in Postman.

CERTIFICATIONS
Oracle Certified Associate Java Programmer`,
  },
  {
    id: 'DEMO-012',
    name: 'Nandini Kulkarni',
    fileName: 'Nandini_Kulkarni_DEMO.docx',
    rawText: `Nandini Kulkarni
nandini.kulkarni.demo@example.com | +91 97654 22018

EDUCATION
B.Tech in Information Security, Manipal Institute of Technology (2021 - 2025) | CGPA: 8.7/10

TECHNICAL SKILLS
Cyber Security: SIEM / Log Analysis, Incident Response, Network Security, Vulnerability Assessment, OWASP Top 10, Wireshark, Nmap, Linux
Scripting & Cloud: Python, Bash, AWS, Docker, Git

PROJECTS
Cloud IAM Audit Script: Developed a Python scanner flagging overly permissive AWS S3 buckets and IAM policies.
SOC Playbook Simulator: Correlated brute-force SSH logs from Linux servers into Splunk SIEM dashboards.

EXPERIENCE
SOC Analyst Intern, CyberPulse Managed Security (June 2024 - August 2024)
Triaged Tier-1 phishing and network intrusion alerts using Wireshark and SIEM queries.

CERTIFICATIONS
AWS Certified Security Specialty Prep
Splunk Core Certified User`,
  },
  {
    id: 'DEMO-013',
    name: 'Siddharth Joshi',
    fileName: 'Siddharth_Joshi_DEMO.pdf',
    rawText: `Siddharth Joshi
siddharth.joshi.demo@example.com | +91 98260 33412

EDUCATION
B.Tech in Computer Science, Vellore Institute of Technology (2021 - 2025) | CGPA: 8.3/10

TECHNICAL SKILLS
Frontend & Web: JavaScript, HTML5, CSS3, React, Tailwind CSS, Responsive Design, REST APIs, Node.js, Express.js
Databases & Tools: MongoDB, Firebase Firestore, Git, GitHub, VS Code, Vite / Webpack

PROJECTS
Event Ticketing SPA: Built a React and Tailwind CSS single-page app integrated with Express.js and MongoDB Atlas.
Personal Portfolio Builder: Implemented drag-free template switching with Firebase Firestore persistence.

EXPERIENCE
Frontend Intern, PixelForge Web Studio (May 2024 - June 2024)
Converted Figma designs into responsive HTML5, CSS3, and React components.

CERTIFICATIONS
Responsive Web Design Certification (freeCodeCamp)`,
  },
  {
    id: 'DEMO-014',
    name: 'Kavya Subramanian',
    fileName: 'Kavya_Subramanian_DEMO.pdf',
    rawText: `Kavya Subramanian
kavya.subramanian.demo@example.com | +91 98411 90823

EDUCATION
B.Tech in Artificial Intelligence & Data Science, SSN College of Engineering (2021 - 2025) | CGPA: 9.3/10

TECHNICAL SKILLS
AI and Machine Learning: Python, Scikit-learn, TensorFlow, Computer Vision, Natural Language Processing, Pandas, NumPy, Deep Learning, Data Visualization, TF-IDF
Engineering: FastAPI, SQL, PostgreSQL, Docker, Git, Jupyter Notebook

PROJECTS
Sign Language Gesture Detector: Built a real-time Computer Vision classifier using OpenCV and TensorFlow.
Customer Review Topic Miner: Extracted aspect sentiment and TF-IDF keywords from 50,000 product reviews.

EXPERIENCE
Applied AI Intern, Kestrel Robotics (May 2024 - August 2024)
Trained lightweight inference models and packaged them in FastAPI microservices.

CERTIFICATIONS
Deep Learning Specialization (DeepLearning.AI)`,
  },
  {
    id: 'DEMO-015',
    name: 'Harsh Vardhan',
    fileName: 'Harsh_Vardhan_DEMO.docx',
    rawText: `Harsh Vardhan
harsh.vardhan.demo@example.com | +91 99103 45120

EDUCATION
B.E. in Computer Science, Thapar Institute of Engineering (2021 - 2025) | CGPA: 8.1/10

TECHNICAL SKILLS
UI/UX & Product: Figma, Adobe XD, Wireframing, Prototyping, User Research, Design Systems, Web Accessibility
Web Implementation: HTML5, CSS3, JavaScript, React, Tailwind CSS, Git

PROJECTS
Transit Route Companion App: Designed user flows, low-fidelity wireframes, and interactive Figma prototypes validated with 12 commuters.
Component Library Implementation: Translated Figma design tokens into accessible React and Tailwind CSS components.

EXPERIENCE
UI Design Intern, UrbanMove Mobility (June 2024 - August 2024)
Updated mobile booking screens and audited contrast accessibility across dark-mode views.

CERTIFICATIONS
CalArts UI/UX Design Specialization`,
  },
  {
    id: 'DEMO-016',
    name: 'Ishita Chatterjee',
    fileName: 'Ishita_Chatterjee_DEMO.pdf',
    rawText: `Ishita Chatterjee
ishita.chatterjee.demo@example.com | +91 98301 77421

EDUCATION
B.Tech in Computer Science, Jadavpur University (2021 - 2025) | CGPA: 9.0/10

TECHNICAL SKILLS
Web & Cloud: TypeScript, JavaScript, React, Vue.js, Node.js, Express.js, HTML5, CSS3, REST APIs, PostgreSQL, AWS, Docker, CI/CD, Git

PROJECTS
Open-Source Issue Triage Board: Built a full-stack TypeScript dashboard with Vue.js, Express.js, and PostgreSQL deployed via GitHub Actions and Docker.
API Latency Monitor: Created scheduled endpoint health checks stored in PostgreSQL.

EXPERIENCE
Software Engineering Intern, Riverbend Cloud (May 2024 - July 2024)
Developed REST API integrations and automated CI/CD checks.

CERTIFICATIONS
AWS Cloud Technical Essentials`,
  },
  {
    id: 'DEMO-017',
    name: 'Nikhil Bansal',
    fileName: 'Nikhil_Bansal_DEMO.pdf',
    rawText: `Nikhil Bansal
nikhil.bansal.demo@example.com | +91 98180 65214

EDUCATION
B.Tech in Computer Science, IIIT Delhi (2021 - 2025) | CGPA: 8.6/10

TECHNICAL SKILLS
Security & Systems: Network Security, Cryptography, OWASP Top 10, Penetration Testing, Burp Suite, Kali Linux, Nmap, Wireshark, Linux, Python, C++, Git

PROJECTS
Zero-Trust API Gateway Prototype: Implemented JWT signature verification, rate limiting, and Cryptography TLS checks in Python.
CTF Writeups & Exploit Lab: Documented 25 web and network CTF challenges covering SQL injection and packet forensics.

EXPERIENCE
Application Security Intern, VaultEdge Labs (June 2024 - August 2024)
Reviewed authentication flows and ran Burp Suite passive and active scans on staging APIs.

CERTIFICATIONS
eJPT Junior Penetration Tester`,
  },
  {
    id: 'DEMO-018',
    name: 'Tanvi Kulkarni',
    fileName: 'Tanvi_Kulkarni_DEMO.docx',
    rawText: `Tanvi Kulkarni
tanvi.kulkarni.demo@example.com | +91 98230 91245

EDUCATION
B.Des in Digital Product Design, Symbiosis Institute of Design (2021 - 2025) | CGPA: 8.9/10

TECHNICAL SKILLS
UI/UX Tools: Figma, Wireframing, Prototyping, User Research, Usability Testing, Information Architecture, Design Systems, Sketch / Framer
Foundations: Web Accessibility, Responsive Design, Adobe XD

PROJECTS
Telehealth Triage Experience: Led usability testing across 10 participants, restructured information architecture, and delivered a Figma prototype.
SaaS Analytics Design Kit: Built dark-mode table, chart, and navigation patterns with strict WCAG contrast tokens.

EXPERIENCE
UX Design Intern, PulseCare HealthTech (May 2024 - July 2024)
Created wireframes and clickable user-testing prototypes for clinician dashboards.

CERTIFICATIONS
Accessibility Fundamentals for UX Designers`,
  },
];

export const DEMO_CANDIDATES: CandidateRecord[] = SYNTHETIC_SEEDS.map((seed) =>
  buildCandidateFromRawText({
    id: seed.id,
    rawText: seed.rawText,
    fileName: seed.fileName,
    fileType: 'synthetic',
    sourceType: 'synthetic-demo',
    overrideName: seed.name,
  })
);
