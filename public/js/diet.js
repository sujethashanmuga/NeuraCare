// Diet Planner functionality
const API_URL = 'http://localhost:3000/api';

let calorieChart = null;
let selectedFoods = [];

// Mobile menu toggle
document.querySelector('.nav-toggle')?.addEventListener('click', () => {
    document.querySelector('.nav-menu').classList.toggle('active');
});

// Generate diet plan
document.getElementById('dietPlanForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
        age: parseInt(document.getElementById('age').value),
        weight: parseFloat(document.getElementById('weight').value),
        height: parseInt(document.getElementById('height').value),
        gender: document.getElementById('gender').value,
        activityLevel: document.getElementById('activityLevel').value,
        goal: document.getElementById('goal').value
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
        alert('Failed to generate diet plan. Please try again.');
    }
});

function displayDietPlan(plan) {
    const planDiv = document.getElementById('generatedPlan');
    const resultsDiv = document.getElementById('dietPlanResults');
    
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
        const response = await fetch(`${API_URL}/diet/search?query=${encodeURIComponent(query)}`);
        const results = await response.json();
        
        const resultsDiv = document.getElementById('foodSearchResults');
        
        if (results.length === 0) {
            resultsDiv.innerHTML = '<div class="search-result-item">No results found</div>';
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
    }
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
    loadTodaysSummary();
});
