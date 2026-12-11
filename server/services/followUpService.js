const { generateWithAI, extractJson } = require('./gemini');

/**
 * Generate a targeted follow-up probing question based on a candidate's previous answer and feedback.
 * @param {string} question
 * @param {string} answer
 * @param {string} [feedback='']
 * @param {string} [jobRole='']
 * @returns {Promise<{ followUpQuestion: string }>}
 */
async function generateFollowUp(question, answer, feedback = '', jobRole = '') {
  const cleanQuestion = String(question || '').trim().slice(0, 1000);
  const cleanAnswer = String(answer || '').trim().slice(0, 4000);
  const cleanFeedback = String(feedback || '').trim().slice(0, 2000);
  const cleanRole = String(jobRole || '').trim().slice(0, 100);

  if (!cleanQuestion || !cleanAnswer) {
    throw new Error('Question and answer are required to generate a follow-up.');
  }

  const prompt = `You are an expert technical interviewer${cleanRole ? ` interviewing for "${cleanRole}"` : ''}.
Based on the original question, the candidate's answer, and the evaluation feedback below, ask ONE sharp, constructive follow-up probing question that tests the specific gap or edge case they missed.

Original Question: "${cleanQuestion}"
Candidate's Answer: "${cleanAnswer}"
${cleanFeedback ? `Evaluation Feedback: "${cleanFeedback}"` : ''}

Requirements:
- Ask a single, focused follow-up question (1-2 sentences).
- Directly probe the missing depth, trade-off, or edge case from their answer.
- Keep it conversational and realistic for a live technical interview.

Respond ONLY with a valid JSON object in this exact format:
{
  "followUpQuestion": "<single follow-up question>"
}`;

  const raw = await generateWithAI(prompt);
  const parsed = extractJson(raw);

  const followUpQuestion =
    typeof parsed?.followUpQuestion === 'string' && parsed.followUpQuestion.trim()
      ? parsed.followUpQuestion.trim()
      : '';

  if (!followUpQuestion) {
    throw new Error('AI did not return a valid follow-up question. Please try again.');
  }

  return { followUpQuestion };
}

module.exports = { generateFollowUp };
