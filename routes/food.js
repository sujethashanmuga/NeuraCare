const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for food image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/food';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error('Only image files (JPEG, PNG) are allowed'));
    }
  }
});

// Recognize food from image
router.post('/recognize', upload.single('foodImage'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a food image' });
    }

    const imageUrl = `/uploads/food/${req.file.filename}`;
    
    // Simulate AI food recognition (In production, use TensorFlow.js or Hugging Face)
    const recognitionResult = simulateFoodRecognition(req.file.filename);
    
    res.json({
      success: true,
      imageUrl,
      ...recognitionResult
    });
  } catch (error) {
    console.error('Food recognition error:', error);
    res.status(500).json({ error: 'Failed to recognize food' });
  }
});

// Estimate nutrition from food description
router.post('/estimate', async (req, res) => {
  try {
    const { foodName, quantity } = req.body;

    if (!foodName) {
      return res.status(400).json({ error: 'Please provide food name' });
    }

    const nutrition = estimateNutrition(foodName, quantity);
    
    res.json(nutrition);
  } catch (error) {
    console.error('Nutrition estimation error:', error);
    res.status(500).json({ error: 'Failed to estimate nutrition' });
  }
});

// Simulate AI food recognition (Demo version)
function simulateFoodRecognition(filename) {
  // In production, this would use TensorFlow.js or a Hugging Face model
  // For demo, we'll return sample recognized foods
  
  const sampleFoods = [
    {
      name: 'Grilled Chicken Salad',
      confidence: 0.92,
      ingredients: ['Chicken breast', 'Lettuce', 'Tomatoes', 'Cucumbers', 'Olive oil'],
      nutrition: {
        calories: 320,
        protein: 35,
        carbs: 12,
        fat: 15,
        fiber: 4
      }
    },
    {
      name: 'Chicken Caesar Salad',
      confidence: 0.85,
      ingredients: ['Chicken', 'Romaine lettuce', 'Parmesan', 'Croutons', 'Caesar dressing'],
      nutrition: {
        calories: 380,
        protein: 32,
        carbs: 18,
        fat: 20,
        fiber: 3
      }
    }
  ];

  const alternatives = [
    {
      name: 'Mixed Green Salad',
      confidence: 0.78,
      nutrition: {
        calories: 180,
        protein: 8,
        carbs: 15,
        fat: 10,
        fiber: 5
      }
    }
  ];

  return {
    recognizedFood: sampleFoods[0],
    alternatives: alternatives,
    servingSize: '1 plate (approximately 350g)',
    timestamp: new Date().toISOString()
  };
}

// Estimate nutrition based on food name
function estimateNutrition(foodName, quantity = '100g') {
  const nutritionDatabase = {
    'pizza': { calories: 266, protein: 11, carbs: 33, fat: 10, fiber: 2 },
    'burger': { calories: 295, protein: 17, carbs: 28, fat: 14, fiber: 2 },
    'pasta': { calories: 158, protein: 6, carbs: 31, fat: 1, fiber: 2 },
    'salad': { calories: 150, protein: 8, carbs: 12, fat: 9, fiber: 4 },
    'sandwich': { calories: 250, protein: 15, carbs: 30, fat: 8, fiber: 3 },
    'rice': { calories: 130, protein: 2.7, carbs: 28, fat: 0.3, fiber: 0.4 },
    'chicken': { calories: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0 },
    'fish': { calories: 206, protein: 22, carbs: 0, fat: 12, fiber: 0 },
    'vegetables': { calories: 65, protein: 3, carbs: 13, fat: 0.5, fiber: 4 },
    'fruit': { calories: 52, protein: 0.5, carbs: 14, fat: 0.2, fiber: 2 },
    'bread': { calories: 265, protein: 9, carbs: 49, fat: 3.2, fiber: 2.7 },
    'cheese': { calories: 402, protein: 25, carbs: 1.3, fat: 33, fiber: 0 },
    'yogurt': { calories: 59, protein: 10, carbs: 3.6, fat: 0.4, fiber: 0 },
    'milk': { calories: 42, protein: 3.4, carbs: 5, fat: 1, fiber: 0 },
    'egg': { calories: 155, protein: 13, carbs: 1.1, fat: 11, fiber: 0 }
  };

  const foodLower = foodName.toLowerCase();
  let nutrition = null;

  // Find matching food
  for (const [key, value] of Object.entries(nutritionDatabase)) {
    if (foodLower.includes(key)) {
      nutrition = { ...value };
      break;
    }
  }

  // Default if not found
  if (!nutrition) {
    nutrition = { calories: 200, protein: 10, carbs: 25, fat: 8, fiber: 2 };
  }

  return {
    foodName,
    quantity,
    nutrition,
    healthScore: calculateHealthScore(nutrition),
    recommendations: generateRecommendations(nutrition),
    alternatives: [
      'For a healthier option, try grilled instead of fried',
      'Add more vegetables to increase fiber',
      'Choose whole grain options when available'
    ]
  };
}

// Calculate health score based on nutrition
function calculateHealthScore(nutrition) {
  let score = 70; // Base score

  // Adjust based on macros
  if (nutrition.protein > 15) score += 10;
  if (nutrition.fiber > 3) score += 10;
  if (nutrition.fat < 10) score += 5;
  if (nutrition.calories < 300) score += 5;

  return Math.min(score, 100);
}

// Generate recommendations based on nutrition
function generateRecommendations(nutrition) {
  const recommendations = [];

  if (nutrition.protein < 10) {
    recommendations.push('Consider adding more protein sources like chicken, fish, or legumes');
  }
  if (nutrition.fiber < 3) {
    recommendations.push('Increase fiber intake with vegetables, fruits, or whole grains');
  }
  if (nutrition.fat > 20) {
    recommendations.push('Try to reduce fat content by choosing leaner cooking methods');
  }
  if (nutrition.calories > 400) {
    recommendations.push('Consider portion control or splitting this meal');
  }

  if (recommendations.length === 0) {
    recommendations.push('This is a well-balanced meal! Keep up the good work.');
  }

  return recommendations;
}

// Get nutrition trends
router.get('/trends', async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 7;
    
    // In production, this would query actual data
    const trends = {
      averageCalories: 1850,
      averageProtein: 85,
      averageCarbs: 210,
      averageFat: 65,
      healthScore: 78,
      topFoods: [
        { name: 'Chicken', count: 12 },
        { name: 'Rice', count: 10 },
        { name: 'Vegetables', count: 15 }
      ]
    };

    res.json(trends);
  } catch (error) {
    console.error('Trends error:', error);
    res.status(500).json({ error: 'Failed to fetch trends' });
  }
});

module.exports = router;
