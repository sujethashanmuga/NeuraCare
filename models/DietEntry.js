const mongoose = require('mongoose');

const dietEntrySchema = new mongoose.Schema({
  userId: {
    type: String,
    default: 'demo-user'
  },
  mealType: {
    type: String,
    enum: ['breakfast', 'lunch', 'dinner', 'snack'],
    required: true
  },
  foodItems: [{
    name: String,
    calories: Number,
    protein: Number,
    carbs: Number,
    fat: Number,
    quantity: String
  }],
  totalCalories: Number,
  totalProtein: Number,
  totalCarbs: Number,
  totalFat: Number,
  imageUrl: String,
  date: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('DietEntry', dietEntrySchema);
