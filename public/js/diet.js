// Diet Planner functionality
const API_URL = 'http://localhost:3000/api';

let calorieChart = null;
let selectedFoods = [];
let userCountry = 'US'; // Default country

// Get user country from stored data
function getUserCountry() {
    const userData = localStorage.getItem('neuracare_user') || sessionStorage.getItem('neuracare_user');
    if (userData) {
        const user = JSON.parse(userData);
        userCountry = user.country || 'US';
    }
    return userCountry;
}

// Update form units based on country
function updateDietFormUnits() {
    const country = getUserCountry();
    const units = getUnitsConfig(country);
    
    // Update weight label and placeholder
    const weightLabel = document.querySelector('label[for="weight"]');
    const weightInput = document.getElementById('weight');
    
    if (weightLabel && units.weight === 'lb') {
        weightLabel.innerHTML = weightLabel.innerHTML.replace('(kg)', `(${units.weight})`);
        if (weightInput) {
            weightInput.placeholder = `Weight in ${units.weight}`;
            weightInput.setAttribute('data-unit', units.weight);
        }
    }
    
    // Update height label and placeholder
    const heightLabel = document.querySelector('label[for="height"]');
    const heightInput = document.getElementById('height');
    
    if (heightLabel && units.height === 'ft') {
        heightLabel.innerHTML = heightLabel.innerHTML.replace('(cm)', `(${units.height})`);
        if (heightInput) {
            heightInput.placeholder = `Height in ${units.height}`;
            heightInput.setAttribute('data-unit', units.height);
        }
    }
}

// Mobile menu toggle
document.querySelector('.nav-toggle')?.addEventListener('click', () => {
    document.querySelector('.nav-menu').classList.toggle('active');
});

// Generate diet plan
document.getElementById('dietPlanForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    userCountry = getUserCountry();
    const countryConfig = getCountryConfig(userCountry);
    const units = getUnitsConfig(userCountry);
    
    // Get form values and convert to metric if needed
    let weight = parseFloat(document.getElementById('weight').value);
    let height = parseInt(document.getElementById('height').value);
    
    // Convert to metric units for calculations
    if (units.weight === 'lb') {
        weight = convertWeight(weight, 'lb', 'kg');
    }
    if (units.height === 'ft') {
        height = convertHeight(height, 'ft', 'cm');
    }
    
    const formData = {
        age: parseInt(document.getElementById('age').value),
        weight: weight, // Now in kg
        height: height, // Now in cm
        gender: document.getElementById('gender').value,
        activityLevel: document.getElementById('activityLevel').value,
        goal: document.getElementById('goal').value,
        country: userCountry,
        localFoods: getLocalFoods(userCountry),
        popularDishes: getPopularDishes(userCountry),
        originalUnits: units // Store original units for display
    };
    
    try {
        const response = await fetch(`${API_URL}/diet/plan`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        displayDietPlan(data);
    } catch (error) {
        console.error('Error generating diet plan:', error);
        // Fallback to client-side generation with country-specific foods
        generateLocalDietPlan(formData);
    }
});

function displayDietPlan(plan) {
    const planDiv = document.getElementById('generatedPlan');
    const resultsDiv = document.getElementById('dietPlanResults');
    const countryConfig = getCountryConfig(userCountry);
    
    let html = `
        <div class="fade-in">
            <div style="background: linear-gradient(135deg, var(--primary-color), var(--primary-dark)); color: white; padding: 1.5rem; border-radius: 0.75rem; margin-bottom: 1.5rem;">
                <h3 style="margin-bottom: 1rem;">Your Daily Targets</h3>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem;">
                    <div>
                        <p style="font-size: 2rem; font-weight: bold; margin: 0;">${plan.targetCalories}</p>
                        <p style="opacity: 0.9; margin: 0;">Calories</p>
                    </div>
                    <div>
                        <p style="font-size: 2rem; font-weight: bold; margin: 0;">${plan.macros.protein}</p>
                        <p style="opacity: 0.9; margin: 0;">Protein</p>
                    </div>
                    <div>
                        <p style="font-size: 2rem; font-weight: bold; margin: 0;">${plan.macros.carbs}</p>
                        <p style="opacity: 0.9; margin: 0;">Carbs</p>
                    </div>
                    <div>
                        <p style="font-size: 2rem; font-weight: bold; margin: 0;">${plan.macros.fat}</p>
                        <p style="opacity: 0.9; margin: 0;">Fat</p>
                    </div>
                </div>
                <div style="margin-top: 1rem; font-size: 0.9rem; opacity: 0.9;">
                    <i class="fas fa-globe"></i> Localized for ${countryConfig.name}
                </div>
            </div>
            
            <h3 style="margin-bottom: 1rem;">Sample Meal Plan</h3>
            ${Object.entries(plan.mealPlan).map(([mealType, foods]) => `
                <div style="margin-bottom: 1.5rem;">
                    <h4 style="color: var(--primary-color); text-transform: capitalize; margin-bottom: 0.75rem;">
                        ${mealType}
                    </h4>
                    <div style="background: var(--light-bg); padding: 1rem; border-radius: 0.5rem;">
                        ${foods.map(food => `
                            <div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid var(--border-color);">
                                <span>${food.name}</span>
                                <span style="color: var(--text-secondary);">${food.calories} kcal</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `).join('')}
            
            <h3 style="margin-top: 1.5rem; margin-bottom: 1rem;">Recommendations</h3>
            <ul style="margin-left: 1.5rem;">
                ${plan.recommendations.map(rec => `<li style="margin-bottom: 0.5rem;">${rec}</li>`).join('')}
            </ul>
            
            <h3 style="margin-top: 1.5rem; margin-bottom: 1rem;">Tips</h3>
            <ul style="margin-left: 1.5rem;">
                ${plan.tips.map(tip => `<li style="margin-bottom: 0.5rem;">${tip}</li>`).join('')}
            </ul>
        </div>
    `;
    
    resultsDiv.innerHTML = html;
    planDiv.style.display = 'block';
    
    // Update targets in summary
    document.getElementById('caloriesTarget').textContent = plan.targetCalories;
    document.getElementById('proteinTarget').textContent = plan.macros.protein.replace('g', '');
    document.getElementById('carbsTarget').textContent = plan.macros.carbs.replace('g', '');
    document.getElementById('fatTarget').textContent = plan.macros.fat.replace('g', '');
}

// Fallback client-side diet plan generation with country-specific foods
function generateLocalDietPlan(formData) {
    const countryConfig = getCountryConfig(formData.country);
    const localFoods = formData.localFoods;
    const popularDishes = formData.popularDishes;
    
    // Calculate BMR and TDEE (simplified)
    let bmr;
    if (formData.gender === 'male') {
        bmr = 88.362 + (13.397 * formData.weight) + (4.799 * formData.height) - (5.677 * formData.age);
    } else {
        bmr = 447.593 + (9.247 * formData.weight) + (3.098 * formData.height) - (4.330 * formData.age);
    }
    
    // Activity multipliers
    const activityMultipliers = {
        sedentary: 1.2,
        light: 1.375,
        moderate: 1.55,
        active: 1.725,
        veryActive: 1.9
    };
    
    let tdee = bmr * activityMultipliers[formData.activityLevel];
    
    // Adjust for goals
    if (formData.goal === 'lose') {
        tdee -= 500; // 500 calorie deficit
    } else if (formData.goal === 'gain') {
        tdee += 500; // 500 calorie surplus
    }
    
    // Calculate macros
    const protein = Math.round((formData.weight * 2.2)); // 2.2g per kg
    const fat = Math.round((tdee * 0.25) / 9); // 25% of calories from fat
    const carbs = Math.round((tdee - (protein * 4) - (fat * 9)) / 4); // Remaining calories from carbs
    
    // Generate meal plan with local foods
    const mealPlan = {
        breakfast: [
            { name: localFoods[Math.floor(Math.random() * 5)] + ' with ' + localFoods[Math.floor(Math.random() * 5) + 15], calories: Math.round(tdee * 0.25) },
            { name: localFoods[Math.floor(Math.random() * 5) + 10], calories: Math.round(tdee * 0.1) }
        ],
        lunch: [
            { name: popularDishes[Math.floor(Math.random() * popularDishes.length)], calories: Math.round(tdee * 0.35) },
            { name: localFoods[Math.floor(Math.random() * 5) + 20], calories: Math.round(tdee * 0.1) }
        ],
        dinner: [
            { name: popularDishes[Math.floor(Math.random() * popularDishes.length)], calories: Math.round(tdee * 0.3) },
            { name: localFoods[Math.floor(Math.random() * 5) + 25], calories: Math.round(tdee * 0.05) }
        ],
        snack: [
            { name: localFoods[Math.floor(Math.random() * 10)], calories: Math.round(tdee * 0.1) }
        ]
    };
    
    // Generate recommendations
    const recommendations = [
        `Include local ${countryConfig.name} superfoods in your diet`,
        `Try traditional ${countryConfig.name} dishes for variety`,
        `Seasonal eating: Choose locally available produce`,
        `Stay hydrated with ${Math.round(formData.weight * 35)}ml water daily`
    ];
    
    // Generate tips
    const tips = [
        `Shop at local markets for fresh ${countryConfig.name} produce`,
        `Try meal prepping with local ingredients`,
        `Experiment with traditional ${countryConfig.name} cooking methods`,
        `Balance modern nutrition with local food traditions`
    ];
    
    const plan = {
        targetCalories: Math.round(tdee),
        macros: {
            protein: protein + 'g',
            carbs: carbs + 'g',
            fat: fat + 'g'
        },
        mealPlan,
        recommendations,
        tips
    };
    
    displayDietPlan(plan);
}

// Food search
let searchTimeout;
document.getElementById('foodSearch')?.addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    const query = e.target.value.trim();
    
    if (query.length < 2) {
        document.getElementById('foodSearchResults').innerHTML = '';
        return;
    }
    
    searchTimeout = setTimeout(() => searchFood(query), 300);
});

async function searchFood(query) {
    try {
        // Try API first
        const response = await fetch(`${API_URL}/diet/search?query=${encodeURIComponent(query)}&country=${userCountry}`);
        const results = await response.json();
        
        const resultsDiv = document.getElementById('foodSearchResults');
        
        if (results.length === 0) {
            // Fallback to local food database
            const localResults = searchLocalFoods(query);
            if (localResults.length > 0) {
                resultsDiv.innerHTML = localResults.map(food => `
                    <div class="search-result-item" onclick='addFood(${JSON.stringify(food)})'>
                        <strong>${food.name}</strong>
                        <div style="font-size: 0.9rem; color: var(--text-secondary);">
                            ${food.calories} kcal | P: ${food.protein}g | C: ${food.carbs}g | F: ${food.fat}g
                        </div>
                    </div>
                `).join('');
            } else {
                resultsDiv.innerHTML = '<div class="search-result-item">No results found</div>';
            }
            return;
        }
        
        resultsDiv.innerHTML = results.map(food => `
            <div class="search-result-item" onclick='addFood(${JSON.stringify(food)})'>
                <strong>${food.name}</strong>
                <div style="font-size: 0.9rem; color: var(--text-secondary);">
                    ${food.calories} kcal | P: ${food.protein}g | C: ${food.carbs}g | F: ${food.fat}g
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error searching food:', error);
        // Fallback to local food database
        const localResults = searchLocalFoods(query);
        const resultsDiv = document.getElementById('foodSearchResults');
        
        if (localResults.length > 0) {
            resultsDiv.innerHTML = localResults.map(food => `
                <div class="search-result-item" onclick='addFood(${JSON.stringify(food)})'>
                    <strong>${food.name}</strong>
                    <div style="font-size: 0.9rem; color: var(--text-secondary);">
                        ${food.calories} kcal | P: ${food.protein}g | C: ${food.carbs}g | F: ${food.fat}g
                    </div>
                </div>
            `).join('');
        } else {
            resultsDiv.innerHTML = '<div class="search-result-item">No results found</div>';
        }
    }
}

// Local food database search
function searchLocalFoods(query) {
    const countryConfig = getCountryConfig(userCountry);
    const localFoods = countryConfig.localFoods;
    
    // Simple food nutrition database (simplified)
    const nutritionDB = {
        'Apple': { calories: 52, protein: 0.3, carbs: 14, fat: 0.2 },
        'Banana': { calories: 89, protein: 1.1, carbs: 23, fat: 0.3 },
        'Orange': { calories: 47, protein: 0.9, carbs: 12, fat: 0.1 },
        'Strawberry': { calories: 32, protein: 0.7, carbs: 8, fat: 0.3 },
        'Chicken Breast': { calories: 165, protein: 31, carbs: 0, fat: 3.6 },
        'Ground Beef': { calories: 250, protein: 26, carbs: 0, fat: 15 },
        'Salmon': { calories: 208, protein: 20, carbs: 0, fat: 13 },
        'Tuna': { calories: 144, protein: 30, carbs: 0, fat: 1 },
        'Broccoli': { calories: 34, protein: 2.8, carbs: 7, fat: 0.4 },
        'Spinach': { calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4 },
        'Potato': { calories: 77, protein: 2, carbs: 17, fat: 0.1 },
        'Rice': { calories: 130, protein: 2.7, carbs: 28, fat: 0.3 },
        'Pasta': { calories: 131, protein: 5, carbs: 25, fat: 1.1 },
        'Bread': { calories: 265, protein: 9, carbs: 49, fat: 3.2 },
        'Milk': { calories: 42, protein: 3.4, carbs: 5, fat: 1 },
        'Cheese': { calories: 113, protein: 7, carbs: 1, fat: 9 },
        'Yogurt': { calories: 59, protein: 10, carbs: 3.6, fat: 0.4 },
        'Eggs': { calories: 155, protein: 13, carbs: 1.1, fat: 11 },
        'Almonds': { calories: 579, protein: 21, carbs: 22, fat: 50 },
        'Avocado': { calories: 160, protein: 2, carbs: 9, fat: 15 },
        'Lentils': { calories: 116, protein: 9, carbs: 20, fat: 0.4 },
        'Chickpeas': { calories: 164, protein: 8.9, carbs: 27, fat: 2.6 },
        'Tofu': { calories: 76, protein: 8, carbs: 1.9, fat: 4.8 }
    };
    
    const results = [];
    const lowerQuery = query.toLowerCase();
    
    localFoods.forEach(food => {
        if (food.toLowerCase().includes(lowerQuery) && nutritionDB[food]) {
            const nutrition = nutritionDB[food];
            results.push({
                name: food,
                calories: nutrition.calories,
                protein: nutrition.protein,
                carbs: nutrition.carbs,
                fat: nutrition.fat
            });
        }
    });
    
    return results.slice(0, 5); // Limit to 5 results
}

function addFood(food) {
    selectedFoods.push(food);
    updateSelectedFoods();
    document.getElementById('foodSearch').value = '';
    document.getElementById('foodSearchResults').innerHTML = '';
    document.getElementById('logMealBtn').disabled = false;
}

function updateSelectedFoods() {
    const container = document.getElementById('selectedFoods');
    
    if (selectedFoods.length === 0) {
        container.innerHTML = '';
        return;
    }
    
    container.innerHTML = `
        <h4 style="margin-bottom: 0.75rem;">Selected Foods:</h4>
        ${selectedFoods.map((food, index) => `
            <div style="background: var(--light-bg); padding: 0.75rem; border-radius: 0.5rem; margin-bottom: 0.5rem; display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <strong>${food.name}</strong>
                    <div style="font-size: 0.9rem; color: var(--text-secondary);">
                        ${food.calories} kcal | P: ${food.protein}g | C: ${food.carbs}g | F: ${food.fat}g
                    </div>
                </div>
                <button type="button" class="btn btn-secondary btn-sm" onclick="removeFood(${index})">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `).join('')}
    `;
}

function removeFood(index) {
    selectedFoods.splice(index, 1);
    updateSelectedFoods();
    if (selectedFoods.length === 0) {
        document.getElementById('logMealBtn').disabled = true;
    }
}

// Log meal
document.getElementById('mealLogForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const mealType = document.getElementById('mealType').value;
    
    if (selectedFoods.length === 0) {
        alert('Please add at least one food item');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/diet/log`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                mealType,
                foodItems: selectedFoods
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert('Meal logged successfully!');
            selectedFoods = [];
            updateSelectedFoods();
            document.getElementById('mealType').value = '';
            document.getElementById('logMealBtn').disabled = true;
            loadTodaysSummary();
        }
    } catch (error) {
        console.error('Error logging meal:', error);
        alert('Failed to log meal. Please try again.');
    }
});

// Load today's summary
async function loadTodaysSummary() {
    try {
        const response = await fetch(`${API_URL}/diet/summary`);
        const data = await response.json();
        
        // Update nutrition summary
        document.getElementById('caloriesConsumed').textContent = data.summary.totalCalories || 0;
        document.getElementById('proteinConsumed').textContent = Math.round(data.summary.totalProtein || 0);
        document.getElementById('carbsConsumed').textContent = Math.round(data.summary.totalCarbs || 0);
        document.getElementById('fatConsumed').textContent = Math.round(data.summary.totalFat || 0);
        
        // Update progress bars
        updateMacroBar('protein', data.summary.totalProtein || 0);
        updateMacroBar('carbs', data.summary.totalCarbs || 0);
        updateMacroBar('fat', data.summary.totalFat || 0);
        
        // Update calorie chart
        updateCalorieChart(data.summary.totalCalories || 0);
        
        // Display today's meals
        displayTodaysMeals(data.entries);
    } catch (error) {
        console.error('Error loading summary:', error);
    }
}

function updateMacroBar(type, consumed) {
    const target = parseInt(document.getElementById(`${type}Target`).textContent);
    const percentage = Math.min((consumed / target) * 100, 100);
    document.getElementById(`${type}Bar`).style.width = `${percentage}%`;
}

function updateCalorieChart(consumed) {
    const target = parseInt(document.getElementById('caloriesTarget').textContent);
    const ctx = document.getElementById('calorieChart');
    
    if (!ctx) return;
    
    if (calorieChart) {
        calorieChart.destroy();
    }
    
    calorieChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Consumed', 'Remaining'],
            datasets: [{
                data: [consumed, Math.max(target - consumed, 0)],
                backgroundColor: ['#6366f1', '#e5e7eb'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '75%',
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

function displayTodaysMeals(entries) {
    const mealsDiv = document.getElementById('todayMeals');
    
    if (!entries || entries.length === 0) {
        mealsDiv.innerHTML = '<p class="empty-state">No meals logged yet today</p>';
        return;
    }
    
    mealsDiv.innerHTML = entries.map(entry => `
        <div class="medication-card fade-in" style="margin-bottom: 1rem;">
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 0.5rem;">
                <h4 style="color: var(--primary-color); text-transform: capitalize;">${entry.mealType}</h4>
                <span style="background: var(--secondary-color); color: white; padding: 0.25rem 0.75rem; border-radius: 1rem; font-size: 0.9rem;">
                    ${entry.totalCalories} kcal
                </span>
            </div>
            <div style="font-size: 0.9rem; color: var(--text-secondary);">
                P: ${Math.round(entry.totalProtein)}g | C: ${Math.round(entry.totalCarbs)}g | F: ${Math.round(entry.totalFat)}g
            </div>
            <div style="margin-top: 0.5rem;">
                ${entry.foodItems.map(food => `
                    <p style="font-size: 0.9rem;">• ${food.name}</p>
                `).join('')}
            </div>
        </div>
    `).join('');
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    getUserCountry(); // Load user country
    updateDietFormUnits(); // Update form labels with country-specific units
    loadTodaysSummary();
});
