const mongoose = require('mongoose');

const detectionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  url: {
    type: String,
    required: true
  },
  result: {
    type: String,
    enum: ['Legitimate', 'Phishing'],
    required: true
  },
  isSafe: {
    type: Boolean,
    required: true
  },
  confidence: {
    type: Number,
    required: true
  },
  phishingProbability: {
    type: Number,
    required: true
  },
  riskLevel: {
    type: String,
    enum: ['Safe', 'Low', 'Medium', 'High'],
    required: true
  },
  keyFeatures: {
    hasHttps: Boolean,
    hasIpAddress: Boolean,
    brandHijack: Boolean,
    suspiciousExtension: Boolean,
    multipleSubdomains: Boolean
  },
  userFeedback: {
    type: String,
    enum: ['correct', 'incorrect', null],
    default: null
  },
  scannedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Detection', detectionSchema);
