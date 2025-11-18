const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Get user profile
router.get('/profile', async (req, res) => {
  try {
    // For demo purposes, return a sample profile
    const profile = {
      username: 'demo-user',
      email: 'demo@neuracare.com',
      profile: {
        age: 28,
        weight: 70,
        height: 175,
        gender: 'male',
        activityLevel: 'moderate'
      },
      healthData: {
        allergies: ['Peanuts'],
        conditions: [],
        medications: []
      }
    };

    res.json(profile);
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Update user profile
router.put('/profile', async (req, res) => {
  try {
    const updates = req.body;
    
    res.json({
      success: true,
      message: 'Profile updated successfully',
      profile: updates
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Get dashboard data
router.get('/dashboard', async (req, res) => {
  try {
    const dashboardData = {
      todayStats: {
        steps: 7234,
        calories: 1650,
        water: 6,
        sleep: 7.5,
        exercise: 25
      },
      weeklyProgress: {
        stepsGoal: 70000,
        stepsCompleted: 48500,
        caloriesGoal: 14000,
        caloriesConsumed: 11200,
        workoutsGoal: 5,
        workoutsCompleted: 3
      },
      recentActivities: [
        { type: 'meal', description: 'Logged breakfast', time: '2 hours ago' },
        { type: 'challenge', description: 'Completed water challenge', time: '4 hours ago' },
        { type: 'mood', description: 'Logged mood: Happy', time: '6 hours ago' }
      ],
      upcomingReminders: [
        { type: 'medication', description: 'Take Vitamin D', time: '2:00 PM' },
        { type: 'water', description: 'Drink water', time: '3:00 PM' },
        { type: 'exercise', description: 'Evening workout', time: '6:00 PM' }
      ]
    };

    res.json(dashboardData);
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

module.exports = router;
