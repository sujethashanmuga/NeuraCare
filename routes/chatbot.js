const express = require('express');
const router = express.Router();
const MoodEntry = require('../models/MoodEntry');

// Mental Health Chatbot
router.post('/chat', async (req, res) => {
  try {
    const { message, mood, context } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const response = generateChatbotResponse(message, mood, context);
    
    res.json(response);
  } catch (error) {
    console.error('Chatbot error:', error);
    res.status(500).json({ error: 'Failed to process message' });
  }
});

// Save mood entry
router.post('/mood', async (req, res) => {
  try {
    const { mood, intensity, notes, activities } = req.body;

    const moodEntry = new MoodEntry({
      mood,
      intensity,
      notes,
      activities
    });

    await moodEntry.save();
    res.json({ success: true, entry: moodEntry });
  } catch (error) {
    console.error('Mood entry error:', error);
    res.status(500).json({ error: 'Failed to save mood entry' });
  }
});

// Get mood history
router.get('/mood/history', async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 7;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const moodHistory = await MoodEntry.find({
      timestamp: { $gte: startDate }
    }).sort({ timestamp: -1 });

    res.json(moodHistory);
  } catch (error) {
    console.error('Mood history error:', error);
    res.status(500).json({ error: 'Failed to fetch mood history' });
  }
});

// Generate chatbot response (NLP-based logic)
function generateChatbotResponse(message, mood, context) {
  const messageLower = message.toLowerCase();
  
  // Sentiment analysis
  const positiveWords = ['happy', 'good', 'great', 'wonderful', 'excited', 'joy', 'love', 'better'];
  const negativeWords = ['sad', 'depressed', 'anxious', 'worried', 'stressed', 'angry', 'upset', 'bad', 'terrible'];
  const helpWords = ['help', 'advice', 'what should', 'how can', 'need', 'support'];

  let sentiment = 'neutral';
  if (positiveWords.some(word => messageLower.includes(word))) {
    sentiment = 'positive';
  } else if (negativeWords.some(word => messageLower.includes(word))) {
    sentiment = 'negative';
  }

  // Response generation based on context
  let response = '';
  let suggestions = [];

  if (messageLower.includes('anxious') || messageLower.includes('anxiety')) {
    response = "I hear that you're feeling anxious. Anxiety is a common experience, and there are ways to manage it. Would you like to try a breathing exercise or talk about what's making you feel this way?";
    suggestions = [
      'Try the 4-7-8 breathing technique',
      'Practice progressive muscle relaxation',
      'Go for a short walk',
      'Write down your thoughts'
    ];
  } else if (messageLower.includes('sad') || messageLower.includes('depressed')) {
    response = "I'm sorry you're feeling down. It's important to acknowledge these feelings. Remember that it's okay to not be okay sometimes. What activities usually help lift your mood?";
    suggestions = [
      'Connect with a friend or loved one',
      'Engage in a hobby you enjoy',
      'Practice self-compassion',
      'Consider speaking with a professional'
    ];
  } else if (messageLower.includes('stress') || messageLower.includes('overwhelmed')) {
    response = "Feeling stressed or overwhelmed can be challenging. Let's work on breaking things down into manageable steps. What's the main source of your stress right now?";
    suggestions = [
      'Make a priority list',
      'Take regular breaks',
      'Practice mindfulness meditation',
      'Delegate tasks when possible'
    ];
  } else if (messageLower.includes('sleep') || messageLower.includes('insomnia')) {
    response = "Sleep is crucial for mental health. Let's explore some strategies to improve your sleep quality. Have you tried establishing a bedtime routine?";
    suggestions = [
      'Maintain a consistent sleep schedule',
      'Avoid screens 1 hour before bed',
      'Create a relaxing bedtime routine',
      'Keep your bedroom cool and dark'
    ];
  } else if (messageLower.includes('lonely') || messageLower.includes('alone')) {
    response = "Feeling lonely is a valid emotion. Connection is important for our wellbeing. There are ways to build meaningful connections, even when it feels difficult.";
    suggestions = [
      'Reach out to an old friend',
      'Join a community group or class',
      'Volunteer for a cause you care about',
      'Try online communities with shared interests'
    ];
  } else if (sentiment === 'positive') {
    response = "That's wonderful to hear! It's great that you're experiencing positive emotions. Keep nurturing the activities and relationships that bring you joy.";
    suggestions = [
      'Journal about what made you happy',
      'Share your positivity with others',
      'Practice gratitude',
      'Celebrate your wins'
    ];
  } else if (helpWords.some(word => messageLower.includes(word))) {
    response = "I'm here to support you. Can you tell me more about what you're going through? Sometimes just talking about it can help clarify things.";
    suggestions = [
      'Describe your current feelings',
      'Share what triggered this',
      'Talk about your support system',
      'Explore coping strategies'
    ];
  } else {
    response = "Thank you for sharing that with me. I'm here to listen and support you. How are you feeling right now, and what would be most helpful for you?";
    suggestions = [
      'Tell me more about your day',
      'Share your current mood',
      'Discuss any challenges',
      'Explore relaxation techniques'
    ];
  }

  return {
    response,
    suggestions,
    sentiment,
    resources: [
      {
        title: 'Crisis Helpline',
        description: 'If you\'re in crisis, please call: 988 (US) or your local emergency number',
        urgent: true
      },
      {
        title: 'Breathing Exercise',
        description: 'Try the 4-7-8 technique: Breathe in for 4, hold for 7, exhale for 8',
        urgent: false
      },
      {
        title: 'Mindfulness App',
        description: 'Consider using free apps like Insight Timer or Headspace',
        urgent: false
      }
    ],
    timestamp: new Date().toISOString()
  };
}

module.exports = router;
