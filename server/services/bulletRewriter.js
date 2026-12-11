const { generateWithAI, extractJson } = require('./gemini');

const STYLES = ['Impact-First', 'Metrics-Driven', 'Leadership'];

/**
 * Rewrite a weak resume bullet point into 3 quantified STAR/XYZ alternatives.
 * @param {string} bulletText - Original resume bullet point
 * @param {string} [targetRole=''] - Optional target job role for tailoring
 * @returns {Promise<{ original: string, rewrites: Array<{ style: string, text: string }> }>}
 */
async function rewriteBullet(bulletText, targetRole = '') {
  const original = String(bulletText || '').trim().slice(0, 1000);
  if (!original) {
    throw new Error('Bullet point text is required.');
  }

  const cleanRole = String(targetRole || '').trim().slice(0, 200);
  const roleContext = cleanRole
    ? `Target Job Role: "${cleanRole}". Tailor terminology, scope, and impact to resonate with hiring managers for this role.`
    : 'Tailor for strong ATS readability and general software/business hiring standards.';

  const prompt = `You are an expert executive resume writer and career coach. Rewrite the weak resume bullet point below into 3 distinct, high-impact, single-sentence alternatives using the STAR (Situation, Task, Action, Result) and Google XYZ ("Accomplished [X] as measured by [Y], by doing [Z]") frameworks.

${roleContext}

Original Bullet Point:
"""
${original}
"""

Requirements:
1. Return exactly 3 rewrites, one for each style:
   - "Impact-First": Leads with the business outcome or user impact, followed by how it was achieved.
   - "Metrics-Driven": Anchors the achievement in concrete, realistic metrics (use plausible placeholder brackets like [X%] or [$XK] only if no numbers exist in the original, otherwise preserve/sharpen existing numbers).
   - "Leadership": Highlights ownership, cross-functional collaboration, mentoring, or technical/strategic initiative.
2. Start each rewrite with a strong past-tense action verb (unless clearly ongoing).
3. Keep each rewrite concise (18-32 words), crisp, and free of buzzword fluff.

Respond ONLY with a valid JSON object in this exact format:
{
  "rewrites": [
    { "style": "Impact-First", "text": "..." },
    { "style": "Metrics-Driven", "text": "..." },
    { "style": "Leadership", "text": "..." }
  ]
}`;

  const rawText = await generateWithAI(prompt);
  const parsed = extractJson(rawText);

  const rawRewrites = Array.isArray(parsed?.rewrites) ? parsed.rewrites : [];
  const rewrites = STYLES.map((expectedStyle, index) => {
    const match =
      rawRewrites.find(
        (r) =>
          typeof r?.style === 'string' &&
          r.style.trim().toLowerCase() === expectedStyle.toLowerCase()
      ) || rawRewrites[index];

    const text = typeof match?.text === 'string' ? match.text.trim() : '';
    return text ? { style: expectedStyle, text } : null;
  }).filter(Boolean);

  if (rewrites.length === 0) {
    throw new Error('AI did not return valid bullet rewrites. Please try again.');
  }

  return {
    original,
    rewrites
  };
}

module.exports = { rewriteBullet };
