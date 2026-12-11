const mongoose = require('mongoose');

const resumeAnalysisSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fileName: {
    type: String,
    required: true
  },
  targetRole: {
    type: String,
    default: ''
  },
  score: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  atsScore: {
    type: Number,
    min: 0,
    max: 100
  },
  atsBreakdown: {
    type: mongoose.Schema.Types.Mixed
  },
  summary: {
    type: String,
    default: ''
  },
  strengths: [{
    type: String
  }],
  weaknesses: [{
    type: String
  }],
  suggestions: [{
    type: String
  }],
  jdMatch: {
    type: mongoose.Schema.Types.Mixed
  },
  shareToken: {
    type: String,
    unique: true,
    sparse: true
  },
  isShared: {
    type: Boolean,
    default: false
  },
  rawText: {
    type: String
  }
}, {
  timestamps: true
});

resumeAnalysisSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('ResumeAnalysis', resumeAnalysisSchema);
