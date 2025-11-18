const mongoose = require('mongoose');

const moodEntrySchema = new mongoose.Schema({
  userId: {
    type: String,
    default: 'demo-user'
  },
  mood: {
    type: String,
    required: true,
    enum: ['happy', 'sad', 'anxious', 'stressed', 'calm', 'excited', 'tired', 'angry']
  },
  intensity: {
    type: Number,
    min: 1,
    max: 10,
    required: true
  },
  notes: String,
  activities: [String],
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('MoodEntry', moodEntrySchema);
