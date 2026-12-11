const mongoose = require('mongoose');
const InterviewAttempt = require('../models/InterviewAttempt');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const { evaluateAnswer } = require('../services/gemini');
const { generateResumeAwareQuestions } = require('../services/resumeInterviewHelper');
const { transcribeAudio } = require('../services/whisperService');

exports.generateQuestions = async (req, res) => {
  try {
    const rawRole = typeof req.body.jobRole === 'string' ? req.body.jobRole.trim() : '';
    const { resumeId } = req.body;

    if (rawRole.length < 2 || rawRole.length > 100) {
      return res.status(400).json({ error: 'Please provide a valid job role (2-100 characters)' });
    }

    let resumeText = '';
    if (resumeId && mongoose.Types.ObjectId.isValid(resumeId)) {
      const savedResume = await ResumeAnalysis.findOne({ _id: resumeId, userId: req.userId })
        .select('rawText')
        .lean();
      if (savedResume?.rawText) {
        resumeText = savedResume.rawText;
      }
    }

    const result = await generateResumeAwareQuestions(rawRole, resumeText);

    const attempt = await InterviewAttempt.create({
      userId: req.userId,
      jobRole: rawRole,
      questions: result.questions
    });

    res.json({
      attemptId: attempt._id,
      questions: result.questions,
      resumeGrounded: Boolean(resumeText)
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate questions: ' + error.message });
  }
};

exports.evaluateAnswer = async (req, res) => {
  try {
    const { attemptId, question, answer, jobRole, difficulty } = req.body;

    if (
      typeof question !== 'string' || !question.trim() ||
      typeof answer !== 'string' || !answer.trim() ||
      typeof jobRole !== 'string' || !jobRole.trim()
    ) {
      return res.status(400).json({ error: 'Question, answer, and job role are required' });
    }

    if (attemptId && !mongoose.Types.ObjectId.isValid(attemptId)) {
      return res.status(400).json({ error: 'Invalid interview attempt ID' });
    }

    let attempt = null;
    if (attemptId) {
      attempt = await InterviewAttempt.findOne({ _id: attemptId, userId: req.userId });
      if (!attempt) {
        return res.status(404).json({ error: 'Interview session not found' });
      }
    }

    const result = await evaluateAnswer(question, answer, jobRole, difficulty);

    if (attempt) {
      const normalizedDifficulty = ['easy', 'medium', 'hard'].includes(difficulty)
        ? difficulty
        : 'medium';

      const answerEntry = {
        question: question.trim(),
        difficulty: normalizedDifficulty,
        userAnswer: answer.trim(),
        score: result.score,
        feedback: result.feedback,
        betterAnswer: result.betterAnswer
      };

      const existingIdx = attempt.answers.findIndex(
        (a) => a.question === answerEntry.question
      );
      if (existingIdx !== -1) {
        attempt.answers[existingIdx] = answerEntry;
      } else {
        attempt.answers.push(answerEntry);
      }

      const validCount = attempt.answers.length;
      if (validCount > 0) {
        const totalScore = attempt.answers.reduce((sum, a) => sum + (Number(a.score) || 0), 0);
        attempt.overallScore = Math.round((totalScore / validCount) * 10);
      }

      if (attempt.questions.length > 0 && validCount >= attempt.questions.length) {
        attempt.completed = true;
      }

      await attempt.save();
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to evaluate answer: ' + error.message });
  }
};

exports.transcribeAnswerAudio = async (req, res) => {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ error: 'Audio recording is required' });
    }
    const result = await transcribeAudio(
      req.file.buffer,
      req.file.originalname || 'answer.webm',
      req.file.mimetype || 'audio/webm'
    );
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Audio transcription failed: ' + error.message });
  }
};
