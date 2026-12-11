const { generateWithAI, extractJson } = require('./gemini');

const VALID_DIFFICULTIES = new Set(['easy', 'medium', 'hard']);

/**
 * Generate 15 interview questions (5 easy, 5 medium, 5 hard) for a job role,
 * optionally grounded in the candidate's saved resume text.
 *
 * @param {string} jobRole
 * @param {string} [resumeText='']
 * @returns {Promise<{ questions: Array<{ question: string, difficulty: 'easy'|'medium'|'hard' }> }>}
 */
async function generateResumeAwareQuestions(jobRole, resumeText = '') {
  const safeRole = String(jobRole || '').trim().slice(0, 100);
  const safeResume = String(resumeText || '').trim().slice(0, 6000);
  const hasResume = safeResume.length > 0;

  const resumeSection = hasResume
    ? `
Candidate Resume (use this to personalize the interview):
"""
${safeResume}
"""

Resume-Grounding Requirement:
- At least half (8 or more) of the 15 questions MUST directly probe specific projects, technologies, tools, architectural choices, and quantified achievements listed in the candidate's resume above.
- Reference concrete details from the resume (e.g., project names, frameworks, metrics) while keeping every question relevant to "${safeRole}".`
    : `
- Questions must be highly relevant to "${safeRole}".`;

  const prompt = `You are an expert technical interviewer. Generate 15 realistic interview questions for the role of "${safeRole}".
${resumeSection}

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
- Hard: advanced architecture, system design, trade-offs, and optimization`;

  const raw = await generateWithAI(prompt);
  const parsed = extractJson(raw);

  const questions = Array.isArray(parsed.questions)
    ? parsed.questions
        .filter((q) => q && typeof q.question === 'string' && q.question.trim())
        .map((q) => ({
          question: q.question.trim(),
          difficulty: VALID_DIFFICULTIES.has(String(q.difficulty).toLowerCase())
            ? String(q.difficulty).toLowerCase()
            : 'medium',
        }))
    : [];

  if (questions.length === 0) {
    throw new Error('AI did not return valid interview questions. Please try again.');
  }

  return { questions };
}

module.exports = { generateResumeAwareQuestions };
