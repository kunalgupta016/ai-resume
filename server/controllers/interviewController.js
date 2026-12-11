const mongoose = require('mongoose');
const InterviewAttempt = require('../models/InterviewAttempt');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const { evaluateAnswer } = require('../services/gemini');
const { generateResumeAwareQuestions } = require('../services/resumeInterviewHelper');
const { transcribeAudio } = require('../services/whisperService');
const { generateFollowUp } = require('../services/followUpService');

async function validateAndLoadAttempt(req) {
  const { attemptId, question, answer, jobRole } = req.body;

  if (
    typeof question !== 'string' || !question.trim() ||
    typeof answer !== 'string' || !answer.trim() ||
    typeof jobRole !== 'string' || !jobRole.trim()
  ) {
    return { status: 400, error: 'Question, answer, and job role are required' };
  }

  if (attemptId && !mongoose.Types.ObjectId.isValid(attemptId)) {
    return { status: 400, error: 'Invalid interview attempt ID' };
  }

  let attempt = null;
  if (attemptId) {
    attempt = await InterviewAttempt.findOne({ _id: attemptId, userId: req.userId });
    if (!attempt) {
      return { status: 404, error: 'Interview session not found' };
    }
  }

  return { attempt };
}

async function persistAttemptEvaluation(attempt, { question, answer, difficulty }, result) {
  if (!attempt) return;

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
    const check = await validateAndLoadAttempt(req);
    if (check.error) {
      return res.status(check.status).json({ error: check.error });
    }

    const { question, answer, jobRole, difficulty } = req.body;
    const result = await evaluateAnswer(question, answer, jobRole, difficulty);
    await persistAttemptEvaluation(check.attempt, { question, answer, difficulty }, result);

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to evaluate answer: ' + error.message });
  }
};

exports.evaluateAnswerStream = async (req, res) => {
  try {
    const check = await validateAndLoadAttempt(req);
    if (check.error) {
      return res.status(check.status).json({ error: check.error });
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
      const { question, answer, jobRole, difficulty } = req.body;
      const result = await evaluateAnswer(
        question,
        answer,
        jobRole,
        difficulty,
        (token) => sendEvent({ type: 'token', token })
      );
      await persistAttemptEvaluation(check.attempt, { question, answer, difficulty }, result);
      sendEvent({ type: 'done', result });
    } catch (error) {
      sendEvent({ type: 'error', error: 'Failed to evaluate answer: ' + error.message });
    } finally {
      if (!clientClosed) {
        res.end();
      }
    }
  } catch (error) {
    if (!res.headersSent) {
      res.status(500).json({ error: 'Failed to evaluate answer: ' + error.message });
    }
  }
};

exports.followUpQuestion = async (req, res) => {
  try {
    const { question, answer, feedback, jobRole } = req.body;

    if (typeof question !== 'string' || !question.trim() || typeof answer !== 'string' || !answer.trim()) {
      return res.status(400).json({ error: 'Question and answer are required' });
    }

    const result = await generateFollowUp(
      question,
      answer,
      typeof feedback === 'string' ? feedback : '',
      typeof jobRole === 'string' ? jobRole : ''
    );
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate follow-up question: ' + error.message });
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
