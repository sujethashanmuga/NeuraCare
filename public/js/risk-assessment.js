// Risk Assessment System Frontend
const API_URL = 'http://localhost:3000/api';

let riskChart = null;
let currentAssessment = null;

// Initialize risk monitoring
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('index.html') || window.location.pathname === '/') {
        initializeRiskMonitoring();
    }
});

async function initializeRiskMonitoring() {
    try {
        // Load latest risk assessment
        await loadLatestRiskAssessment();
        
        // Load active alerts
        await loadActiveAlerts();
        
        // Initialize risk chart
        await initializeRiskChart();
        
        // Set up auto-refresh (every 5 minutes)
        setInterval(() => {
            loadLatestRiskAssessment();
            loadActiveAlerts();
        }, 5 * 60 * 1000);
        
    } catch (error) {
        console.error('Risk monitoring initialization error:', error);
    }
}

// Load latest risk assessment
async function loadLatestRiskAssessment() {
    try {
        const response = await fetch(`${API_URL}/risk-assessment/latest`);
        const data = await response.json();
        
        if (data.success && data.assessment) {
            currentAssessment = data.assessment;
            updateRiskDisplay(data.assessment);
        } else {
            // No assessment exists, create one
            await calculateRiskAssessment();
        }
    } catch (error) {
        console.error('Error loading risk assessment:', error);
        showRiskError('Failed to load risk assessment');
    }
}

// Calculate new risk assessment
async function calculateRiskAssessment() {
    try {
        showRiskLoading(true);
        
        const response = await fetch(`${API_URL}/risk-assessment/calculate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ userId: 'demo-user' })
        });
        
        const data = await response.json();
        
        if (data.success) {
            currentAssessment = data.assessment;
            updateRiskDisplay(data.assessment);
            showRiskNotification('Risk assessment completed successfully', 'success');
        } else {
            throw new Error(data.error || 'Failed to calculate risk');
        }
    } catch (error) {
        console.error('Error calculating risk assessment:', error);
        showRiskError('Failed to calculate risk assessment');
    } finally {
        showRiskLoading(false);
    }
}

// Update risk display on dashboard
function updateRiskDisplay(assessment) {
    // Update main risk score card
    updateRiskScoreCard(assessment);
    
    // Update risk factors
    updateRiskFactors(assessment);
    
    // Update recommendations
    updateRecommendations(assessment);
    
    // Update trends
    updateTrends(assessment);
}

// Update risk score card
function updateRiskScoreCard(assessment) {
    const riskCard = document.getElementById('riskScoreCard');
    if (!riskCard) return;
    
    const riskConfig = getRiskConfig(assessment.riskLevel);
    
    riskCard.innerHTML = `
        <div class="risk-score-header">
            <h3><i class="fas fa-heart-pulse"></i> Patient Risk Assessment</h3>
            <span class="risk-level ${assessment.riskLevel.toLowerCase()}" data-risk-level="${assessment.riskLevel}">
                ${assessment.riskLevel}
            </span>
        </div>
        <div class="risk-score-display">
            <div class="risk-score-gauge">
                <div class="gauge-container">
                    <svg class="risk-gauge" viewBox="0 0 200 120">
                        <defs>
                            <linearGradient id="riskGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" style="stop-color:#10b981;stop-opacity:1" />
                                <stop offset="50%" style="stop-color:#f59e0b;stop-opacity:1" />
                                <stop offset="100%" style="stop-color:#ef4444;stop-opacity:1" />
                            </linearGradient>
                        </defs>
                        <path d="M 20 100 A 80 80 0 0 1 180 100" 
                              stroke="#e5e7eb" stroke-width="12" fill="none" stroke-linecap="round"/>
                        <path d="M 20 100 A 80 80 0 0 1 180 100" 
                              stroke="url(#riskGradient)" stroke-width="12" fill="none" 
                              stroke-linecap="round"
                              stroke-dasharray="${assessment.riskScore * 2.51} 251"
                              class="risk-progress"/>
                        <text x="100" y="85" text-anchor="middle" class="risk-score-text">
                            ${assessment.riskScore}
                        </text>
                        <text x="100" y="105" text-anchor="middle" class="risk-score-label">
                            Risk Score
                        </text>
                    </svg>
                </div>
            </div>
            <div class="risk-details">
                <div class="risk-metric">
                    <span class="metric-label">Status:</span>
                    <span class="metric-value ${assessment.riskLevel.toLowerCase()}">${assessment.riskLevel}</span>
                </div>
                <div class="risk-metric">
                    <span class="metric-label">Updated:</span>
                    <span class="metric-value">${formatTime(assessment.updatedAt)}</span>
                </div>
                <div class="risk-metric">
                    <span class="metric-label">Factors:</span>
                    <span class="metric-value">${assessment.riskFactors.length} analyzed</span>
                </div>
            </div>
        </div>
        <div class="risk-actions">
            <button onclick="calculateRiskAssessment()" class="btn btn-primary btn-sm">
                <i class="fas fa-sync-alt"></i> Refresh Assessment
            </button>
            <button onclick="showRiskDetails()" class="btn btn-secondary btn-sm">
                <i class="fas fa-chart-line"></i> View Details
            </button>
        </div>
    `;
    
    // Add color coding
    riskCard.style.borderLeft = `4px solid ${riskConfig.color}`;
}

// Update risk factors display
function updateRiskFactors(assessment) {
    const factorsContainer = document.getElementById('riskFactorsContainer');
    if (!factorsContainer) return;
    
    const factorsByCategory = assessment.riskFactors.reduce((acc, factor) => {
        if (!acc[factor.category]) {
            acc[factor.category] = [];
        }
        acc[factor.category].push(factor);
        return acc;
    }, {});
    
    factorsContainer.innerHTML = Object.entries(factorsByCategory).map(([category, factors]) => `
        <div class="risk-factor-category">
            <h4><i class="fas fa-${getCategoryIcon(category)}"></i> ${category}</h4>
            <div class="factors-list">
                ${factors.map(factor => `
                    <div class="risk-factor-item ${factor.severity}">
                        <div class="factor-header">
                            <span class="factor-name">${factor.factor}</span>
                            <span class="factor-score">${factor.score.toFixed(1)}%</span>
                        </div>
                        <div class="factor-progress">
                            <div class="progress-bar">
                                <div class="progress-fill ${factor.severity}" 
                                     style="width: ${factor.score}%"></div>
                            </div>
                        </div>
                        <p class="factor-description">${factor.description}</p>
                    </div>
                `).join('')}
            </div>
        </div>
    `).join('');
}

// Update recommendations display
function updateRecommendations(assessment) {
    const recommendationsContainer = document.getElementById('recommendationsContainer');
    if (!recommendationsContainer) return;
    
    if (!assessment.recommendations || assessment.recommendations.length === 0) {
        recommendationsContainer.innerHTML = '<p class="no-recommendations">No specific recommendations at this time.</p>';
        return;
    }
    
    recommendationsContainer.innerHTML = `
        <div class="recommendations-list">
            ${assessment.recommendations.map(rec => `
                <div class="recommendation-item ${rec.priority.toLowerCase()}">
                    <div class="recommendation-header">
                        <span class="priority-badge ${rec.priority.toLowerCase()}">${rec.priority}</span>
                        <span class="category-tag">${rec.category}</span>
                    </div>
                    <p class="recommendation-action">${rec.action}</p>
                    <div class="recommendation-footer">
                        <span class="urgency">
                            <i class="fas fa-clock"></i> ${rec.urgency}
                        </span>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

// Update trends display
function updateTrends(assessment) {
    const trendsContainer = document.getElementById('trendsContainer');
    if (!trendsContainer) return;
    
    const trends = assessment.healthTrends;
    
    trendsContainer.innerHTML = `
        <div class="trends-overview">
            <div class="trend-item">
                <span class="trend-label">Overall Trend</span>
                <span class="trend-value ${trends.overall.trend}">
                    <i class="fas fa-${getTrendIcon(trends.overall.trend)}"></i>
                    ${trends.overall.trend.charAt(0).toUpperCase() + trends.overall.trend.slice(1)}
                </span>
            </div>
            <div class="trend-item">
                <span class="trend-label">Change</span>
                <span class="trend-value">${trends.overall.change > 0 ? '+' : ''}${trends.overall.change.toFixed(1)}%</span>
            </div>
            <div class="trend-item">
                <span class="trend-label">Period</span>
                <span class="trend-value">${trends.overall.period}</span>
            </div>
        </div>
    `;
}

// Load active alerts
async function loadActiveAlerts() {
    try {
        const response = await fetch(`${API_URL}/risk-assessment/alerts`);
        const data = await response.json();
        
        if (data.success) {
            updateAlertsDisplay(data.alerts);
        }
    } catch (error) {
        console.error('Error loading alerts:', error);
    }
}

// Update alerts display
function updateAlertsDisplay(alerts) {
    const alertsContainer = document.getElementById('alertsContainer');
    if (!alertsContainer) return;
    
    if (!alerts || alerts.length === 0) {
        alertsContainer.innerHTML = '<p class="no-alerts">No active alerts.</p>';
        return;
    }
    
    alertsContainer.innerHTML = `
        <div class="alerts-list">
            ${alerts.map(alert => `
                <div class="alert-item ${alert.severity}">
                    <div class="alert-header">
                        <i class="fas fa-${getAlertIcon(alert.severity)}"></i>
                        <span class="alert-type">${alert.type.replace(/_/g, ' ')}</span>
                        <span class="alert-time">${formatTime(alert.timestamp)}</span>
                    </div>
                    <p class="alert-message">${alert.message}</p>
                    <div class="alert-actions">
                        <button onclick="acknowledgeAlert('${alert._id}')" class="btn btn-sm btn-secondary">
                            <i class="fas fa-check"></i> Acknowledge
                        </button>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

// Initialize risk chart
async function initializeRiskChart() {
    try {
        const response = await fetch(`${API_URL}/risk-assessment/trends?period=30`);
        const data = await response.json();
        
        if (data.success && data.trends) {
            createRiskChart(data.trends.chartData);
        }
    } catch (error) {
        console.error('Error initializing risk chart:', error);
    }
}

// Create risk trend chart
function createRiskChart(chartData) {
    const ctx = document.getElementById('riskTrendChart');
    if (!ctx) return;
    
    if (riskChart) {
        riskChart.destroy();
    }
    
    riskChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: chartData.dates.map(date => new Date(date).toLocaleDateString()),
            datasets: [{
                label: 'Risk Score',
                data: chartData.scores,
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        callback: function(value) {
                            return value + '%';
                        }
                    }
                }
            }
        }
    });
}

// Acknowledge alert
async function acknowledgeAlert(alertId) {
    try {
        const response = await fetch(`${API_URL}/risk-assessment/alerts/acknowledge`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                userId: 'demo-user',
                alertIds: [alertId]
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showRiskNotification('Alert acknowledged', 'success');
            loadActiveAlerts(); // Refresh alerts
        }
    } catch (error) {
        console.error('Error acknowledging alert:', error);
        showRiskError('Failed to acknowledge alert');
    }
}

// Show risk details modal
function showRiskDetails() {
    if (!currentAssessment) return;
    
    // Create modal content
    const modal = document.createElement('div');
    modal.className = 'risk-details-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2><i class="fas fa-chart-line"></i> Risk Assessment Details</h2>
                <button onclick="closeRiskDetails()" class="btn-close">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="risk-summary">
                    <h3>Summary</h3>
                    <p><strong>Risk Score:</strong> ${currentAssessment.riskScore}/100</p>
                    <p><strong>Risk Level:</strong> ${currentAssessment.riskLevel}</p>
                    <p><strong>Last Updated:</strong> ${new Date(currentAssessment.updatedAt).toLocaleString()}</p>
                </div>
                
                <div class="risk-factors-detailed">
                    <h3>Risk Factors Analysis</h3>
                    ${currentAssessment.riskFactors.map(factor => `
                        <div class="factor-detail">
                            <h4>${factor.factor}</h4>
                            <p><strong>Category:</strong> ${factor.category}</p>
                            <p><strong>Score:</strong> ${factor.score.toFixed(1)}%</p>
                            <p><strong>Weight:</strong> ${(factor.weight * 100).toFixed(1)}%</p>
                            <p><strong>Severity:</strong> ${factor.severity}</p>
                            <p><strong>Description:</strong> ${factor.description}</p>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    modal.style.display = 'block';
}

// Close risk details modal
function closeRiskDetails() {
    const modal = document.querySelector('.risk-details-modal');
    if (modal) {
        modal.remove();
    }
}

// Utility functions
function getRiskConfig(level) {
    const configs = {
        LOW: { color: '#10b981', bgColor: '#d1fae5', textColor: '#065f46' },
        MEDIUM: { color: '#f59e0b', bgColor: '#fed7aa', textColor: '#92400e' },
        HIGH: { color: '#ef4444', bgColor: '#fecaca', textColor: '#991b1b' },
        CRITICAL: { color: '#dc2626', bgColor: '#fca5a5', textColor: '#7f1d1d' }
    };
    return configs[level] || configs.LOW;
}

function getCategoryIcon(category) {
    const icons = {
        Physical: 'heart-pulse',
        Mental: 'brain',
        Nutritional: 'utensils',
        Medication: 'pills'
    };
    return icons[category] || 'chart-line';
}

function getTrendIcon(trend) {
    const icons = {
        improving: 'arrow-up',
        stable: 'minus',
        declining: 'arrow-down'
    };
    return icons[trend] || 'minus';
}

function getAlertIcon(severity) {
    const icons = {
        critical: 'exclamation-triangle',
        high: 'exclamation-circle',
        medium: 'info-circle',
        low: 'check-circle'
    };
    return icons[severity] || 'info-circle';
}

function formatTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    
    if (diffHours < 1) {
        return 'Just now';
    } else if (diffHours < 24) {
        return `${diffHours}h ago`;
    } else {
        return date.toLocaleDateString();
    }
}

function showRiskLoading(show) {
    const loadingElement = document.getElementById('riskLoading');
    if (loadingElement) {
        loadingElement.style.display = show ? 'block' : 'none';
    }
}

function showRiskNotification(message, type) {
    // Use existing notification system or create a simple one
    console.log(`[${type.toUpperCase()}] ${message}`);
}

function showRiskError(message) {
    console.error(`[ERROR] ${message}`);
}

// Export functions for global access
window.riskAssessment = {
    calculateRiskAssessment,
    showRiskDetails,
    closeRiskDetails,
    acknowledgeAlert
};
