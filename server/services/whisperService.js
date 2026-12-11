const { Groq, toFile } = require('groq-sdk');

let groqClient = null;

function getGroqClient() {
  const apiKey = (process.env.GROQ_API_KEY || '').trim();
  if (!apiKey) {
    throw new Error('GROQ_API_KEY is not configured');
  }
  if (!groqClient) {
    groqClient = new Groq({ apiKey });
  }
  return groqClient;
}

/**
 * Transcribe an audio buffer using Groq Whisper (whisper-large-v3-turbo).
 * @param {Buffer} buffer - Audio file buffer
 * @param {string} [originalname='audio.webm'] - Original filename
 * @param {string} [mimetype='audio/webm'] - Audio MIME type
 * @returns {Promise<{ text: string }>}
 */
async function transcribeAudio(
  buffer,
  originalname = 'audio.webm',
  mimetype = 'audio/webm'
) {
  if (!buffer || !Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new Error('Audio buffer is required');
  }

  const groq = getGroqClient();
  const file = await toFile(buffer, originalname, { type: mimetype });

  const result = await groq.audio.transcriptions.create({
    file,
    model: 'whisper-large-v3-turbo',
    response_format: 'json',
  });

  return { text: result?.text || '' };
}

module.exports = { transcribeAudio };
