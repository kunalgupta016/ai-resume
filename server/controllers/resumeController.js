const crypto = require('crypto');
const mongoose = require('mongoose');
const pdfParse = require('pdf-parse');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const { analyzeResume } = require('../services/gemini');
const { matchResumeToJD } = require('../services/jdMatcher');
const { rewriteBullet } = require('../services/bulletRewriter');
const { generateCoverLetter } = require('../services/coverLetterService');

async function executeAndSaveAnalysis(userId, { text, fileName, targetRole, jobDescription }, onToken = null) {
  const safeFileName =
    typeof fileName === 'string' && fileName.trim()
      ? fileName.trim().slice(0, 200)
      : 'Pasted Resume';
  const safeRole =
    typeof targetRole === 'string' ? targetRole.trim().slice(0, 100) : '';
  const safeJd =
    typeof jobDescription === 'string' ? jobDescription.trim().slice(0, 8000) : '';

  const [analysis, jdMatch] = await Promise.all([
    analyzeResume(text, safeRole, safeJd, onToken),
    safeJd.length >= 30 ? matchResumeToJD(text, safeJd, safeRole) : Promise.resolve(null)
  ]);

  const saved = await ResumeAnalysis.create({
    userId,
    fileName: safeFileName,
    targetRole: safeRole,
    score: analysis.score,
    atsScore: analysis.atsScore,
    atsBreakdown: analysis.atsBreakdown,
    summary: analysis.summary,
    strengths: analysis.strengths,
    weaknesses: analysis.weaknesses,
    suggestions: analysis.suggestions,
    jdMatch,
    rawText: text.trim().slice(0, 5000)
  });

  return {
    id: saved._id,
    fileName: saved.fileName,
    targetRole: saved.targetRole,
    score: analysis.score,
    atsScore: analysis.atsScore,
    atsBreakdown: analysis.atsBreakdown,
    summary: analysis.summary,
    strengths: analysis.strengths,
    weaknesses: analysis.weaknesses,
    suggestions: analysis.suggestions,
    jdMatch,
    createdAt: saved.createdAt
  };
}

exports.uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file uploaded' });
    }

    const pdfData = await pdfParse(req.file.buffer);
    const text = (pdfData.text || '').trim();

    if (text.length < 50) {
      return res.status(400).json({
        error: 'Could not extract enough text from PDF. Please upload a text-based PDF resume (not a scanned image).'
      });
    }

    res.json({
      fileName: req.file.originalname,
      text,
      pages: pdfData.numpages
    });
  } catch (error) {
    res.status(400).json({ error: 'Failed to parse PDF: ' + error.message });
  }
};

exports.analyzeResume = async (req, res) => {
  try {
    const { text, fileName, targetRole, jobDescription } = req.body;

    if (typeof text !== 'string' || text.trim().length < 50) {
      return res.status(400).json({
        error: 'Resume text must be at least 50 characters long.'
      });
    }

    const result = await executeAndSaveAnalysis(req.userId, { text, fileName, targetRole, jobDescription });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Analysis failed: ' + error.message });
  }
};

exports.analyzeResumeStream = async (req, res) => {
  const { text, fileName, targetRole, jobDescription } = req.body;

  if (typeof text !== 'string' || text.trim().length < 50) {
    return res.status(400).json({
      error: 'Resume text must be at least 50 characters long.'
    });
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  let clientClosed = false;
  req.on('close', () => {
    clientClosed = true;
  });

  const sendEvent = (payload) => {
    if (!clientClosed) {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    }
  };

  try {
    const result = await executeAndSaveAnalysis(
      req.userId,
      { text, fileName, targetRole, jobDescription },
      (token) => sendEvent({ type: 'token', token })
    );
    sendEvent({ type: 'done', result });
  } catch (error) {
    sendEvent({ type: 'error', error: 'Analysis failed: ' + error.message });
  } finally {
    if (!clientClosed) {
      res.end();
    }
  }
};

exports.rewriteBulletPoint = async (req, res) => {
  try {
    const { bullet, targetRole } = req.body;
    if (typeof bullet !== 'string' || bullet.trim().length < 8) {
      return res.status(400).json({ error: 'Please provide a resume bullet point (at least 8 characters).' });
    }
    const safeRole = typeof targetRole === 'string' ? targetRole.trim().slice(0, 100) : '';
    const result = await rewriteBullet(bullet.trim().slice(0, 600), safeRole);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to rewrite bullet: ' + error.message });
  }
};

exports.shareResume = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid resume analysis ID' });
    }

    const doc = await ResumeAnalysis.findOne({ _id: req.params.id, userId: req.userId });
    if (!doc) {
      return res.status(404).json({ error: 'Resume analysis not found' });
    }

    if (!doc.shareToken) {
      doc.shareToken = crypto.randomBytes(24).toString('hex');
    }
    doc.isShared = true;
    await doc.save();

    res.json({ shareToken: doc.shareToken });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create share link: ' + error.message });
  }
};

exports.getSharedResume = async (req, res) => {
  try {
    const token = typeof req.params.token === 'string' ? req.params.token.trim() : '';
    if (!/^[a-f0-9]{48}$/i.test(token)) {
      return res.status(404).json({ error: 'Shared critique not found' });
    }

    const analysis = await ResumeAnalysis.findOne({ shareToken: token, isShared: true })
      .select('fileName targetRole score atsScore atsBreakdown summary strengths weaknesses suggestions jdMatch createdAt -_id')
      .lean();

    if (!analysis) {
      return res.status(404).json({ error: 'Shared critique not found' });
    }

    res.json(analysis);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load shared critique: ' + error.message });
  }
};

exports.createCoverLetter = async (req, res) => {
  try {
    const { resumeId, resumeText, jobDescription, targetRole } = req.body;

    let resolvedText = typeof resumeText === 'string' ? resumeText.trim() : '';
    let resolvedRole = typeof targetRole === 'string' ? targetRole.trim() : '';

    if (resumeId) {
      if (!mongoose.Types.ObjectId.isValid(resumeId)) {
        return res.status(400).json({ error: 'Invalid resume ID' });
      }
      const saved = await ResumeAnalysis.findOne({ _id: resumeId, userId: req.userId })
        .select('rawText targetRole')
        .lean();
      if (!saved) {
        return res.status(404).json({ error: 'Resume analysis not found' });
      }
      if (!resolvedText && saved.rawText) {
        resolvedText = saved.rawText;
      }
      if (!resolvedRole && saved.targetRole) {
        resolvedRole = saved.targetRole;
      }
    }

    if (resolvedText.length < 50) {
      return res.status(400).json({
        error: 'Resume text must be at least 50 characters long (or provide a valid resumeId).'
      });
    }

    const result = await generateCoverLetter(resolvedText, jobDescription || '', resolvedRole);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate cover letter: ' + error.message });
  }
};
