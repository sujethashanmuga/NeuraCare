const express = require('express');
const router = express.Router();
const Challenge = require('../models/Challenge');

// Get all challenges
router.get('/list', async (req, res) => {
  try {
    const challenges = await Challenge.find().sort({ createdAt: -1 });
    res.json(challenges);
  } catch (error) {
    console.error('Challenge list error:', error);
    res.status(500).json({ error: 'Failed to fetch challenges' });
  }
});

// Create new challenge
router.post('/create', async (req, res) => {
  try {
    const { challengeType, title, description, goal } = req.body;

    if (!challengeType || !goal) {
      return res.status(400).json({ error: 'Challenge type and goal are required' });
    }

    const challenge = new Challenge({
      challengeType,
      title: title || getDefaultTitle(challengeType),
      description: description || getDefaultDescription(challengeType),
      goal,
      badge: getBadgeForChallenge(challengeType)
    });

    await challenge.save();
    
    res.json({
      success: true,
      challenge,
      message: 'Challenge created successfully!'
    });
  } catch (error) {
    console.error('Challenge creation error:', error);
    res.status(500).json({ error: 'Failed to create challenge' });
  }
});

// Update challenge progress
router.put('/:id/progress', async (req, res) => {
  try {
    const { progress } = req.body;
    const challenge = await Challenge.findById(req.params.id);

    if (!challenge) {
      return res.status(404).json({ error: 'Challenge not found' });
    }

    const oldProgress = challenge.progress;
    challenge.progress = progress;
    challenge.lastUpdated = new Date();

    // Update streak
    const today = new Date().toDateString();
    const lastUpdate = new Date(challenge.lastUpdated).toDateString();
    
    if (today !== lastUpdate && progress > oldProgress) {
      challenge.streak += 1;
    }

    // Check if completed
    if (progress >= challenge.goal && !challenge.completed) {
      challenge.completed = true;
      challenge.points += calculatePoints(challenge.challengeType, challenge.goal);
    }

    await challenge.save();

    res.json({
      success: true,
      challenge,
      confetti: challenge.completed && !oldProgress >= challenge.goal,
      message: challenge.completed ? '🎉 Challenge completed! You earned a badge!' : 'Progress updated!'
    });
  } catch (error) {
    console.error('Progress update error:', error);
    res.status(500).json({ error: 'Failed to update progress' });
  }
});

// Get user stats
router.get('/stats', async (req, res) => {
  try {
    const challenges = await Challenge.find();
    
    const stats = {
      totalChallenges: challenges.length,
      completedChallenges: challenges.filter(c => c.completed).length,
      activeChallenges: challenges.filter(c => !c.completed).length,
      totalPoints: challenges.reduce((sum, c) => sum + c.points, 0),
      longestStreak: Math.max(...challenges.map(c => c.streak), 0),
      badges: challenges.filter(c => c.completed).map(c => c.badge)
    };

    res.json(stats);
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// Get leaderboard
router.get('/leaderboard', async (req, res) => {
  try {
    // In production, this would aggregate data from multiple users
    const leaderboard = [
      { rank: 1, username: 'HealthHero', points: 2450, badges: 12, streak: 45 },
      { rank: 2, username: 'FitnessFan', points: 2180, badges: 10, streak: 38 },
      { rank: 3, username: 'WellnessWarrior', points: 1920, badges: 9, streak: 32 },
      { rank: 4, username: 'You', points: 1650, badges: 7, streak: 28, isCurrentUser: true },
      { rank: 5, username: 'HealthyHabits', points: 1420, badges: 6, streak: 24 }
    ];

    res.json(leaderboard);
  } catch (error) {
    console.error('Leaderboard error:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

// Delete challenge
router.delete('/:id', async (req, res) => {
  try {
    const challenge = await Challenge.findByIdAndDelete(req.params.id);
    
    if (!challenge) {
      return res.status(404).json({ error: 'Challenge not found' });
    }

    res.json({
      success: true,
      message: 'Challenge deleted successfully'
    });
  } catch (error) {
    console.error('Challenge deletion error:', error);
    res.status(500).json({ error: 'Failed to delete challenge' });
  }
});

// Helper functions
function getDefaultTitle(challengeType) {
  const titles = {
    steps: '10,000 Steps Daily',
    water: 'Hydration Hero',
    meditation: 'Mindful Minutes',
    sleep: 'Sleep Champion',
    exercise: 'Workout Warrior',
    nutrition: 'Healthy Eating'
  };
  return titles[challengeType] || 'Health Challenge';
}

function getDefaultDescription(challengeType) {
  const descriptions = {
    steps: 'Walk 10,000 steps every day for a week',
    water: 'Drink 8 glasses of water daily',
    meditation: 'Meditate for 10 minutes each day',
    sleep: 'Get 8 hours of sleep every night',
    exercise: 'Complete 30 minutes of exercise daily',
    nutrition: 'Eat 5 servings of fruits and vegetables'
  };
  return descriptions[challengeType] || 'Complete your health goal';
}

function getBadgeForChallenge(challengeType) {
  const badges = {
    steps: '🚶 Step Master',
    water: '💧 Hydration Hero',
    meditation: '🧘 Zen Master',
    sleep: '😴 Sleep Champion',
    exercise: '💪 Fitness Pro',
    nutrition: '🥗 Nutrition Expert'
  };
  return badges[challengeType] || '⭐ Health Star';
}

function calculatePoints(challengeType, goal) {
  const basePoints = {
    steps: 100,
    water: 80,
    meditation: 120,
    sleep: 90,
    exercise: 150,
    nutrition: 110
  };
  return basePoints[challengeType] || 100;
}

module.exports = router;
