/**
 * Industry-Standard ATS Scoring Engine (BM25 / Weighted Multi-Factor Model)
 * ------------------------------------------------------------------------
 * Modeled after real-world ATS parsing and ranking heuristics used across
 * Greenhouse, Lever, Workday, Taleo, Jobscan, and OpenResume:
 *   1. Contact & Parser Hygiene (15 pts)
 *   2. Section Completeness & Career-Track Weighting (15 pts)
 *   3. Impact, Quantified Metrics & Action Verbs (20 pts)
 *   4. Content Length, Readability & Formatting (10 pts)
 *   5. Skills Breadth & Structured Metadata (10 pts)
 *   6. JD Alignment — BM25-style TF + Bigram + Title Matching (30 pts when JD provided)
 *
 * When no Job Description is attached, categories 1–5 are normalized cleanly
 * to a 0–100 Overall ATS Readiness score so users always get a real-time score.
 *
 * All weights and rule tables are exported at the top so you can easily tune
 * or replace scoring rules later.
 */

export const SCORING_WEIGHTS = {
  contact: 15,
  structure: 15,
  impact: 20,
  readability: 10,
  skills: 10,
  jdMatch: 30,
};

export const CAREER_TRACKS = [
  {
    id: 'new_joiner',
    label: 'New Joiner / Fresher',
    shortLabel: 'New Joiner',
    description: '0–2 years · Highlights projects, skills, and education first',
  },
  {
    id: 'career_switcher',
    label: 'Career Switcher',
    shortLabel: 'Career Switcher',
    description: 'Transitioning roles · Focuses on transferable skills & bridge summary',
  },
  {
    id: 'experienced',
    label: 'Experienced Professional',
    shortLabel: 'Experienced',
    description: '2+ years · Prioritizes quantified impact & role alignment',
  },
];

export const SAMPLE_JDS = [
  {
    id: 'swe_fresher',
    label: 'Software Engineer (Fresher)',
    role: 'Junior Software Engineer',
    company: 'Example Tech',
    track: 'new_joiner',
    jd: `We are looking for a Junior Software Engineer to join our backend and full-stack platform team.
Responsibilities:
- Design, build, and maintain REST APIs using Java, Spring Boot, or Node.js.
- Develop responsive user interfaces with React, JavaScript, HTML, and CSS.
- Work with MongoDB or SQL databases, write unit tests, and participate in code reviews.
- Collaborate in an Agile team using Git, Docker, and CI/CD pipelines.
Requirements:
- Bachelor's degree in Computer Science or related field.
- Strong foundation in Data Structures, Algorithms, and Object-Oriented Programming.
- Internship or hands-on project experience with full-stack web development.`,
  },
  {
    id: 'data_switcher',
    label: 'Data Analyst (Career Switcher)',
    role: 'Data Analyst',
    company: 'Example Analytics',
    track: 'career_switcher',
    jd: `Seeking an analytical Data Analyst to turn business data into actionable insights.
Responsibilities:
- Write SQL queries to extract, clean, and analyze datasets from relational databases.
- Build interactive dashboards and reports using Power BI, Tableau, or Excel.
- Use Python (Pandas, NumPy) for exploratory data analysis and automation.
- Communicate findings clearly to stakeholders and track KPIs and business metrics.
Requirements:
- Strong problem-solving, statistical analysis, and data visualization skills.
- Ability to translate business requirements into analytical solutions.
- Portfolio of projects demonstrating end-to-end data analysis.`,
  },
  {
    id: 'fullstack_dev',
    label: 'Full-Stack Developer',
    role: 'Full-Stack Developer',
    company: 'Example SaaS',
    track: 'experienced',
    jd: `Hiring a Full-Stack Developer to own features end-to-end across our SaaS platform.
Responsibilities:
- Architect scalable microservices with Java, Spring Boot, and REST APIs.
- Build modern React and TypeScript frontends with Tailwind CSS.
- Optimize MongoDB/PostgreSQL queries and deploy containerized apps with Docker and AWS.
- Implement authentication (JWT, OAuth), automated testing, monitoring, and CI/CD.
Requirements:
- Proven experience improving performance, reliability, and user engagement.
- Strong communication, system design, and Agile delivery skills.`,
  },
];

// Curated strong action verbs commonly rewarded by ATS / recruiter rubrics
const STRONG_ACTION_VERBS = new Set([
  'achieved', 'accelerated', 'architected', 'automated', 'built', 'created',
  'decreased', 'delivered', 'designed', 'developed', 'drove', 'engineered',
  'enhanced', 'established', 'executed', 'expanded', 'generated', 'implemented',
  'improved', 'increased', 'integrated', 'launched', 'led', 'maintained',
  'migrated', 'optimized', 'orchestrated', 'owned', 'pioneered', 'reduced',
  'refactored', 'resolved', 'revamped', 'scaled', 'shipped', 'simplified',
  'spearheaded', 'standardized', 'streamlined', 'strengthened', 'transformed',
]);

// Passive / cliché phrases flagged by Jobscan, Resume Worded, and recruiters
const WEAK_PHRASES = [
  'responsible for',
  'duties included',
  'helped with',
  'worked on',
  'assisted with',
  'hardworking',
  'hard-working',
  'team player',
  'go-getter',
  'self-starter',
  'detail-oriented',
  'synergy',
  'passionate about',
  'references available',
];

// Known technical / industry multi-word phrases & acronyms (extracted with higher ATS priority)
const KNOWN_BIGRAMS = [
  'spring boot', 'rest api', 'rest apis', 'restful api', 'machine learning',
  'deep learning', 'data analysis', 'data visualization', 'data structures',
  'system design', 'power bi', 'tailwind css', 'node.js', 'next.js',
  'ci/cd', 'unit testing', 'automated testing', 'code reviews', 'cloud computing',
  'object-oriented programming', 'problem solving', 'project management',
  'stakeholder management', 'business metrics', 'exploratory data analysis',
  'relational databases', 'full-stack', 'front-end', 'back-end', 'microservices',
  'version control', 'agile delivery', 'statistical analysis',
];

// Common stopwords ignored during BM25 keyword extraction
const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'has', 'have',
  'in', 'into', 'is', 'it', 'its', 'of', 'on', 'or', 'our', 'that', 'the', 'their',
  'them', 'they', 'this', 'to', 'us', 'we', 'will', 'with', 'you', 'your', 'youll',
  'about', 'across', 'all', 'also', 'ability', 'based', 'can', 'candidate', 'clear',
  'clearly', 'collaborate', 'company', 'create', 'current', 'day', 'degree', 'doing',
  'each', 'end', 'etc', 'experience', 'field', 'following', 'good', 'great', 'hands',
  'help', 'high', 'hiring', 'including', 'job', 'join', 'knowledge', 'like', 'looking',
  'make', 'may', 'more', 'must', 'new', 'not', 'other', 'plus', 'preferred', 'proven',
  'qualifications', 'related', 'required', 'requirements', 'responsibilities', 'role',
  'seeking', 'skills', 'strong', 'such', 'support', 'team', 'through', 'time', 'turn',
  'understanding', 'use', 'using', 'very', 'well', 'what', 'who', 'work', 'working',
  'would', 'years', 'year', 'bachelor', 'masters', 'computer', 'science', 'equal',
  'opportunity', 'employer', 'benefits', 'salary', 'full', 'part', 'remote', 'hybrid',
  'onsite', 'office', 'position', 'build', 'maintain', 'write', 'own', 'features',
  'apps', 'modern', 'scalable', 'proven', 'effective', 'efficient', 'tools',
]);

// Technical/domain terms get higher weight when scoring JD keywords
const HIGH_SIGNAL_TERMS = new Set([
  'java', 'python', 'javascript', 'typescript', 'react', 'angular', 'vue', 'node',
  'spring', 'springboot', 'django', 'flask', 'express', 'sql', 'mysql', 'postgresql',
  'postgres', 'mongodb', 'redis', 'oracle', 'docker', 'kubernetes', 'aws', 'azure',
  'gcp', 'git', 'github', 'gitlab', 'jenkins', 'ci', 'cd', 'cicd', 'rest', 'api',
  'apis', 'graphql', 'microservices', 'jwt', 'oauth', 'html', 'css', 'tailwind',
  'sass', 'redux', 'nextjs', 'pandas', 'numpy', 'tableau', 'excel', 'analytics',
  'kpi', 'kpis', 'agile', 'scrum', 'jira', 'testing', 'junit', 'jest', 'cypress',
  'selenium', 'kafka', 'rabbitmq', 'elasticsearch', 'linux', 'terraform', 'figma',
  'algorithms', 'oop', 'etl', 'spark', 'hadoop', 'nlp', 'llm', 'ai', 'ml', 'saas',
  'b2b', 'seo', 'crm', 'salesforce', 'sap', 'excel', 'powerbi', 'monitoring',
  'security', 'authentication', 'performance', 'reliability', 'deployment',
]);

// Concise learning tips to help candidates close genuine skill gaps honestly
const SKILL_LEARNING_TIPS = {
  'spring boot': 'Build a small CRUD REST API with Spring Boot + validation and push it to GitHub.',
  'rest apis': 'Design a documented API (GET/POST/PUT/DELETE + Swagger/OpenAPI) for one of your projects.',
  'rest api': 'Design a documented API (GET/POST/PUT/DELETE + Swagger/OpenAPI) for one of your projects.',
  'docker': 'Add a Dockerfile and docker-compose.yml to run your app + database locally in one command.',
  'kubernetes': 'Practice deploying a Dockerized app to a local cluster (kind/minikube) with a Deployment + Service.',
  'ci/cd': 'Add a GitHub Actions workflow that runs build and tests on every push.',
  'git': 'Use feature branches, pull requests, and clear commit messages on your GitHub projects.',
  'sql': 'Practice joins, CTEs, and window functions on real sample datasets (e.g., PostgreSQL/SQLite).',
  'mongodb': 'Model a document schema with indexes and aggregations in a side project.',
  'postgresql': 'Practice relational schema design, indexing, and EXPLAIN query tuning.',
  'react': 'Build a small dashboard with reusable components, hooks, and API integration.',
  'typescript': 'Convert one JavaScript module or React component set to strict TypeScript types.',
  'node.js': 'Create a lightweight Express API with auth middleware and error handling.',
  'python': 'Automate a data-cleaning task or build a mini script using Pandas and requests.',
  'pandas': 'Complete one end-to-end exploratory data analysis notebook cleaning a public CSV dataset.',
  'numpy': 'Practice vectorized array math and summary stats inside a small data-analysis project.',
  'power bi': 'Import a public dataset and publish a 1-page interactive KPI dashboard.',
  'tableau': 'Build a public Tableau dashboard answering 3 clear business questions.',
  'excel': 'Learn pivot tables, XLOOKUP, and conditional formatting on a sample sales dataset.',
  'unit testing': 'Add JUnit/Jest tests covering happy paths and edge cases for your main service logic.',
  'automated testing': 'Write integration or end-to-end tests and run them automatically in CI.',
  'data structures': 'Solve 20–30 core array, hashmap, tree, and graph problems and explain time complexity.',
  'algorithms': 'Review sorting, searching, BFS/DFS, and dynamic programming patterns with short notes.',
  'object-oriented programming': 'Refactor a small project applying SOLID principles, encapsulation, and interfaces.',
  'system design': 'Practice diagramming a scalable URL shortener or chat app covering caching, DB, and queues.',
  'microservices': 'Split a sample app into 2 focused services communicating over REST with health checks.',
  'aws': 'Deploy a small app using a free-tier EC2/S3/RDS setup and document the architecture.',
  'agile': 'Track a personal or team project on a Kanban/Scrum board with weekly sprint goals.',
  'code reviews': 'Review a peer PR or self-review your own PRs with a short quality checklist.',
  'html': 'Build a semantic, accessible landing page using header, main, nav, and form elements.',
  'css': 'Practice responsive layouts using Flexbox, Grid, and mobile-first breakpoints.',
  'tailwind css': 'Style a responsive multi-section page using reusable utility patterns.',
  'data analysis': 'Walk through a real dataset from question → cleaning → insight → recommendation.',
  'data visualization': 'Turn raw KPIs into clear charts choosing bar/line/scatter intentionally.',
  'stakeholder management': 'Practice summarizing technical findings into a 3-bullet business takeaway.',
  'project management': 'Document scope, milestones, risks, and outcomes for a project you led.',
};

// High-value industry skill sets used when no JD is attached or to enrich role guidance
const RECOMMENDED_SKILLS_BY_TRACK = {
  new_joiner: ['Git', 'SQL', 'REST APIs', 'Data Structures', 'Unit Testing', 'Docker', 'CI/CD', 'Agile'],
  career_switcher: ['SQL', 'Excel', 'Python', 'Data Analysis', 'Power BI', 'Git', 'Agile', 'Stakeholder Management'],
  experienced: ['System Design', 'Docker', 'CI/CD', 'AWS', 'Microservices', 'Automated Testing', 'Monitoring', 'Security'],
};

const ROLE_SKILL_PACKS = [
  { match: /(data|analyst|bi|analytics)/i, skills: ['SQL', 'Python', 'Excel', 'Power BI', 'Tableau', 'Pandas', 'Data Visualization', 'Data Analysis'] },
  { match: /(front|ui|react|web)/i, skills: ['React', 'JavaScript', 'TypeScript', 'HTML', 'CSS', 'Tailwind CSS', 'Git', 'Unit Testing'] },
  { match: /(back|java|spring|api|server)/i, skills: ['Java', 'Spring Boot', 'REST APIs', 'SQL', 'MongoDB', 'Docker', 'Unit Testing', 'Microservices'] },
  { match: /(full.?stack|software|sde|developer|engineer)/i, skills: ['Java', 'Spring Boot', 'React', 'JavaScript', 'SQL', 'REST APIs', 'Git', 'Docker', 'CI/CD'] },
  { match: /(devops|cloud|sre|infra)/i, skills: ['Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Linux', 'Terraform', 'Monitoring', 'Git'] },
  { match: /(qa|test|sdet)/i, skills: ['Selenium', 'Cypress', 'Automated Testing', 'Unit Testing', 'SQL', 'Git', 'Agile', 'Jira'] },
];

function formatSkillLabel(term = '') {
  const clean = String(term || '').trim();
  const SPECIAL_LABELS = {
    'sql': 'SQL',
    'aws': 'AWS',
    'gcp': 'GCP',
    'api': 'API',
    'apis': 'APIs',
    'rest api': 'REST API',
    'rest apis': 'REST APIs',
    'ci/cd': 'CI/CD',
    'cicd': 'CI/CD',
    'html': 'HTML',
    'css': 'CSS',
    'jwt': 'JWT',
    'oauth': 'OAuth',
    'oop': 'OOP',
    'kpi': 'KPI',
    'kpis': 'KPIs',
    'node.js': 'Node.js',
    'next.js': 'Next.js',
    'mongodb': 'MongoDB',
    'postgresql': 'PostgreSQL',
    'javascript': 'JavaScript',
    'typescript': 'TypeScript',
    'power bi': 'Power BI',
    'tailwind css': 'Tailwind CSS',
    'spring boot': 'Spring Boot',
    'object-oriented programming': 'Object-Oriented Programming',
  };
  const lower = clean.toLowerCase();
  if (SPECIAL_LABELS[lower]) return SPECIAL_LABELS[lower];
  return clean
    .split(' ')
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : part))
    .join(' ');
}

function getLearningTip(term = '') {
  const key = String(term || '').trim().toLowerCase();
  if (SKILL_LEARNING_TIPS[key]) return SKILL_LEARNING_TIPS[key];
  return `Complete one focused tutorial or mini-project using ${formatSkillLabel(term)} and add the repo or outcome to your Projects section.`;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const METRIC_REGEX = /\b\d+(?:\.\d+)?%|\$[\d,]+|₹[\d,]+|\b\d+\+?\s*(?:users|clients|customers|requests|ms|seconds|hours|days|months|years|projects|apis|endpoints|services|team|engineers|k|m|x)\b|\b\d+x\b/gi;

function normalizeText(text = '') {
  return String(text || '')
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u2013\u2014]/g, ' ')
    .replace(/[^a-z0-9+.#/\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsTerm(haystack, term) {
  if (!term) return false;
  const escaped = escapeRegExp(term.toLowerCase());
  const pattern = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i');
  return pattern.test(haystack);
}

function countWords(text = '') {
  const cleaned = String(text || '').trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

/**
 * Linearizes a structured Resume into the plain-text reading order an ATS
 * parser (Workday, Taleo, Greenhouse) sees when extracting text.
 */
export function buildPlainTextPreview(resume) {
  if (!resume) return '';
  const lines = [];
  const profile = resume.profileInfo || {};
  const contact = resume.contactInfo || {};

  if (profile.fullName) lines.push(profile.fullName.toUpperCase());
  if (profile.designation) lines.push(profile.designation);

  const contactBits = [
    contact.email,
    contact.phone,
    contact.address,
    contact.linkedin,
    contact.github,
    contact.portfolioWebsite,
  ].filter(Boolean);
  if (contactBits.length) lines.push(contactBits.join(' | '));

  if (profile.summary) {
    lines.push('', 'SUMMARY', profile.summary);
  }

  const skills = (resume.skills || []).map((s) => s?.name).filter(Boolean);
  if (skills.length) {
    lines.push('', 'SKILLS', skills.join(', '));
  }

  const experience = (resume.workExperience || []).filter((e) => e?.role || e?.company || e?.description);
  if (experience.length) {
    lines.push('', 'EXPERIENCE');
    for (const exp of experience) {
      const dates = [exp.startDate, exp.endDate].filter(Boolean).join(' - ');
      lines.push([exp.role, exp.company, exp.location, dates].filter(Boolean).join(' | '));
      if (exp.description) lines.push(exp.description);
    }
  }

  const projects = (resume.projects || []).filter((p) => p?.name || p?.description);
  if (projects.length) {
    lines.push('', 'PROJECTS');
    for (const proj of projects) {
      lines.push([proj.name, proj.gitHubUrl].filter(Boolean).join(' | '));
      if (proj.description) lines.push(proj.description);
    }
  }

  const education = (resume.education || []).filter((e) => e?.degree || e?.institution);
  if (education.length) {
    lines.push('', 'EDUCATION');
    for (const edu of education) {
      const dates = [edu.startDate, edu.endDate].filter(Boolean).join(' - ');
      lines.push([edu.degree, edu.institution, edu.location, dates].filter(Boolean).join(' | '));
    }
  }

  const certs = (resume.certifications || []).filter((c) => c?.name);
  if (certs.length) {
    lines.push('', 'CERTIFICATIONS');
    for (const cert of certs) {
      lines.push([cert.name, cert.issuer, cert.issueDate].filter(Boolean).join(' | '));
    }
  }

  const languages = (resume.languages || []).filter((l) => l?.name);
  if (languages.length) {
    lines.push('', 'LANGUAGES', languages.map((l) => (l.proficiency ? `${l.name} (${l.proficiency})` : l.name)).join(', '));
  }

  return lines.join('\n').trim();
}

/**
 * Extracts ranked ATS keywords (bigrams + weighted unigrams) from a JD.
 * Uses BM25-style sublinear term frequency saturation: tf / (tf + k1).
 */
export function extractJDKeywords(jobDescription = '', maxKeywords = 24) {
  const normalized = normalizeText(jobDescription);
  if (!normalized) return [];

  const keywordWeights = new Map();
  const k1 = 1.2;

  // 1. High-priority multi-word phrases
  for (const phrase of KNOWN_BIGRAMS) {
    const regex = new RegExp(`(?:^|[^a-z0-9])${escapeRegExp(phrase)}(?:$|[^a-z0-9])`, 'gi');
    const matches = normalized.match(regex);
    if (matches && matches.length > 0) {
      const tf = matches.length;
      const bm25Tf = (tf * (k1 + 1)) / (tf + k1);
      keywordWeights.set(phrase, {
        term: phrase,
        frequency: tf,
        weight: bm25Tf * 2.2,
        isPhrase: true,
      });
    }
  }

  // 2. Unigrams (keeping technical tokens like c++, c#, .net, node.js, ci/cd)
  const rawTokens = normalized.split(/\s+/).filter(Boolean);
  const counts = new Map();
  for (const rawToken of rawTokens) {
    const token = rawToken.replace(/^[./-]+|[.,;:/-]+$/g, '');
    if (!token || token.length < 2) continue;
    if (/^\d+$/.test(token)) continue;
    if (STOPWORDS.has(token)) continue;
    counts.set(token, (counts.get(token) || 0) + 1);
  }

  for (const [token, tf] of counts.entries()) {
    const isHighSignal = HIGH_SIGNAL_TERMS.has(token);
    if (!isHighSignal && tf < 2 && token.length < 5) continue;
    // Skip unigram if already fully represented by a matched phrase with same weight
    const coveredByPhrase = [...keywordWeights.keys()].some(
      (phrase) => phrase.includes(token) && phrase.split(' ').length > 1
    );
    if (coveredByPhrase && !isHighSignal) continue;

    const bm25Tf = (tf * (k1 + 1)) / (tf + k1);
    const weight = bm25Tf * (isHighSignal ? 1.8 : 0.9);
    if (!keywordWeights.has(token)) {
      keywordWeights.set(token, {
        term: token,
        frequency: tf,
        weight,
        isPhrase: false,
      });
    }
  }

  return [...keywordWeights.values()]
    .sort((a, b) => b.weight - a.weight || b.frequency - a.frequency)
    .slice(0, maxKeywords);
}

function getGrade(score) {
  if (score >= 85) return { label: 'Excellent', color: 'emerald' };
  if (score >= 70) return { label: 'Strong', color: 'green' };
  if (score >= 50) return { label: 'Needs Work', color: 'amber' };
  return { label: 'At Risk', color: 'red' };
}

/**
 * Evaluates a resume against industry-standard ATS criteria + optional JD.
 */
export function evaluateResumeATS(resume) {
  if (!resume) {
    return {
      overallScore: 0,
      jdMatchScore: null,
      combinedScore: 0,
      grade: getGrade(0),
      hasJD: false,
      categories: [],
      insights: [],
      keywordAnalysis: { matched: [], missing: [], jdKeywords: [], matchRate: 0 },
      plainTextPreview: '',
    };
  }

  const careerTrack = resume.careerTrack || 'new_joiner';
  const profile = resume.profileInfo || {};
  const contact = resume.contactInfo || {};
  const experience = (resume.workExperience || []).filter((e) => e?.role || e?.company || e?.description);
  const projects = (resume.projects || []).filter((p) => p?.name || p?.description);
  const education = (resume.education || []).filter((e) => e?.degree || e?.institution);
  const skills = (resume.skills || []).filter((s) => s?.name?.trim());
  const certifications = (resume.certifications || []).filter((c) => c?.name?.trim());
  const jdText = String(resume.jobDescription || '').trim();
  const hasJD = jdText.length >= 25;

  const plainTextPreview = buildPlainTextPreview(resume);
  const resumeTextLower = normalizeText(plainTextPreview);
  const insights = [];

  const pushInsight = (insight) => {
    insights.push({
      id: insight.id,
      severity: insight.severity, // 'critical' | 'warning' | 'tip' | 'good'
      category: insight.category,
      title: insight.title,
      why: insight.why,
      impact: insight.impact,
      suggestion: insight.suggestion,
      estimatedPoints: insight.estimatedPoints || 0,
      section: insight.section,
      actionType: insight.actionType || null,
      actionValue: insight.actionValue || null,
    });
  };

  // =========================================================================
  // 1. Contact & Parser Hygiene (max 15)
  // =========================================================================
  let contactScore = 0;
  if (profile.fullName?.trim()) contactScore += 3;
  else {
    pushInsight({
      id: 'missing-name',
      severity: 'critical',
      category: 'Contact & Parsing',
      title: 'Add your full name',
      why: 'ATS parsers use the top header line to create your candidate profile.',
      impact: 'Prevents parser failure and unlocks +3 pts.',
      suggestion: 'Enter your full name in the Profile tab.',
      estimatedPoints: 3,
      section: 'profile',
    });
  }

  if (contact.email?.trim() && EMAIL_REGEX.test(contact.email.trim())) contactScore += 4;
  else {
    pushInsight({
      id: 'missing-email',
      severity: 'critical',
      category: 'Contact & Parsing',
      title: 'Add a valid email address',
      why: 'Most ATS systems deduplicate and contact candidates strictly by email.',
      impact: 'Required for interview outreach (+4 pts).',
      suggestion: 'Add a professional email in the Contact tab.',
      estimatedPoints: 4,
      section: 'contact',
    });
  }

  if (contact.phone?.trim() && contact.phone.replace(/\D/g, '').length >= 10) contactScore += 3;
  else {
    pushInsight({
      id: 'missing-phone',
      severity: 'warning',
      category: 'Contact & Parsing',
      title: 'Add a reachable phone number',
      why: 'Recruiters frequently filter for candidates with complete contact details.',
      impact: 'Completes contact parsing (+3 pts).',
      suggestion: 'Include your country code and 10-digit number in Contact.',
      estimatedPoints: 3,
      section: 'contact',
    });
  }

  if (contact.linkedin?.trim()) contactScore += 3;
  else {
    pushInsight({
      id: 'missing-linkedin',
      severity: 'tip',
      category: 'Contact & Parsing',
      title: 'Add your LinkedIn profile URL',
      why: 'ATS platforms and hiring managers cross-check LinkedIn profiles immediately after parsing.',
      impact: 'Builds recruiter trust and boosts completeness (+3 pts).',
      suggestion: 'Paste your clean linkedin.com/in/... URL in Contact.',
      estimatedPoints: 3,
      section: 'contact',
    });
  }

  if (contact.github?.trim() || contact.portfolioWebsite?.trim() || contact.address?.trim()) contactScore += 2;
  else {
    pushInsight({
      id: 'missing-location-portfolio',
      severity: 'tip',
      category: 'Contact & Parsing',
      title: careerTrack === 'new_joiner' ? 'Add GitHub, portfolio, or city' : 'Add location or portfolio link',
      why: 'Location filters and portfolio links help both ATS matching and recruiter verification.',
      impact: 'Improves discoverability (+2 pts).',
      suggestion: careerTrack === 'new_joiner'
        ? 'Add your GitHub or portfolio link to prove hands-on skills.'
        : 'Add your city/country or portfolio URL in Contact.',
      estimatedPoints: 2,
      section: 'contact',
    });
  }

  // Bonus hygiene check: photo warning (doesn't reduce below 0)
  if (profile.profilePreviewUrl) {
    pushInsight({
      id: 'photo-warning',
      severity: 'warning',
      category: 'Contact & Parsing',
      title: 'Consider removing the profile photo for ATS-strict applications',
      why: 'Many US/global ATS parsers (Workday, Taleo, Greenhouse) ignore images or penalize photos due to parsing and anti-bias guidelines.',
      impact: 'Keeps your layout clean for strict enterprise parsers.',
      suggestion: 'Use a photo only when applying to regions or employers that explicitly request one.',
      estimatedPoints: 0,
      section: 'profile',
    });
  }

  // =========================================================================
  // 2. Section Completeness & Career-Track Structure (max 15)
  // =========================================================================
  let structureScore = 0;

  if (profile.designation?.trim()) structureScore += 2;
  else {
    pushInsight({
      id: 'missing-designation',
      severity: 'warning',
      category: 'Structure',
      title: 'Add a target headline / designation',
      why: 'ATS systems weight your headline strongly when indexing what role you fit.',
      impact: 'Aligns your profile title with recruiter searches (+2 pts).',
      suggestion: resume.targetRole
        ? `Match your designation close to "${resume.targetRole}".`
        : 'Add a clear role title like "Software Engineer" or "Data Analyst".',
      estimatedPoints: 2,
      section: 'profile',
    });
  }

  if (profile.summary?.trim()) structureScore += 4;
  else {
    pushInsight({
      id: 'missing-summary',
      severity: 'critical',
      category: 'Structure',
      title: careerTrack === 'career_switcher'
        ? 'Write a Career-Pivot Summary'
        : 'Add a Professional Summary',
      why: careerTrack === 'career_switcher'
        ? 'Without a bridge summary, recruiters and ATS parsers may dismiss your past domain as irrelevant.'
        : 'Summaries anchor your top keywords in the highest-weighted top third of the resume.',
      impact: 'Immediately clarifies fit and adds +4 pts.',
      suggestion: careerTrack === 'career_switcher'
        ? 'Write 2–3 sentences connecting your transferable strengths to your target role.'
        : 'Summarize your target role, top 3 skills, and strongest achievement in 30–60 words.',
      estimatedPoints: 4,
      section: 'profile',
    });
  }

  if (education.length > 0) structureScore += 3;
  else {
    pushInsight({
      id: 'missing-education',
      severity: 'warning',
      category: 'Structure',
      title: 'Add your Education details',
      why: 'Many ATS screeners check for degree requirements and graduation dates automatically.',
      impact: 'Prevents automatic rejection on degree-gated roles (+3 pts).',
      suggestion: 'Add your highest degree, institution, and graduation date.',
      estimatedPoints: 3,
      section: 'education',
    });
  }

  // Career-track-aware weighting for Experience vs Projects
  if (careerTrack === 'new_joiner') {
    if (projects.length >= 2) structureScore += 4;
    else if (projects.length === 1) structureScore += 2;
    if (experience.length >= 1) structureScore += 2;
    else if (certifications.length >= 1) structureScore += 1;

    if (projects.length < 2) {
      pushInsight({
        id: 'fresher-projects',
        severity: 'warning',
        category: 'Structure',
        title: 'Add at least 2 strong hands-on projects',
        why: 'For New Joiners, ATS keyword density and recruiter proof come primarily from projects when work history is short.',
        impact: 'Offsets limited work experience (+2 to +4 pts).',
        suggestion: 'Document academic, hackathon, or personal projects with stack and outcomes.',
        estimatedPoints: projects.length === 1 ? 2 : 4,
        section: 'projects',
      });
    }
  } else {
    if (experience.length >= 2) structureScore += 4;
    else if (experience.length === 1) structureScore += 2;
    if (projects.length >= 1 || certifications.length >= 1) structureScore += 2;

    if (experience.length === 0) {
      pushInsight({
        id: 'missing-experience',
        severity: 'critical',
        category: 'Structure',
        title: 'Add your Work Experience',
        why: 'ATS systems heavily rank role titles, dates, and accomplishments from the Experience section.',
        impact: 'Core ranking section for shortlisting (+4 pts).',
        suggestion: careerTrack === 'career_switcher'
          ? 'Include your prior roles and reframe achievements using target-role terminology.'
          : 'Add your recent roles with start/end dates and measurable bullet points.',
        estimatedPoints: 4,
        section: 'experience',
      });
    }
  }

  // =========================================================================
  // 3. Impact, Quantified Metrics & Action Verbs (max 20)
  // =========================================================================
  const allDescriptions = [
    ...experience.map((e) => e.description || ''),
    ...projects.map((p) => p.description || ''),
  ].filter((d) => d.trim().length > 0);
  const combinedWorkText = allDescriptions.join(' ');
  const metricMatches = combinedWorkText.match(METRIC_REGEX) || [];

  const wordsInWork = normalizeText(combinedWorkText).split(/\s+/).filter(Boolean);
  const usedActionVerbs = new Set(wordsInWork.filter((w) => STRONG_ACTION_VERBS.has(w)));
  const foundWeakPhrases = WEAK_PHRASES.filter((phrase) => resumeTextLower.includes(phrase));

  let impactScore = 0;
  // Quantified metrics (up to 10 pts)
  if (metricMatches.length >= 4) impactScore += 10;
  else if (metricMatches.length >= 2) impactScore += 7;
  else if (metricMatches.length === 1) impactScore += 4;
  else {
    pushInsight({
      id: 'no-metrics',
      severity: 'critical',
      category: 'Impact & Metrics',
      title: 'Quantify your achievements with numbers',
      why: 'Resumes without measurable outcomes look task-based rather than result-driven—recruiters spend ~6 seconds scanning for numbers.',
      impact: 'One of the highest-leverage improvements (+7 to +10 pts).',
      suggestion: 'Add concrete metrics like "% faster", "users served", "bugs reduced", or "projects delivered" to Experience/Projects.',
      estimatedPoints: 10,
      section: experience.length ? 'experience' : 'projects',
    });
  }
  if (metricMatches.length >= 1 && metricMatches.length < 4) {
    pushInsight({
      id: 'more-metrics',
      severity: 'tip',
      category: 'Impact & Metrics',
      title: `Add more quantified metrics (${metricMatches.length}/4 recommended)`,
      why: 'Top-performing resumes average 4+ specific numbers across roles and projects.',
      impact: 'Boosts credibility and impact score (+3 to +6 pts).',
      suggestion: 'Quantify scale, time saved, latency improved, test coverage, or team size.',
      estimatedPoints: 10 - Math.min(metricMatches.length === 2 ? 7 : 4, 10),
      section: experience.length ? 'experience' : 'projects',
    });
  }

  // Action verbs (up to 6 pts)
  if (usedActionVerbs.size >= 5) impactScore += 6;
  else if (usedActionVerbs.size >= 3) impactScore += 4;
  else if (usedActionVerbs.size >= 1) impactScore += 2;
  else {
    pushInsight({
      id: 'missing-action-verbs',
      severity: 'warning',
      category: 'Impact & Metrics',
      title: 'Start descriptions with strong action verbs',
      why: 'Action verbs ("Built", "Optimized", "Reduced", "Designed") signal ownership to both ATS NLP models and hiring managers.',
      impact: 'Strengthens impact signal (+4 to +6 pts).',
      suggestion: 'Replace passive openings with verbs like Engineered, Delivered, Automated, or Scaled.',
      estimatedPoints: 6,
      section: experience.length ? 'experience' : 'projects',
    });
  }

  // Avoiding weak/cliché phrases (up to 4 pts)
  if (foundWeakPhrases.length === 0 && combinedWorkText.trim().length > 0) {
    impactScore += 4;
  } else if (foundWeakPhrases.length > 0) {
    impactScore += Math.max(0, 4 - foundWeakPhrases.length * 2);
    pushInsight({
      id: 'weak-phrases',
      severity: 'warning',
      category: 'Impact & Metrics',
      title: `Remove weak filler phrases (${foundWeakPhrases.slice(0, 2).join(', ')})`,
      why: 'Generic phrases like "responsible for" or "hardworking team player" waste prime keyword space and are discounted by recruiters.',
      impact: 'Sharpens tone and recovers up to +4 pts.',
      suggestion: `Replace "${foundWeakPhrases[0]}" with a specific action verb and outcome.`,
      estimatedPoints: Math.min(4, foundWeakPhrases.length * 2),
      section: experience.length ? 'experience' : 'profile',
    });
  }

  // =========================================================================
  // 4. Content Length, Readability & Dates (max 10)
  // =========================================================================
  let readabilityScore = 0;
  const summaryWords = countWords(profile.summary);
  if (summaryWords >= 25 && summaryWords <= 80) readabilityScore += 4;
  else if (summaryWords > 0 && summaryWords < 25) {
    readabilityScore += 2;
    pushInsight({
      id: 'short-summary',
      severity: 'tip',
      category: 'Readability',
      title: `Expand your summary slightly (${summaryWords} words)`,
      why: 'A summary under 25 words usually misses key role titles and core skills.',
      impact: 'Gives ATS parsers richer top-of-page context (+2 pts).',
      suggestion: 'Aim for 30–65 words highlighting role, top skills, and one standout result.',
      estimatedPoints: 2,
      section: 'profile',
    });
  } else if (summaryWords > 80) {
    readabilityScore += 2;
    pushInsight({
      id: 'long-summary',
      severity: 'tip',
      category: 'Readability',
      title: `Tighten your summary (${summaryWords} words)`,
      why: 'Walls of text reduce readability and dilute high-value keyword density.',
      impact: 'Improves recruiter scan speed (+2 pts).',
      suggestion: 'Trim your summary to 30–65 crisp, high-signal words.',
      estimatedPoints: 2,
      section: 'profile',
    });
  }

  // Check date consistency on experience/education
  const datedItems = [...experience, ...education];
  const missingDates = datedItems.filter((item) => !item.startDate?.trim() || !item.endDate?.trim()).length;
  if (datedItems.length > 0 && missingDates === 0) readabilityScore += 3;
  else if (missingDates > 0) {
    readabilityScore += 1;
    pushInsight({
      id: 'missing-dates',
      severity: 'warning',
      category: 'Readability',
      title: `Add missing start/end dates (${missingDates} item${missingDates > 1 ? 's' : ''})`,
      why: 'ATS systems calculate total years of experience and verify timelines from start/end dates.',
      impact: 'Ensures accurate experience calculation (+2 pts).',
      suggestion: 'Fill in YYYY-MM (or "Present") for every Education and Experience entry.',
      estimatedPoints: 2,
      section: experience.some((e) => !e.startDate || !e.endDate) ? 'experience' : 'education',
    });
  }

  // Total resume word count hygiene (ideal 200–750 words for 1-page focused resume)
  const totalWords = countWords(plainTextPreview);
  if (totalWords >= 180 && totalWords <= 800) readabilityScore += 3;
  else if (totalWords > 0 && totalWords < 180) {
    readabilityScore += 1;
    pushInsight({
      id: 'resume-too-short',
      severity: 'warning',
      category: 'Readability',
      title: `Resume content is thin (${totalWords} words)`,
      why: 'Under ~180 words gives ATS engines very few signals to match you against competitive job postings.',
      impact: 'Adding concrete project/role details can lift score by +2 pts and boost JD matching.',
      suggestion: 'Aim for 250–600 focused words covering skills, outcomes, and projects.',
      estimatedPoints: 2,
      section: experience.length ? 'experience' : 'projects',
    });
  } else if (totalWords > 800) {
    readabilityScore += 1;
    pushInsight({
      id: 'resume-too-long',
      severity: 'tip',
      category: 'Readability',
      title: `Consider trimming length (${totalWords} words)`,
      why: 'For New Joiners and Career Switchers, overly dense resumes dilute relevance and hurt 1-page scannability.',
      impact: 'Tighter focus improves recruiter attention (+2 pts).',
      suggestion: 'Trim irrelevant older details and keep bullets concise.',
      estimatedPoints: 2,
      section: 'experience',
    });
  }

  // =========================================================================
  // 5. Skills Breadth (max 10)
  // =========================================================================
  let skillsScore = 0;
  const uniqueSkills = new Set(skills.map((s) => s.name.trim().toLowerCase()));
  if (uniqueSkills.size >= 8) skillsScore += 10;
  else if (uniqueSkills.size >= 5) skillsScore += 7;
  else if (uniqueSkills.size >= 3) skillsScore += 4;
  else if (uniqueSkills.size >= 1) skillsScore += 2;

  if (uniqueSkills.size < 6) {
    pushInsight({
      id: 'low-skills',
      severity: uniqueSkills.size === 0 ? 'critical' : 'warning',
      category: 'Skills',
      title: `Add more structured skills (${uniqueSkills.size}/8+ recommended)`,
      why: 'ATS parsers extract the dedicated Skills section first to compute exact hard-skill matches.',
      impact: 'Directly increases keyword indexing (+3 to +10 pts).',
      suggestion: 'List 8–15 specific languages, frameworks, tools, and methodologies you actually know.',
      estimatedPoints: 10 - skillsScore,
      section: 'skills',
    });
  }

  // =========================================================================
  // 6. JD Alignment — BM25-inspired Keyword & Title Match (max 30 when JD set)
  // =========================================================================
  const jdKeywords = hasJD ? extractJDKeywords(jdText, 22) : [];
  let matched = [];
  let missing = [];
  let jdMatchScore = null;

  if (hasJD && jdKeywords.length > 0) {
    let matchedWeight = 0;
    let totalWeight = 0;

    for (const kw of jdKeywords) {
      totalWeight += kw.weight;
      if (containsTerm(resumeTextLower, kw.term)) {
        matchedWeight += kw.weight;
        matched.push(kw);
      } else {
        missing.push(kw);
      }
    }

    const keywordRatio = totalWeight > 0 ? matchedWeight / totalWeight : 0;

    // Title alignment check (worth 20% of JD Match Score)
    const targetRoleNorm = normalizeText(resume.targetRole || '');
    const designationNorm = normalizeText(profile.designation || '');
    let titleBonus = 0;
    if (targetRoleNorm) {
      const roleTokens = targetRoleNorm.split(/\s+/).filter((t) => t.length > 2 && !STOPWORDS.has(t));
      const matchedTokens = roleTokens.filter((t) => designationNorm.includes(t) || resumeTextLower.includes(t));
      titleBonus = roleTokens.length > 0 ? matchedTokens.length / roleTokens.length : 0;
      if (titleBonus < 0.5) {
        pushInsight({
          id: 'title-mismatch',
          severity: 'warning',
          category: 'JD Alignment',
          title: `Align headline closer to "${resume.targetRole}"`,
          why: 'ATS ranking boosts exact or near-exact job title matches in your headline and summary.',
          impact: 'Improves title-match ranking against this specific JD (+4 to +6 pts).',
          suggestion: `Update your Profile designation to reflect "${resume.targetRole}" if accurate.`,
          estimatedPoints: 5,
          section: 'profile',
        });
      }
    } else {
      // Fall back slightly to keyword ratio when user didn't enter explicit targetRole
      titleBonus = keywordRatio;
    }

    jdMatchScore = Math.round(Math.min(100, (keywordRatio * 0.82 + titleBonus * 0.18) * 100));

    if (missing.length > 0) {
      const topMissing = missing.slice(0, 6).map((m) => formatSkillLabel(m.term));
      pushInsight({
        id: 'missing-jd-keywords',
        severity: jdMatchScore < 55 ? 'critical' : 'warning',
        category: 'JD Alignment',
        title: `${missing.length} JD skill${missing.length > 1 ? 's' : ''} missing from your resume`,
        why: `High-priority terms from the target JD (like ${topMissing.slice(0, 3).map((k) => `"${k}"`).join(', ')}) were not detected by exact ATS matching.`,
        impact: 'Adding the ones you genuinely know can lift JD Match significantly and help clear automated filters.',
        suggestion: 'Check "Skills to Add or Learn" below—if you already know a skill and forgot to mention it, add it in one click.',
        estimatedPoints: Math.min(15, Math.round((1 - keywordRatio) * 20)),
        section: 'ats',
      });
    } else {
      pushInsight({
        id: 'all-jd-keywords-matched',
        severity: 'good',
        category: 'JD Alignment',
        title: 'Strong keyword coverage against this JD',
        why: 'Every extracted high-priority term from the job description appears naturally in your resume.',
        impact: 'Maximizes automated keyword screening compatibility.',
        suggestion: 'Review your bullet points to ensure each keyword is backed by concrete impact.',
        estimatedPoints: 0,
        section: 'ats',
      });
    }
  } else {
    pushInsight({
      id: 'add-jd-prompt',
      severity: 'tip',
      category: 'JD Alignment',
      title: 'Add a target Job Description for a tailored ATS Match Score',
      why: 'Every company ATS filters against the exact keywords and title of a specific role—a generic score only measures hygiene, not screening odds.',
      impact: 'Unlocks missing-skill gap detection, title-match scoring, and tailored one-click fixes.',
      suggestion: 'Paste a job description (or load a sample role) in the ATS Coach tab.',
      estimatedPoints: 0,
      section: 'ats',
    });
  }

  // Normalize Overall ATS Score (categories 1–5 sum to 70 max)
  const basePoints = contactScore + structureScore + impactScore + readabilityScore + skillsScore;
  const baseMax = SCORING_WEIGHTS.contact + SCORING_WEIGHTS.structure + SCORING_WEIGHTS.impact + SCORING_WEIGHTS.readability + SCORING_WEIGHTS.skills;
  const overallScore = Math.round((basePoints / baseMax) * 100);

  // Combined score blends Overall Hygiene (70%) + JD Match (30%) when JD is present
  const combinedScore = hasJD && jdMatchScore !== null
    ? Math.round(basePoints + (jdMatchScore / 100) * SCORING_WEIGHTS.jdMatch)
    : overallScore;

  // Positive reinforcement when score is healthy
  if (overallScore >= 85 && insights.filter((i) => i.severity === 'critical').length === 0) {
    pushInsight({
      id: 'strong-overall',
      severity: 'good',
      category: 'Readability',
      title: 'Strong ATS-ready foundation',
      why: 'Your contact info, structure, metrics, and skills are clean and easy for automated parsers to index.',
      impact: 'Ready for targeted JD tailoring and final ATS PDF export.',
      suggestion: 'Use the "ATS PDF" print option on Preview so the exported PDF stays text-selectable.',
      estimatedPoints: 0,
      section: 'ats',
    });
  }

  const severityOrder = { critical: 0, warning: 1, tip: 2, good: 3 };
  insights.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity] || b.estimatedPoints - a.estimatedPoints);

  const categories = [
    { key: 'contact', label: 'Contact & Parsing', score: contactScore, max: SCORING_WEIGHTS.contact, pct: Math.round((contactScore / SCORING_WEIGHTS.contact) * 100) },
    { key: 'structure', label: 'Structure & Sections', score: structureScore, max: SCORING_WEIGHTS.structure, pct: Math.round((structureScore / SCORING_WEIGHTS.structure) * 100) },
    { key: 'impact', label: 'Impact & Metrics', score: impactScore, max: SCORING_WEIGHTS.impact, pct: Math.round((impactScore / SCORING_WEIGHTS.impact) * 100) },
    { key: 'readability', label: 'Readability & Dates', score: readabilityScore, max: SCORING_WEIGHTS.readability, pct: Math.round((readabilityScore / SCORING_WEIGHTS.readability) * 100) },
    { key: 'skills', label: 'Skills Breadth', score: skillsScore, max: SCORING_WEIGHTS.skills, pct: Math.round((skillsScore / SCORING_WEIGHTS.skills) * 100) },
  ];

  if (hasJD && jdMatchScore !== null) {
    const jdPoints = Math.round((jdMatchScore / 100) * SCORING_WEIGHTS.jdMatch);
    categories.push({
      key: 'jdMatch',
      label: 'JD Keyword Match',
      score: jdPoints,
      max: SCORING_WEIGHTS.jdMatch,
      pct: jdMatchScore,
    });
  }

  // Build prioritized "Skills to Add or Learn" recommendations
  const skillRecommendations = [];
  const seenRecKeys = new Set();

  // 1. Missing JD keywords first (highest direct impact)
  if (hasJD && missing.length > 0) {
    const totalWeight = jdKeywords.reduce((sum, kw) => sum + kw.weight, 0) || 1;
    for (const kw of missing.slice(0, 12)) {
      const key = kw.term.toLowerCase();
      if (seenRecKeys.has(key) || uniqueSkills.has(key)) continue;
      seenRecKeys.add(key);
      const jdGain = Math.max(1, Math.round((kw.weight / totalWeight) * 0.82 * 100));
      const overallGain = Math.max(1, Math.round((jdGain / 100) * SCORING_WEIGHTS.jdMatch));
      skillRecommendations.push({
        skill: formatSkillLabel(kw.term),
        rawTerm: kw.term,
        source: 'jd',
        priority: kw.frequency >= 2 || kw.isPhrase || HIGH_SIGNAL_TERMS.has(key) ? 'high' : 'medium',
        frequency: kw.frequency,
        estimatedPoints: overallGain,
        reason: `Appears ${kw.frequency}x in the target JD. Exact matches help clear automated screening filters.`,
        learnTip: getLearningTip(kw.term),
      });
    }
  }

  // 2. Enrich with role / career-track recommendations (always helpful, especially when no JD is attached)
  const roleContext = `${resume.targetRole || ''} ${profile.designation || ''} ${resume.title || ''}`;
  const matchingPack = ROLE_SKILL_PACKS.find((pack) => pack.match.test(roleContext));
  const fallbackList = matchingPack ? matchingPack.skills : (RECOMMENDED_SKILLS_BY_TRACK[careerTrack] || RECOMMENDED_SKILLS_BY_TRACK.new_joiner);

  const skillBreadthGap = Math.max(0, 10 - skillsScore);
  for (const rawSkill of fallbackList) {
    const key = rawSkill.toLowerCase();
    if (seenRecKeys.has(key) || uniqueSkills.has(key) || containsTerm(resumeTextLower, rawSkill)) continue;
    seenRecKeys.add(key);
    skillRecommendations.push({
      skill: rawSkill,
      rawTerm: key,
      source: 'role',
      priority: skillRecommendations.length < 4 ? 'medium' : 'low',
      frequency: 0,
      estimatedPoints: skillBreadthGap > 0 ? Math.min(3, Math.max(1, Math.ceil(skillBreadthGap / 3))) : 1,
      reason: matchingPack
        ? `Commonly requested by employers hiring for ${resume.targetRole || profile.designation || 'this role'}.`
        : `High-value baseline skill for ${careerTrack === 'career_switcher' ? 'Career Switchers' : careerTrack === 'new_joiner' ? 'New Joiners' : 'Experienced roles'}.`,
      learnTip: getLearningTip(rawSkill),
    });
    if (skillRecommendations.length >= 12) break;
  }

  return {
    overallScore,
    jdMatchScore,
    combinedScore,
    grade: getGrade(combinedScore),
    hasJD,
    categories,
    insights,
    skillRecommendations,
    keywordAnalysis: {
      matched,
      missing,
      jdKeywords,
      matchRate: jdKeywords.length > 0 ? Math.round((matched.length / jdKeywords.length) * 100) : 0,
    },
    plainTextPreview,
    stats: {
      wordCount: totalWords,
      metricsCount: metricMatches.length,
      actionVerbsCount: usedActionVerbs.size,
      skillsCount: uniqueSkills.size,
    },
  };
}
