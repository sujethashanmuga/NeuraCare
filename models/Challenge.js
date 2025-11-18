const mongoose = require('mongoose');

const challengeSchema = new mongoose.Schema({
  userId: {
    type: String,
    default: 'demo-user'
  },
  challengeType: {
    type: String,
    required: true,
    enum: ['steps', 'water', 'meditation', 'sleep', 'exercise', 'nutrition']
  },
  title: String,
  description: String,
  goal: Number,
  progress: {
    type: Number,
    default: 0
  },
  streak: {
    type: Number,
    default: 0
  },
  completed: {
    type: Boolean,
    default: false
  },
  badge: String,
  points: {
    type: Number,
    default: 0
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  endDate: Date,
  lastUpdated: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Challenge', challengeSchema);
