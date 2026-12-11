const { generateWithAI, extractJson } = require('./gemini');

/**
 * Generate a tailored cover letter grounded in resume text, job description, and target role.
 * @param {string} resumeText
 * @param {string} [jobDescription='']
 * @param {string} [targetRole='']
 * @returns {Promise<{ coverLetter: string }>}
 */
async function generateCoverLetter(resumeText, jobDescription = '', targetRole = '') {
  const cleanResume = String(resumeText || '').trim().slice(0, 12000);
  if (cleanResume.length < 50) {
    throw new Error('Resume text must be at least 50 characters long.');
  }

  const cleanJd = String(jobDescription || '').trim().slice(0, 6000);
  const cleanRole = String(targetRole || '').trim().slice(0, 120);

  const roleLine = cleanRole ? `Target Role: "${cleanRole}"\n` : '';
  const jdBlock = cleanJd
    ? `\nJob Description:\n"""\n${cleanJd}\n"""\n`
    : '\nNo specific job description provided; tailor to the target role and industry best practices.\n';

  const prompt = `You are an expert executive career coach and professional writer. Write a compelling, concise, personalized cover letter based ONLY on the candidate's actual experience in the resume below.

${roleLine}${jdBlock}
Candidate Resume:
"""
${cleanResume}
"""

Requirements:
- 3 to 4 crisp paragraphs (250-350 words total), ready to send.
- Professional salutation ("Dear Hiring Manager,") and sign-off.
- Highlight 2-3 concrete achievements from the resume that directly align with the role/JD without fabricating experience.
- Confident, natural, modern tone (no generic filler clichés).

Respond ONLY with a valid JSON object in this exact format:
{
  "coverLetter": "<full formatted cover letter text with paragraph breaks using \\n\\n>"
}`;

  const raw = await generateWithAI(prompt);
  const parsed = extractJson(raw);

  const coverLetter =
    typeof parsed?.coverLetter === 'string' && parsed.coverLetter.trim()
      ? parsed.coverLetter.trim()
      : '';

  if (!coverLetter) {
    throw new Error('AI did not return a valid cover letter. Please try again.');
  }

  return { coverLetter };
}

module.exports = { generateCoverLetter };
