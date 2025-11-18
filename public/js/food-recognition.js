// Food Recognition functionality
const API_URL = 'http://localhost:3000/api';

// Mobile menu toggle
document.querySelector('.nav-toggle')?.addEventListener('click', () => {
    document.querySelector('.nav-menu').classList.toggle('active');
});

// File upload handling
const uploadBtn = document.getElementById('uploadBtn');
const captureBtn = document.getElementById('captureBtn');
const fileInput = document.getElementById('foodImageFile');
const imagePreview = document.getElementById('foodImagePreview');
const previewImage = document.getElementById('foodPreviewImage');
const uploadArea = document.getElementById('foodUploadArea');

uploadBtn?.addEventListener('click', () => {
    fileInput.click();
});

captureBtn?.addEventListener('click', () => {
    // In a real app, this would open the camera
    fileInput.click();
});

fileInput?.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFileSelect(e.target.files[0]);
    }
});

function handleFileSelect(file) {
    if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
        previewImage.src = e.target.result;
        uploadArea.style.display = 'none';
        imagePreview.style.display = 'block';
    };
    reader.readAsDataURL(file);
}

document.getElementById('removeFoodImage')?.addEventListener('click', () => {
    fileInput.value = '';
    uploadArea.style.display = 'block';
    imagePreview.style.display = 'none';
    hideResults();
});

// Analyze food
document.getElementById('analyzeFoodBtn')?.addEventListener('click', async () => {
    const file = fileInput.files[0];
    if (!file) return;
    
    const formData = new FormData();
    formData.append('foodImage', file);
    
    const analyzeBtn = document.getElementById('analyzeFoodBtn');
    analyzeBtn.disabled = true;
    analyzeBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Analyzing...';
    
    try {
        const response = await fetch(`${API_URL}/food/recognize`, {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            displayRecognitionResults(data);
        }
    } catch (error) {
        console.error('Error recognizing food:', error);
        alert('Failed to recognize food. Please try again.');
    } finally {
        analyzeBtn.disabled = false;
        analyzeBtn.innerHTML = '<i class="fas fa-search"></i> Analyze Food';
    }
});

function displayRecognitionResults(data) {
    const food = data.recognizedFood;
    
    // Display main result
    const resultsDiv = document.getElementById('recognitionResults');
    const foodResults = document.getElementById('foodResults');
    
    foodResults.innerHTML = `
        <div class="fade-in">
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
                <div>
                    <h3 style="color: var(--primary-color); margin-bottom: 0.5rem;">${food.name}</h3>
                    <p style="color: var(--text-secondary);">Confidence: ${Math.round(food.confidence * 100)}%</p>
                </div>
                <div style="text-align: right;">
                    <p style="font-size: 2rem; font-weight: bold; color: var(--primary-color); margin: 0;">
                        ${food.nutrition.calories}
                    </p>
                    <p style="color: var(--text-secondary); margin: 0;">calories</p>
                </div>
            </div>
            
            <div style="background: var(--light-bg); padding: 1rem; border-radius: 0.5rem; margin-bottom: 1rem;">
                <p style="margin: 0;"><strong>Serving Size:</strong> ${data.servingSize}</p>
            </div>
            
            <h4 style="margin-bottom: 0.75rem;">Detected Ingredients:</h4>
            <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
                ${food.ingredients.map(ingredient => `
                    <span style="background: var(--primary-color); color: white; padding: 0.5rem 1rem; border-radius: 2rem; font-size: 0.9rem;">
                        ${ingredient}
                    </span>
                `).join('')}
            </div>
        </div>
    `;
    resultsDiv.style.display = 'block';
    
    // Display nutrition details
    displayNutritionDetails(food.nutrition);
    
    // Display alternatives
    if (data.alternatives && data.alternatives.length > 0) {
        displayAlternatives(data.alternatives);
    }
}

function displayNutritionDetails(nutrition) {
    const nutritionCard = document.getElementById('nutritionCard');
    const nutritionDetails = document.getElementById('nutritionDetails');
    
    const healthScore = calculateHealthScore(nutrition);
    
    nutritionDetails.innerHTML = `
        <div class="fade-in">
            <div style="text-align: center; margin-bottom: 1.5rem;">
                <div class="health-score ${getScoreClass(healthScore)}" style="font-size: 1.5rem;">
                    Health Score: ${healthScore}/100
                </div>
            </div>
            
            <div class="nutrition-info-grid">
                <div class="nutrition-item">
                    <i class="fas fa-fire" style="color: var(--danger-color); font-size: 1.5rem;"></i>
                    <h4 style="margin: 0.5rem 0;">${nutrition.calories}</h4>
                    <p style="margin: 0; color: var(--text-secondary);">Calories</p>
                </div>
                <div class="nutrition-item">
                    <i class="fas fa-drumstick-bite" style="color: #ef4444; font-size: 1.5rem;"></i>
                    <h4 style="margin: 0.5rem 0;">${nutrition.protein}g</h4>
                    <p style="margin: 0; color: var(--text-secondary);">Protein</p>
                </div>
                <div class="nutrition-item">
                    <i class="fas fa-bread-slice" style="color: #f59e0b; font-size: 1.5rem;"></i>
                    <h4 style="margin: 0.5rem 0;">${nutrition.carbs}g</h4>
                    <p style="margin: 0; color: var(--text-secondary);">Carbs</p>
                </div>
                <div class="nutrition-item">
                    <i class="fas fa-cheese" style="color: #8b5cf6; font-size: 1.5rem;"></i>
                    <h4 style="margin: 0.5rem 0;">${nutrition.fat}g</h4>
                    <p style="margin: 0; color: var(--text-secondary);">Fat</p>
                </div>
            </div>
            
            ${nutrition.fiber ? `
                <div style="margin-top: 1rem; text-align: center;">
                    <p><strong>Fiber:</strong> ${nutrition.fiber}g</p>
                </div>
            ` : ''}
        </div>
    `;
    nutritionCard.style.display = 'block';
    
    // Generate recommendations
    generateRecommendations(nutrition);
}

function displayAlternatives(alternatives) {
    const alternativesCard = document.getElementById('alternativesCard');
    const alternativesList = document.getElementById('alternativesList');
    
    alternativesList.innerHTML = alternatives.map(alt => `
        <div style="background: var(--light-bg); padding: 1rem; border-radius: 0.5rem; margin-bottom: 0.75rem;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <h4 style="color: var(--primary-color); margin: 0 0 0.25rem 0;">${alt.name}</h4>
                    <p style="margin: 0; font-size: 0.9rem; color: var(--text-secondary);">
                        Confidence: ${Math.round(alt.confidence * 100)}%
                    </p>
                </div>
                <div style="text-align: right;">
                    <p style="font-size: 1.5rem; font-weight: bold; margin: 0;">${alt.nutrition.calories}</p>
                    <p style="font-size: 0.9rem; color: var(--text-secondary); margin: 0;">kcal</p>
                </div>
            </div>
        </div>
    `).join('');
    alternativesCard.style.display = 'block';
}

function generateRecommendations(nutrition) {
    const recommendationsCard = document.getElementById('recommendationsCard');
    const recommendationsList = document.getElementById('recommendationsList');
    
    const recommendations = [];
    
    if (nutrition.protein < 10) {
        recommendations.push('💪 Consider adding more protein sources to your meal');
    }
    if (nutrition.fiber && nutrition.fiber < 3) {
        recommendations.push('🥗 Increase fiber intake with vegetables or whole grains');
    }
    if (nutrition.fat > 20) {
        recommendations.push('🥑 Try to choose healthier fat sources like avocado or nuts');
    }
    if (nutrition.calories > 500) {
        recommendations.push('⚖️ Consider portion control or splitting this meal');
    }
    
    if (recommendations.length === 0) {
        recommendations.push('✅ This is a well-balanced meal! Keep up the good work.');
    }
    
    recommendationsList.innerHTML = recommendations.map(rec => `
        <div style="background: var(--light-bg); padding: 1rem; border-radius: 0.5rem; margin-bottom: 0.5rem;">
            ${rec}
        </div>
    `).join('');
    recommendationsCard.style.display = 'block';
}

function calculateHealthScore(nutrition) {
    let score = 70;
    
    if (nutrition.protein > 15) score += 10;
    if (nutrition.fiber && nutrition.fiber > 3) score += 10;
    if (nutrition.fat < 15) score += 5;
    if (nutrition.calories < 400) score += 5;
    
    return Math.min(score, 100);
}

function getScoreClass(score) {
    if (score >= 80) return 'score-high';
    if (score >= 60) return 'score-medium';
    return 'score-low';
}

function hideResults() {
    document.getElementById('recognitionResults').style.display = 'none';
    document.getElementById('nutritionCard').style.display = 'none';
    document.getElementById('alternativesCard').style.display = 'none';
    document.getElementById('recommendationsCard').style.display = 'none';
}

// Quick estimate
document.getElementById('quickEstimateForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const foodDescription = document.getElementById('foodDescription').value;
    const quantity = document.getElementById('foodQuantity').value;
    
    try {
        const response = await fetch(`${API_URL}/food/estimate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                foodName: foodDescription,
                quantity
            })
        });
        
        const data = await response.json();
        displayEstimateResults(data);
    } catch (error) {
        console.error('Error estimating nutrition:', error);
        alert('Failed to estimate nutrition. Please try again.');
    }
});

function displayEstimateResults(data) {
    const resultsDiv = document.getElementById('estimateResults');
    
    resultsDiv.innerHTML = `
        <div class="fade-in" style="margin-top: 1.5rem; background: var(--light-bg); padding: 1.5rem; border-radius: 0.75rem;">
            <h3 style="color: var(--primary-color); margin-bottom: 1rem;">${data.foodName}</h3>
            
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; margin-bottom: 1rem;">
                <div style="text-align: center;">
                    <p style="font-size: 2rem; font-weight: bold; color: var(--primary-color); margin: 0;">
                        ${data.nutrition.calories}
                    </p>
                    <p style="color: var(--text-secondary); margin: 0;">Calories</p>
                </div>
                <div style="text-align: center;">
                    <div class="health-score ${getScoreClass(data.healthScore)}">
                        ${data.healthScore}/100
                    </div>
                </div>
            </div>
            
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-bottom: 1rem;">
                <div style="text-align: center;">
                    <p style="font-weight: bold; margin: 0;">${data.nutrition.protein}g</p>
                    <p style="font-size: 0.9rem; color: var(--text-secondary); margin: 0;">Protein</p>
                </div>
                <div style="text-align: center;">
                    <p style="font-weight: bold; margin: 0;">${data.nutrition.carbs}g</p>
                    <p style="font-size: 0.9rem; color: var(--text-secondary); margin: 0;">Carbs</p>
                </div>
                <div style="text-align: center;">
                    <p style="font-weight: bold; margin: 0;">${data.nutrition.fat}g</p>
                    <p style="font-size: 0.9rem; color: var(--text-secondary); margin: 0;">Fat</p>
                </div>
            </div>
            
            <h4 style="margin-bottom: 0.75rem;">Recommendations:</h4>
            <ul style="margin-left: 1.5rem;">
                ${data.recommendations.map(rec => `<li style="margin-bottom: 0.5rem;">${rec}</li>`).join('')}
            </ul>
        </div>
    `;
    resultsDiv.style.display = 'block';
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    console.log('Food Recognition initialized');
});
