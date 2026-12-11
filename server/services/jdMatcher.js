const { GoogleGenerativeAI } = require('@google/generative-ai');
const Groq = require('groq-sdk');
const geminiService = require('./gemini');

const GROQ_MODELS = ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b'];
const GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash'];

function clamp(value, min, max, fallback) {
  const num = Number(value);
  if (Number.isNaN(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

function normalizeList(items, limit) {
  if (!Array.isArray(items)) return [];
  const seen = new Set();
  const result = [];
  for (const item of items) {
    const trimmed = String(item || '').trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
    if (result.length >= limit) break;
  }
  return result;
}

function fallbackExtractJson(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    throw new Error('Empty AI response');
  }
  const cleaned = rawText
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error('Failed to parse AI response. Please try again.');
  }
}

async function fallbackGenerateWithAI(prompt) {
  const errors = [];
  const groq = process.env.GROQ_API_KEY
    ? new Groq({ apiKey: process.env.GROQ_API_KEY })
    : null;
  const genAI = process.env.GEMINI_API_KEY
    ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
    : null;

  if (groq) {
    for (const model of GROQ_MODELS) {
      try {
        const result = await groq.chat.completions.create({
          messages: [
            {
              role: 'system',
              content:
                'You are a precise career coach and ATS specialist. Always respond with valid JSON only, with no markdown fences or extra commentary.'
            },
            { role: 'user', content: prompt }
          ],
          model,
          temperature: 0.35,
          response_format: { type: 'json_object' }
        });
        const content = result.choices?.[0]?.message?.content;
        if (content) return content;
      } catch (err) {
        errors.push(`Groq (${model}): ${err.message}`);
      }
    }
  }

  if (genAI) {
    for (const modelName of GEMINI_MODELS) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        if (text) return text;
      } catch (err) {
        errors.push(`Gemini (${modelName}): ${err.message}`);
      }
    }
  }

  if (errors.length === 0) {
    throw new Error('No AI provider configured. Please set GROQ_API_KEY or GEMINI_API_KEY.');
  }
  throw new Error(`AI generation failed: ${errors.join(' | ')}`);
}

async function runAI(prompt) {
  const generate =
    typeof geminiService.generateWithAI === 'function'
      ? geminiService.generateWithAI
      : fallbackGenerateWithAI;
  const parse =
    typeof geminiService.extractJson === 'function'
      ? geminiService.extractJson
      : fallbackExtractJson;

  const raw = await generate(prompt);
  return parse(raw);
}

/**
 * Compare a candidate resume against a job description and return
 * match score, keyword gaps, tailored bullet suggestions, and a summary.
 */
async function matchResumeToJD(resumeText, jobDescription, targetRole = '') {
  const cleanResume = String(resumeText || '').trim();
  const cleanJD = String(jobDescription || '').trim();
  const cleanRole = String(targetRole || '').trim();

  if (!cleanResume) {
    throw new Error('Resume text is required for JD matching.');
  }
  if (!cleanJD) {
    throw new Error('Job description text is required for JD matching.');
  }

  const prompt = `Compare the candidate's resume against the job description${cleanRole ? ` for the target role "${cleanRole}"` : ''}.
Respond ONLY with valid JSON matching this exact schema:
{
  "matchScore": <integer 0-100 representing overall resume-to-JD alignment>,
  "matchedKeywords": ["<up to 10 important skills/keywords from the JD that appear in the resume>"],
  "missingKeywords": ["<up to 10 important skills/keywords from the JD that are missing or weak in the resume>"],
  "tailoredBullets": ["<up to 4 concise, high-impact resume bullet points tailored to the JD and grounded in the candidate's background>"],
  "gapSummary": "<2-3 sentence concise assessment of fit, strongest alignments, and highest-priority gaps>"
}

Rules:
- Keep keywords concise (1-4 words each).
- Start each tailored bullet with a strong action verb and incorporate missing/priority JD keywords naturally without fabricating experience.
- Be realistic and calibrated with matchScore.

Job Description:
"""
${cleanJD.slice(0, 8000)}
"""

Resume:
"""
${cleanResume.slice(0, 10000)}
"""`;

  const parsed = await runAI(prompt);

  return {
    matchScore: clamp(parsed.matchScore, 0, 100, 50),
    matchedKeywords: normalizeList(parsed.matchedKeywords, 10),
    missingKeywords: normalizeList(parsed.missingKeywords, 10),
    tailoredBullets: normalizeList(parsed.tailoredBullets, 4),
    gapSummary:
      typeof parsed.gapSummary === 'string' && parsed.gapSummary.trim()
        ? parsed.gapSummary.trim()
        : 'Resume compared against the job description. Review matched and missing keywords below.'
  };
}

module.exports = { matchResumeToJD };
