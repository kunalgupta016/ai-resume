const router = require('express').Router();
const mongoose = require('mongoose');
const auth = require('../middleware/auth');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const InterviewAttempt = require('../models/InterviewAttempt');

const validateObjectId = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: 'Invalid ID format' });
  }
  next();
};

const fetchLightweightResumes = (userId, limit = 30) => {
  return ResumeAnalysis.find({ userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .select('fileName targetRole score atsScore createdAt')
    .lean();
};

const fetchLightweightInterviews = (userId, limit = 30) => {
  return InterviewAttempt.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    { $sort: { createdAt: -1 } },
    { $limit: limit },
    {
      $project: {
        jobRole: 1,
        overallScore: 1,
        completed: 1,
        createdAt: 1,
        questionCount: { $size: { $ifNull: ['$questions', []] } },
        answerCount: { $size: { $ifNull: ['$answers', []] } }
      }
    }
  ]);
};

// Combined lightweight archive endpoint (single round-trip)
router.get('/summary', auth, async (req, res) => {
  try {
    const [resumes, interviews] = await Promise.all([
      fetchLightweightResumes(req.userId),
      fetchLightweightInterviews(req.userId)
    ]);
    res.json({ resumes, interviews });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get resume analysis history (lightweight list)
router.get('/resumes', auth, async (req, res) => {
  try {
    const analyses = await fetchLightweightResumes(req.userId);
    res.json(analyses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single resume analysis (full details on demand)
router.get('/resumes/:id', auth, validateObjectId, async (req, res) => {
  try {
    const analysis = await ResumeAnalysis.findOne({ _id: req.params.id, userId: req.userId })
      .select('-rawText')
      .lean();
    if (!analysis) {
      return res.status(404).json({ error: 'Resume analysis not found' });
    }
    res.json(analysis);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get interview attempt history (lightweight list)
router.get('/interviews', auth, async (req, res) => {
  try {
    const attempts = await fetchLightweightInterviews(req.userId);
    res.json(attempts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single interview attempt (full details on demand)
router.get('/interviews/:id', auth, validateObjectId, async (req, res) => {
  try {
    const attempt = await InterviewAttempt.findOne({ _id: req.params.id, userId: req.userId }).lean();
    if (!attempt) {
      return res.status(404).json({ error: 'Interview attempt not found' });
    }
    res.json(attempt);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete a resume analysis
router.delete('/resumes/:id', auth, validateObjectId, async (req, res) => {
  try {
    const deleted = await ResumeAnalysis.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!deleted) {
      return res.status(404).json({ error: 'Resume analysis not found' });
    }
    res.json({ message: 'Deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete an interview attempt
router.delete('/interviews/:id', auth, validateObjectId, async (req, res) => {
  try {
    const deleted = await InterviewAttempt.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!deleted) {
      return res.status(404).json({ error: 'Interview attempt not found' });
    }
    res.json({ message: 'Deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
