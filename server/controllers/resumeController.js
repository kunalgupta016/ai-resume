const pdfParse = require('pdf-parse');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const { analyzeResume } = require('../services/gemini');
const { matchResumeToJD } = require('../services/jdMatcher');
const { rewriteBullet } = require('../services/bulletRewriter');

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

    const safeFileName =
      typeof fileName === 'string' && fileName.trim()
        ? fileName.trim().slice(0, 200)
        : 'Pasted Resume';
    const safeRole =
      typeof targetRole === 'string' ? targetRole.trim().slice(0, 100) : '';
    const safeJd =
      typeof jobDescription === 'string' ? jobDescription.trim().slice(0, 8000) : '';

    const [analysis, jdMatch] = await Promise.all([
      analyzeResume(text, safeRole, safeJd),
      safeJd.length >= 30 ? matchResumeToJD(text, safeJd, safeRole) : Promise.resolve(null)
    ]);

    const saved = await ResumeAnalysis.create({
      userId: req.userId,
      fileName: safeFileName,
      targetRole: safeRole,
      score: analysis.score,
      atsScore: analysis.atsScore,
      atsBreakdown: analysis.atsBreakdown,
      summary: analysis.summary,
      strengths: analysis.strengths,
      weaknesses: analysis.weaknesses,
      suggestions: analysis.suggestions,
      rawText: text.trim().slice(0, 5000)
    });

    res.json({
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
    });
  } catch (error) {
    res.status(500).json({ error: 'Analysis failed: ' + error.message });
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
