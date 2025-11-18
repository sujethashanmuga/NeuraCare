const express = require('express');
const router = express.Router();
const DietEntry = require('../models/DietEntry');

// Generate personalized diet plan
router.post('/plan', async (req, res) => {
  try {
    const { age, weight, height, gender, activityLevel, goal, dietaryRestrictions } = req.body;

    if (!weight || !height || !age) {
      return res.status(400).json({ error: 'Please provide weight, height, and age' });
    }

    const dietPlan = generateDietPlan(age, weight, height, gender, activityLevel, goal, dietaryRestrictions);
    
    res.json(dietPlan);
  } catch (error) {
    console.error('Diet plan error:', error);
    res.status(500).json({ error: 'Failed to generate diet plan' });
  }
});

// Log meal
router.post('/log', async (req, res) => {
  try {
    const { mealType, foodItems } = req.body;

    if (!mealType || !foodItems || foodItems.length === 0) {
      return res.status(400).json({ error: 'Please provide meal type and food items' });
    }

    // Calculate totals
    const totals = foodItems.reduce((acc, item) => ({
      calories: acc.calories + (item.calories || 0),
      protein: acc.protein + (item.protein || 0),
      carbs: acc.carbs + (item.carbs || 0),
      fat: acc.fat + (item.fat || 0)
    }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

    const dietEntry = new DietEntry({
      mealType,
      foodItems,
      totalCalories: totals.calories,
      totalProtein: totals.protein,
      totalCarbs: totals.carbs,
      totalFat: totals.fat
    });

    await dietEntry.save();
    
    res.json({
      success: true,
      entry: dietEntry,
      message: 'Meal logged successfully'
    });
  } catch (error) {
    console.error('Meal log error:', error);
    res.status(500).json({ error: 'Failed to log meal' });
  }
});

// Get daily nutrition summary
router.get('/summary', async (req, res) => {
  try {
    const date = req.query.date ? new Date(req.query.date) : new Date();
    const startOfDay = new Date(date.setHours(0, 0, 0, 0));
    const endOfDay = new Date(date.setHours(23, 59, 59, 999));

    const entries = await DietEntry.find({
      date: { $gte: startOfDay, $lte: endOfDay }
    });

    const summary = entries.reduce((acc, entry) => ({
      totalCalories: acc.totalCalories + entry.totalCalories,
      totalProtein: acc.totalProtein + entry.totalProtein,
      totalCarbs: acc.totalCarbs + entry.totalCarbs,
      totalFat: acc.totalFat + entry.totalFat,
      meals: acc.meals + 1
    }), { totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFat: 0, meals: 0 });

    res.json({
      date: startOfDay,
      summary,
      entries
    });
  } catch (error) {
    console.error('Summary error:', error);
    res.status(500).json({ error: 'Failed to fetch summary' });
  }
});

// Search food nutrition
router.get('/search', async (req, res) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({ error: 'Please provide a search query' });
    }

    const results = searchFoodDatabase(query);
    res.json(results);
  } catch (error) {
    console.error('Food search error:', error);
    res.status(500).json({ error: 'Failed to search food' });
  }
});

// Generate diet plan based on user parameters
function generateDietPlan(age, weight, height, gender, activityLevel, goal, dietaryRestrictions) {
  // Calculate BMR (Basal Metabolic Rate) using Mifflin-St Jeor Equation
  let bmr;
  if (gender === 'male') {
    bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    bmr = 10 * weight + 6.25 * height - 5 * age - 161;
  }

  // Activity multipliers
  const activityMultipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    veryActive: 1.9
  };

  const tdee = bmr * (activityMultipliers[activityLevel] || 1.2);

  // Adjust calories based on goal
  let targetCalories = tdee;
  if (goal === 'lose') {
    targetCalories = tdee - 500; // 500 calorie deficit
  } else if (goal === 'gain') {
    targetCalories = tdee + 300; // 300 calorie surplus
  }

  // Macronutrient distribution
  const protein = Math.round((targetCalories * 0.30) / 4); // 30% protein
  const carbs = Math.round((targetCalories * 0.40) / 4); // 40% carbs
  const fat = Math.round((targetCalories * 0.30) / 9); // 30% fat

  // Sample meal plan
  const mealPlan = {
    breakfast: [
      { name: 'Oatmeal with berries', calories: 300, protein: 10, carbs: 54, fat: 6 },
      { name: 'Greek yogurt', calories: 150, protein: 15, carbs: 12, fat: 4 },
      { name: 'Banana', calories: 105, protein: 1, carbs: 27, fat: 0 }
    ],
    lunch: [
      { name: 'Grilled chicken breast', calories: 250, protein: 45, carbs: 0, fat: 6 },
      { name: 'Brown rice', calories: 215, protein: 5, carbs: 45, fat: 2 },
      { name: 'Mixed vegetables', calories: 80, protein: 3, carbs: 15, fat: 1 }
    ],
    dinner: [
      { name: 'Salmon fillet', calories: 280, protein: 40, carbs: 0, fat: 13 },
      { name: 'Sweet potato', calories: 180, protein: 4, carbs: 41, fat: 0 },
      { name: 'Steamed broccoli', calories: 55, protein: 4, carbs: 11, fat: 1 }
    ],
    snacks: [
      { name: 'Almonds (1 oz)', calories: 160, protein: 6, carbs: 6, fat: 14 },
      { name: 'Apple', calories: 95, protein: 0, carbs: 25, fat: 0 }
    ]
  };

  return {
    targetCalories: Math.round(targetCalories),
    macros: {
      protein: `${protein}g`,
      carbs: `${carbs}g`,
      fat: `${fat}g`
    },
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    mealPlan,
    recommendations: [
      'Drink at least 8 glasses of water daily',
      'Eat 5-6 small meals throughout the day',
      'Include a variety of colorful vegetables',
      'Choose whole grains over refined grains',
      'Limit processed foods and added sugars'
    ],
    tips: [
      'Meal prep on Sundays for the week ahead',
      'Keep healthy snacks readily available',
      'Track your meals to stay accountable',
      'Listen to your hunger cues'
    ]
  };
}

// Food database search (Demo version)
function searchFoodDatabase(query) {
  const foodDatabase = [
    { name: 'Chicken Breast', calories: 165, protein: 31, carbs: 0, fat: 3.6, serving: '100g' },
    { name: 'Brown Rice', calories: 112, protein: 2.6, carbs: 24, fat: 0.9, serving: '100g' },
    { name: 'Broccoli', calories: 34, protein: 2.8, carbs: 7, fat: 0.4, serving: '100g' },
    { name: 'Salmon', calories: 208, protein: 20, carbs: 0, fat: 13, serving: '100g' },
    { name: 'Eggs', calories: 155, protein: 13, carbs: 1.1, fat: 11, serving: '100g' },
    { name: 'Oatmeal', calories: 389, protein: 17, carbs: 66, fat: 7, serving: '100g' },
    { name: 'Banana', calories: 89, protein: 1.1, carbs: 23, fat: 0.3, serving: '100g' },
    { name: 'Greek Yogurt', calories: 59, protein: 10, carbs: 3.6, fat: 0.4, serving: '100g' },
    { name: 'Almonds', calories: 579, protein: 21, carbs: 22, fat: 50, serving: '100g' },
    { name: 'Sweet Potato', calories: 86, protein: 1.6, carbs: 20, fat: 0.1, serving: '100g' },
    { name: 'Avocado', calories: 160, protein: 2, carbs: 9, fat: 15, serving: '100g' },
    { name: 'Spinach', calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4, serving: '100g' }
  ];

  const queryLower = query.toLowerCase();
  return foodDatabase.filter(food => 
    food.name.toLowerCase().includes(queryLower)
  );
}

module.exports = router;
