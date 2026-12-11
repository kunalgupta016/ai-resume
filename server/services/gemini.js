const { GoogleGenerativeAI } = require('@google/generative-ai');
const Groq = require('groq-sdk');
const { computeAtsScore } = require('./atsScorer');

const groqKey = (process.env.GROQ_API_KEY || '').trim();
const geminiKey = (process.env.GEMINI_API_KEY || '').trim();

const groq = groqKey ? new Groq({ apiKey: groqKey }) : null;
const genAI = geminiKey ? new GoogleGenerativeAI(geminiKey) : null;

const GROQ_MODELS = ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b'];
const GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash'];

function extractJson(rawText) {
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

async function generateWithAI(prompt) {
  const errors = [];

  if (groq) {
    for (const model of GROQ_MODELS) {
      try {
        const result = await groq.chat.completions.create({
          messages: [
            {
              role: 'system',
              content:
                'You are a precise career coach and technical interviewer. Always respond with valid JSON only, with no markdown fences or extra commentary.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          model,
          temperature: 0.4,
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
        const geminiModel = genAI.getGenerativeModel({ model: modelName });
        const result = await geminiModel.generateContent(prompt);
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

async function streamWithAI(prompt, onToken) {
  const errors = [];

  if (groq) {
    for (const model of GROQ_MODELS) {
      try {
        const stream = await groq.chat.completions.create({
          messages: [
            {
              role: 'system',
              content:
                'You are a precise career coach and technical interviewer. Always respond with valid JSON only, with no markdown fences or extra commentary.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          model,
          temperature: 0.4,
          response_format: { type: 'json_object' },
          stream: true
        });

        let fullContent = '';
        for await (const chunk of stream) {
          const token = chunk.choices?.[0]?.delta?.content || '';
          if (token) {
            fullContent += token;
            if (typeof onToken === 'function') {
              onToken(token);
            }
          }
        }
        if (fullContent) return fullContent;
      } catch (err) {
        errors.push(`Groq (${model}): ${err.message}`);
      }
    }
  }

  if (genAI) {
    for (const modelName of GEMINI_MODELS) {
      try {
        const geminiModel = genAI.getGenerativeModel({ model: modelName });
        const result = await geminiModel.generateContent(prompt);
        const text = result.response.text();
        if (text) {
          if (typeof onToken === 'function') {
            onToken(text);
          }
          return text;
        }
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

const clamp = (val, min, max, fallback) => {
  const num = Number(val);
  if (Number.isNaN(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
};

const toStringList = (arr, maxItems = 5) => {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((item) => (typeof item === 'string' ? item.trim() : String(item || '').trim()))
    .filter(Boolean)
    .slice(0, maxItems);
};

function buildAnalyzeResumeContext(resumeText, targetRole = '', jobDescription = '') {
  const truncatedText = String(resumeText || '').trim().slice(0, 15000);
  const safeJd = String(jobDescription || '').trim().slice(0, 6000);
  const roleContext = targetRole
    ? `Target Job Role: "${targetRole.trim()}"\nEvaluate how well this resume aligns with the target role.`
    : 'Evaluate for general industry best practices and ATS compatibility.';
  const jdContext = safeJd
    ? `\nTarget Job Description:\n"""\n${safeJd}\n"""\n`
    : '';

  const deterministic = computeAtsScore(truncatedText, safeJd);

  const prompt = `You are an expert resume reviewer, ATS specialist, and career advisor. Analyze the following resume text and provide a detailed, actionable evaluation.

${roleContext}
${jdContext}
Resume Text:
"""
${truncatedText}
"""

Respond ONLY with a valid JSON object in this exact format:
{
  "score": <integer between 0 and 100>,
  "atsScore": <integer between 0 and 100>,
  "summary": "<2-sentence executive summary of the resume's overall readiness>",
  "strengths": ["strength 1", "strength 2", "strength 3", "strength 4", "strength 5"],
  "weaknesses": ["weakness 1", "weakness 2", "weakness 3", "weakness 4", "weakness 5"],
  "suggestions": ["suggestion 1", "suggestion 2", "suggestion 3", "suggestion 4", "suggestion 5"]
}

Evaluation criteria:
- Content quality, clarity, and relevance
- Formatting, readability, and ATS compatibility
- Use of strong action verbs and quantified achievements (metrics, percentages, impact)
- Skills presentation and technical depth
- Provide exactly 5 specific, actionable items for strengths, weaknesses, and suggestions.`;

  return { prompt, deterministic };
}

function formatAnalyzeResumeResult(raw, deterministic) {
  const parsed = extractJson(raw);

  const aiScore = clamp(parsed.score, 0, 100, 70);
  const aiAtsScore = clamp(parsed.atsScore, 0, 100, aiScore);
  const blendedAtsScore = clamp(
    Math.round(deterministic.atsScore * 0.65 + aiAtsScore * 0.35),
    0,
    100,
    deterministic.atsScore
  );

  return {
    score: aiScore,
    atsScore: blendedAtsScore,
    atsBreakdown: deterministic.breakdown,
    summary:
      typeof parsed.summary === 'string' && parsed.summary.trim()
        ? parsed.summary.trim()
        : 'Resume analyzed successfully. Review the detailed strengths, weaknesses, and suggestions below.',
    strengths: toStringList(parsed.strengths, 5),
    weaknesses: toStringList(parsed.weaknesses, 5),
    suggestions: toStringList(parsed.suggestions, 5)
  };
}

/**
 * Analyze resume text and return structured feedback
 */
async function analyzeResume(resumeText, targetRole = '', jobDescription = '', onToken = null) {
  const { prompt, deterministic } = buildAnalyzeResumeContext(resumeText, targetRole, jobDescription);
  const raw = typeof onToken === 'function'
    ? await streamWithAI(prompt, onToken)
    : await generateWithAI(prompt);
  return formatAnalyzeResumeResult(raw, deterministic);
}

/**
 * Generate interview questions for a given job role
 */
async function generateQuestions(jobRole) {
  const safeRole = String(jobRole || '').trim().slice(0, 100);
  const prompt = `You are an expert technical interviewer. Generate 15 realistic interview questions for the role of "${safeRole}".

Respond ONLY with a valid JSON object in this exact format:
{
  "questions": [
    {"question": "question text", "difficulty": "easy"},
    {"question": "question text", "difficulty": "easy"},
    {"question": "question text", "difficulty": "easy"},
    {"question": "question text", "difficulty": "easy"},
    {"question": "question text", "difficulty": "easy"},
    {"question": "question text", "difficulty": "medium"},
    {"question": "question text", "difficulty": "medium"},
    {"question": "question text", "difficulty": "medium"},
    {"question": "question text", "difficulty": "medium"},
    {"question": "question text", "difficulty": "medium"},
    {"question": "question text", "difficulty": "hard"},
    {"question": "question text", "difficulty": "hard"},
    {"question": "question text", "difficulty": "hard"},
    {"question": "question text", "difficulty": "hard"},
    {"question": "question text", "difficulty": "hard"}
  ]
}

Requirements:
- Generate exactly 5 easy, 5 medium, and 5 hard questions
- Easy: fundamental concepts and core knowledge
- Medium: practical application, debugging, and problem-solving
- Hard: advanced architecture, system design, trade-offs, and optimization
- Questions must be highly relevant to "${safeRole}".`;

  const raw = await generateWithAI(prompt);
  const parsed = extractJson(raw);

  const validDifficulties = new Set(['easy', 'medium', 'hard']);
  const questions = Array.isArray(parsed.questions)
    ? parsed.questions
        .filter((q) => q && typeof q.question === 'string' && q.question.trim())
        .map((q) => ({
          question: q.question.trim(),
          difficulty: validDifficulties.has(String(q.difficulty).toLowerCase())
            ? String(q.difficulty).toLowerCase()
            : 'medium'
        }))
    : [];

  if (questions.length === 0) {
    throw new Error('AI did not return valid interview questions. Please try again.');
  }

  return { questions };
}

/**
 * Evaluate a user's answer to an interview question
 */
async function evaluateAnswer(question, answer, jobRole, difficulty = 'medium', onToken = null) {
  const safeQuestion = String(question || '').trim().slice(0, 1000);
  const safeAnswer = String(answer || '').trim().slice(0, 6000);
  const safeRole = String(jobRole || '').trim().slice(0, 100);

  const prompt = `You are an expert technical interviewer evaluating a candidate's answer for the role of "${safeRole}".

Question (${difficulty}): "${safeQuestion}"
Candidate's Answer: "${safeAnswer}"

Respond ONLY with a valid JSON object in this exact format:
{
  "score": <integer between 1 and 10>,
  "feedback": "detailed constructive feedback highlighting what was good and what was missing",
  "betterAnswer": "a comprehensive, well-structured ideal answer to this question"
}

Evaluation criteria:
- Technical accuracy and correctness
- Depth of understanding and trade-offs
- Clarity and structure of explanation
- Completeness and practical relevance`;

  const raw = typeof onToken === 'function'
    ? await streamWithAI(prompt, onToken)
    : await generateWithAI(prompt);
  const parsed = extractJson(raw);

  return {
    score: clamp(parsed.score, 1, 10, 5),
    feedback:
      typeof parsed.feedback === 'string' && parsed.feedback.trim()
        ? parsed.feedback.trim()
        : 'Answer evaluated.',
    betterAnswer:
      typeof parsed.betterAnswer === 'string' && parsed.betterAnswer.trim()
        ? parsed.betterAnswer.trim()
        : ''
  };
}

module.exports = {
  analyzeResume,
  generateQuestions,
  evaluateAnswer,
  generateWithAI,
  streamWithAI,
  extractJson,
  clamp
};
