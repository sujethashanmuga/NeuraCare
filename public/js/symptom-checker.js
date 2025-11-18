// Symptom Checker functionality
const API_URL = 'http://localhost:3000/api';

let selectedSymptoms = [];

// Mobile menu toggle
document.querySelector('.nav-toggle')?.addEventListener('click', () => {
    document.querySelector('.nav-menu').classList.toggle('active');
});

// Symptom tag selection
document.querySelectorAll('.symptom-tag').forEach(tag => {
    tag.addEventListener('click', () => {
        const symptom = tag.dataset.symptom;
        
        if (tag.classList.contains('selected')) {
            tag.classList.remove('selected');
            selectedSymptoms = selectedSymptoms.filter(s => s !== symptom);
        } else {
            tag.classList.add('selected');
            selectedSymptoms.push(symptom);
        }
        
        updateSelectedSymptoms();
    });
});

function updateSelectedSymptoms() {
    const container = document.getElementById('selectedSymptoms');
    
    if (selectedSymptoms.length === 0) {
        container.innerHTML = '';
        return;
    }
    
    container.innerHTML = `
        <p style="margin-bottom: 0.5rem; font-weight: 500;">Selected symptoms:</p>
        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
            ${selectedSymptoms.map(symptom => `
                <span class="selected-symptom-badge">
                    ${symptom}
                    <button type="button" onclick="removeSymptom('${symptom}')">&times;</button>
                </span>
            `).join('')}
        </div>
    `;
}

function removeSymptom(symptom) {
    selectedSymptoms = selectedSymptoms.filter(s => s !== symptom);
    document.querySelector(`[data-symptom="${symptom}"]`)?.classList.remove('selected');
    updateSelectedSymptoms();
}

// Form submission
document.getElementById('symptomForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    if (selectedSymptoms.length === 0) {
        alert('Please select at least one symptom');
        return;
    }
    
    const age = document.getElementById('age').value;
    const gender = document.getElementById('gender').value;
    const duration = document.getElementById('duration').value;
    
    // Show loading
    const resultsSection = document.getElementById('resultsSection');
    const resultsContainer = document.getElementById('analysisResults');
    resultsSection.style.display = 'block';
    resultsContainer.innerHTML = '<div class="spinner"></div>';
    
    try {
        const response = await fetch(`${API_URL}/symptoms/analyze`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                symptoms: selectedSymptoms,
                age,
                gender,
                duration
            })
        });
        
        const data = await response.json();
        displayResults(data);
    } catch (error) {
        console.error('Error analyzing symptoms:', error);
        resultsContainer.innerHTML = `
            <div class="alert alert-error">
                <i class="fas fa-exclamation-circle"></i>
                Failed to analyze symptoms. Please try again.
            </div>
        `;
    }
});

function displayResults(data) {
    const resultsContainer = document.getElementById('analysisResults');
    
    let html = `
        <div class="analysis-result fade-in">
            <div class="urgency-badge urgency-${getUrgencyClass(data.urgency)}">
                <i class="fas fa-exclamation-triangle"></i> ${data.urgency}
            </div>
            
            <h3 style="margin-top: 1.5rem; margin-bottom: 1rem;">Possible Conditions:</h3>
            ${data.possibleConditions.map((condition, index) => `
                <div class="condition-card" style="animation-delay: ${index * 0.1}s">
                    <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 0.5rem;">
                        <h4 style="color: var(--primary-color); margin: 0;">${condition.condition}</h4>
                        <span style="background: var(--secondary-color); color: white; padding: 0.25rem 0.75rem; border-radius: 1rem; font-size: 0.9rem;">
                            ${Math.round(condition.confidence)}% match
                        </span>
                    </div>
                    <div class="confidence-bar">
                        <div class="confidence-fill" style="width: ${condition.confidence}%"></div>
                    </div>
                    <p style="margin-top: 0.5rem;"><strong>Severity:</strong> ${condition.severity}</p>
                    
                    <h5 style="margin-top: 1rem; margin-bottom: 0.5rem;">Recommendations:</h5>
                    <ul style="margin-left: 1.5rem;">
                        ${condition.recommendations.map(rec => `<li>${rec}</li>`).join('')}
                    </ul>
                </div>
            `).join('')}
            
            <div style="background: #fef3c7; padding: 1rem; border-radius: 0.5rem; margin-top: 1.5rem; border-left: 4px solid var(--warning-color);">
                <p style="margin: 0;"><strong>Disclaimer:</strong> ${data.disclaimer}</p>
            </div>
        </div>
    `;
    
    resultsContainer.innerHTML = html;
}

function getUrgencyClass(urgency) {
    if (urgency.includes('HIGH')) return 'high';
    if (urgency.includes('MEDIUM')) return 'medium';
    return 'low';
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    console.log('Symptom Checker initialized');
});
