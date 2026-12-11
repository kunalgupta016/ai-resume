const STOPWORDS = new Set([
  'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'had', 'her', 'was', 'one',
  'our', 'out', 'day', 'get', 'has', 'him', 'his', 'how', 'its', 'may', 'new', 'now', 'old',
  'see', 'two', 'way', 'who', 'boy', 'did', 'let', 'put', 'say', 'she', 'too', 'use', 'with',
  'that', 'this', 'will', 'your', 'from', 'they', 'been', 'have', 'more', 'when', 'what',
  'were', 'said', 'each', 'which', 'their', 'time', 'about', 'would', 'there', 'could',
  'other', 'into', 'than', 'then', 'them', 'these', 'some', 'such', 'only', 'over', 'also',
  'back', 'after', 'well', 'most', 'even', 'want', 'because', 'good', 'work', 'working',
  'team', 'teams', 'role', 'position', 'company', 'ability', 'skills', 'experience', 'years',
  'year', 'including', 'using', 'must', 'should', 'strong', 'preferred', 'required',
  'requirements', 'responsibilities', 'qualifications', 'looking', 'seeking', 'join', 'help',
  'make', 'build', 'building', 'support', 'ensure', 'across', 'within', 'between', 'through',
  'while', 'where', 'both', 'best', 'high', 'great', 'plus', 'etc', 'able', 'well', 'need',
  'based', 'related', 'relevant', 'knowledge', 'understanding', 'familiarity', 'excellent',
  'written', 'verbal', 'communication', 'environment', 'fast', 'paced', 'dynamic', 'growth'
]);

const SECTION_DEFINITIONS = [
  {
    name: 'Experience',
    pattern: /(?:^|\n)\s*(?:#{1,6}\s*)?(?:work\s+experience|professional\s+experience|employment(?:\s+history)?|experience|career\s+history|work\s+history)\b[:\s-]*/im
  },
  {
    name: 'Education',
    pattern: /(?:^|\n)\s*(?:#{1,6}\s*)?(?:education|academic\s+background|academics|qualifications)\b[:\s-]*/im
  },
  {
    name: 'Skills',
    pattern: /(?:^|\n)\s*(?:#{1,6}\s*)?(?:technical\s+skills|core\s+competencies|skills|technologies|tech\s+stack|proficiencies)\b[:\s-]*/im
  },
  {
    name: 'Projects/Summary',
    pattern: /(?:^|\n)\s*(?:#{1,6}\s*)?(?:projects|personal\s+projects|key\s+projects|summary|professional\s+summary|executive\s+summary|objective|profile|about\s+me)\b[:\s-]*/im
  }
];

const ACTION_VERBS = [
  'led',
  'architected',
  'engineered',
  'built',
  'reduced',
  'increased',
  'optimized',
  'launched',
  'designed',
  'automated',
  'scaled',
  'delivered',
  'mentored',
  'improved',
  'implemented',
  'migrated',
  'resolved'
];

const BASELINE_TECH_TERMS = new Set([
  'javascript', 'typescript', 'python', 'java', 'golang', 'rust', 'ruby', 'php', 'swift', 'kotlin',
  'react', 'angular', 'vue', 'nextjs', 'node', 'nodejs', 'express', 'django', 'flask', 'spring',
  'html', 'css', 'tailwind', 'sass', 'graphql', 'rest', 'api', 'apis', 'microservices',
  'sql', 'postgres', 'postgresql', 'mysql', 'mongodb', 'redis', 'elasticsearch', 'dynamodb',
  'aws', 'gcp', 'azure', 'docker', 'kubernetes', 'terraform', 'jenkins', 'github', 'gitlab',
  'linux', 'git', 'ci/cd', 'cicd', 'agile', 'scrum', 'testing', 'jest', 'pytest', 'cypress',
  'machine', 'learning', 'llm', 'ai', 'nlp', 'tensorflow', 'pytorch', 'pandas', 'spark',
  'kafka', 'rabbitmq', 'nginx', 'oauth', 'jwt', 'security', 'performance', 'cloud', 'devops'
]);

function evaluateSections(text) {
  const found = [];
  const missing = [];

  for (const section of SECTION_DEFINITIONS) {
    if (section.pattern.test(text)) {
      found.push(section.name);
    } else {
      missing.push(section.name);
    }
  }

  const score = Math.round((found.length / SECTION_DEFINITIONS.length) * 25);
  return { score, found, missing };
}

function evaluateMetrics(text) {
  const patterns = [
    /\b\d+(?:\.\d+)?%/g,
    /[$€£₹]\s?\d[\d,]*(?:\.\d+)?(?:\s?[kKmMbBtT])?/g,
    /\b\d+(?:\.\d+)?x\b/gi,
    /\b\d+(?:\.\d+)?\s?(?:ms|sec|secs|second|seconds|min|mins|minute|minutes|hr|hrs|hour|hours)\b/gi,
    /\b\d[\d,]*(?:\.\d+)?\s?(?:[kKmMbB](?=\b|\+)|\+)(?:\s+(?:users|customers|clients|requests|rps|qps|transactions|employees|members|downloads|visitors|students|engineers|developers))?/gi
  ];

  const seen = new Set();
  const examples = [];

  for (const regex of patterns) {
    const matches = text.match(regex) || [];
    for (const match of matches) {
      const normalized = match.trim();
      const key = normalized.toLowerCase();
      if (normalized && !seen.has(key)) {
        seen.add(key);
        examples.push(normalized);
      }
    }
  }

  const count = examples.length;
  const score = Math.min(25, Math.round((count / 6) * 25));

  return {
    score,
    count,
    examples: examples.slice(0, 10)
  };
}

function evaluateActionVerbs(text) {
  let count = 0;
  for (const verb of ACTION_VERBS) {
    const regex = new RegExp(`\\b${verb}\\b`, 'i');
    if (regex.test(text)) {
      count += 1;
    }
  }

  const score = Math.min(20, Math.round((count / 8) * 20));
  return { score, count };
}

function evaluateFormatting(text) {
  const hasEmail = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(text);
  const hasPhone = /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}/.test(text);
  const hasLinks = /(?:https?:\/\/\S+|(?:www\.)?(?:github\.com|linkedin\.com\/in|gitlab\.com|bitbucket\.org)\/\S+)/i.test(text);

  const trimmed = text.trim();
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;

  let score = 0;
  if (hasEmail) score += 4;
  if (hasPhone) score += 3;
  if (hasLinks) score += 3;

  if (wordCount >= 250 && wordCount <= 900) {
    score += 5;
  } else if ((wordCount >= 150 && wordCount < 250) || (wordCount > 900 && wordCount <= 1200)) {
    score += 3;
  } else if (wordCount > 0) {
    score += 1;
  }

  return {
    score: Math.min(15, score),
    hasEmail,
    hasPhone,
    hasLinks,
    wordCount
  };
}

function extractKeywords(text) {
  const tokens = text.toLowerCase().match(/[a-z0-9][a-z0-9.+#/-]{2,}/g) || [];
  const freq = new Map();

  for (const raw of tokens) {
    const token = raw.replace(/^[./-]+|[./-]+$/g, '');
    if (token.length < 3 || /^\d+$/.test(token) || STOPWORDS.has(token)) {
      continue;
    }
    freq.set(token, (freq.get(token) || 0) + 1);
  }

  return Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(([word]) => word);
}

function evaluateKeywords(resumeText, jobDescription = '') {
  const jd = String(jobDescription || '').trim();
  const lowerResume = resumeText.toLowerCase();

  if (!jd) {
    const resumeTokens = new Set(lowerResume.match(/[a-z0-9][a-z0-9.+#/-]{1,}/g) || []);
    let skillHits = 0;
    for (const term of BASELINE_TECH_TERMS) {
      if (resumeTokens.has(term)) skillHits += 1;
    }

    // Baseline 10/15 for solid skill density, scaling between 5 and 15
    const score =
      skillHits === 0
        ? 5
        : Math.min(15, Math.round(7 + Math.min(8, (skillHits / 12) * 8)));

    return {
      score,
      matchRate: 0,
      matched: [],
      missing: []
    };
  }

  const jdKeywords = extractKeywords(jd);
  if (jdKeywords.length === 0) {
    return {
      score: 10,
      matchRate: 0,
      matched: [],
      missing: []
    };
  }

  const matched = [];
  const missing = [];

  for (const kw of jdKeywords) {
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i');
    if (regex.test(lowerResume)) {
      matched.push(kw);
    } else {
      missing.push(kw);
    }
  }

  const matchRate = Math.round((matched.length / jdKeywords.length) * 100);
  const score = Math.min(15, Math.round((matched.length / jdKeywords.length) * 15));

  return {
    score,
    matchRate,
    matched: matched.slice(0, 20),
    missing: missing.slice(0, 15)
  };
}

/**
 * Compute deterministic ATS score (0-100) and detailed breakdown.
 */
function computeAtsScore(resumeText, jobDescription = '') {
  const text = String(resumeText || '');

  const sections = evaluateSections(text);
  const metrics = evaluateMetrics(text);
  const actionVerbs = evaluateActionVerbs(text);
  const formatting = evaluateFormatting(text);
  const keywords = evaluateKeywords(text, jobDescription);

  const atsScore = Math.min(
    100,
    Math.max(0, sections.score + metrics.score + actionVerbs.score + formatting.score + keywords.score)
  );

  return {
    atsScore,
    breakdown: {
      sections,
      metrics,
      actionVerbs,
      formatting,
      keywords
    }
  };
}

module.exports = { computeAtsScore };
