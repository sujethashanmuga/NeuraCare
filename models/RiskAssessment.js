const mongoose = require('mongoose');

const riskAssessmentSchema = new mongoose.Schema({
  userId: {
    type: String,
    default: 'demo-user',
    required: true
  },
  riskScore: {
    type: Number,
    min: 0,
    max: 100,
    required: true
  },
  riskLevel: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
    required: true
  },
  riskFactors: [{
    category: String,
    factor: String,
    weight: Number,
    score: Number,
    description: String,
    severity: String
  }],
  recommendations: [{
    priority: String,
    action: String,
    category: String,
    urgency: String
  }],
  healthTrends: {
    overall: {
      trend: String, // 'improving', 'stable', 'declining'
      change: Number, // percentage change
      period: String // '7 days', '30 days', etc.
    },
    categories: {
      physical: { trend: String, score: Number },
      mental: { trend: String, score: Number },
      nutritional: { trend: String, score: Number },
      medication: { trend: String, score: Number }
    }
  },
  vitals: {
    heartRate: Number,
    bloodPressure: { systolic: Number, diastolic: Number },
    temperature: Number,
    oxygenSaturation: Number,
    weight: Number,
    sleepHours: Number,
    stressLevel: Number
  },
  alerts: [{
    type: {
      type: String,
      required: true
    },
    severity: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      required: true
    },
    message: {
      type: String,
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    acknowledged: {
      type: Boolean,
      default: false
    }
  }],
  dataSources: {
    symptoms: { lastUpdate: Date, dataPoints: Number },
    mood: { lastUpdate: Date, dataPoints: Number },
    diet: { lastUpdate: Date, dataPoints: Number },
    medications: { lastUpdate: Date, dataPoints: Number },
    activity: { lastUpdate: Date, dataPoints: Number }
  },
  nextAssessment: Date,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient queries
riskAssessmentSchema.index({ userId: 1, createdAt: -1 });
riskAssessmentSchema.index({ userId: 1, riskScore: -1 });

module.exports = mongoose.model('RiskAssessment', riskAssessmentSchema);
