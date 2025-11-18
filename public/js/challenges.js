// Gamified Health Challenges functionality
const API_URL = 'http://localhost:3000/api';

let confettiCanvas;
let confettiCtx;

// Mobile menu toggle
document.querySelector('.nav-toggle')?.addEventListener('click', () => {
    document.querySelector('.nav-menu').classList.toggle('active');
});

// Initialize confetti canvas
function initConfetti() {
    confettiCanvas = document.getElementById('confettiCanvas');
    if (confettiCanvas) {
        confettiCanvas.width = window.innerWidth;
        confettiCanvas.height = window.innerHeight;
        confettiCtx = confettiCanvas.getContext('2d');
    }
}

// Create challenge
document.getElementById('createChallengeForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const challengeType = document.getElementById('challengeType').value;
    const goal = parseInt(document.getElementById('challengeGoal').value);
    const title = document.getElementById('challengeTitle').value;
    
    try {
        const response = await fetch(`${API_URL}/challenges/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                challengeType,
                goal,
                title: title || undefined
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showNotification('Challenge created successfully! 🎉');
            document.getElementById('createChallengeForm').reset();
            loadChallenges();
            loadStats();
        }
    } catch (error) {
        console.error('Error creating challenge:', error);
        showNotification('Failed to create challenge', 'error');
    }
});

// Load challenges
async function loadChallenges() {
    try {
        const response = await fetch(`${API_URL}/challenges/list`);
        const challenges = await response.json();
        
        const activeChallenges = challenges.filter(c => !c.completed);
        const completedChallenges = challenges.filter(c => c.completed);
        
        displayActiveChallenges(activeChallenges);
        displayCompletedChallenges(completedChallenges);
        displayBadges(completedChallenges);
    } catch (error) {
        console.error('Error loading challenges:', error);
    }
}

function displayActiveChallenges(challenges) {
    const container = document.getElementById('activeChallenges');
    
    if (challenges.length === 0) {
        container.innerHTML = '<p class="empty-state">No active challenges. Create one to get started!</p>';
        return;
    }
    
    container.innerHTML = challenges.map((challenge, index) => `
        <div class="challenge-card fade-in" style="animation-delay: ${index * 0.1}s">
            <div class="challenge-header">
                <div>
                    <div class="challenge-badge">${getChallengeIcon(challenge.challengeType)}</div>
                    <h3 style="margin: 0.5rem 0;">${challenge.title}</h3>
                    <p style="color: var(--text-secondary); font-size: 0.9rem; margin: 0;">
                        ${challenge.description}
                    </p>
                </div>
                <div class="challenge-actions">
                    <button class="btn btn-secondary btn-sm" onclick="deleteChallenge('${challenge._id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            
            <div class="challenge-progress">
                <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                    <span><strong>${challenge.progress}</strong> / ${challenge.goal}</span>
                    <span>${Math.round((challenge.progress / challenge.goal) * 100)}%</span>
                </div>
                <div class="challenge-progress-bar">
                    <div class="challenge-progress-fill" style="width: ${Math.min((challenge.progress / challenge.goal) * 100, 100)}%"></div>
                </div>
            </div>
            
            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 1rem;">
                <div class="streak-badge">
                    <i class="fas fa-fire"></i> ${challenge.streak} day streak
                </div>
                <div>
                    <button class="btn btn-primary btn-sm" onclick="updateProgress('${challenge._id}', ${challenge.progress}, ${challenge.goal})">
                        <i class="fas fa-plus"></i> Update
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function displayCompletedChallenges(challenges) {
    const container = document.getElementById('completedChallengesList');
    
    if (challenges.length === 0) {
        container.innerHTML = '<p class="empty-state">Complete your first challenge to see it here!</p>';
        return;
    }
    
    container.innerHTML = challenges.map((challenge, index) => `
        <div class="challenge-card fade-in" style="animation-delay: ${index * 0.1}s; opacity: 0.8;">
            <div class="challenge-header">
                <div>
                    <div class="challenge-badge">${getChallengeIcon(challenge.challengeType)}</div>
                    <h3 style="margin: 0.5rem 0;">${challenge.title}</h3>
                    <span style="background: var(--secondary-color); color: white; padding: 0.25rem 0.75rem; border-radius: 1rem; font-size: 0.9rem;">
                        ✓ Completed
                    </span>
                </div>
            </div>
            <div style="margin-top: 1rem;">
                <p style="margin: 0;"><strong>Badge Earned:</strong> ${challenge.badge}</p>
                <p style="margin: 0.25rem 0 0 0;"><strong>Points:</strong> ${challenge.points}</p>
            </div>
        </div>
    `).join('');
}

function displayBadges(completedChallenges) {
    const container = document.getElementById('badgesCollection');
    
    if (completedChallenges.length === 0) {
        container.innerHTML = '<p class="empty-state">Earn badges by completing challenges!</p>';
        return;
    }
    
    container.innerHTML = completedChallenges.map((challenge, index) => `
        <div class="badge-item earned fade-in" style="animation-delay: ${index * 0.05}s">
            <div class="badge-icon">${getChallengeIcon(challenge.challengeType)}</div>
            <p style="font-weight: bold; margin: 0.5rem 0 0 0;">${challenge.badge}</p>
        </div>
    `).join('');
}

function getChallengeIcon(type) {
    const icons = {
        steps: '🚶',
        water: '💧',
        meditation: '🧘',
        sleep: '😴',
        exercise: '💪',
        nutrition: '🥗'
    };
    return icons[type] || '⭐';
}

// Update challenge progress
async function updateProgress(challengeId, currentProgress, goal) {
    const increment = prompt('Enter progress to add:', '1');
    if (!increment) return;
    
    const newProgress = currentProgress + parseInt(increment);
    
    try {
        const response = await fetch(`${API_URL}/challenges/${challengeId}/progress`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                progress: newProgress
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showNotification('Progress updated! 🎯');
            
            if (data.confetti) {
                triggerConfetti();
                showNotification('🎉 Challenge completed! You earned a badge!', 'success');
            }
            
            loadChallenges();
            loadStats();
        }
    } catch (error) {
        console.error('Error updating progress:', error);
        showNotification('Failed to update progress', 'error');
    }
}

// Delete challenge
async function deleteChallenge(challengeId) {
    if (!confirm('Are you sure you want to delete this challenge?')) return;
    
    try {
        const response = await fetch(`${API_URL}/challenges/${challengeId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            showNotification('Challenge deleted');
            loadChallenges();
            loadStats();
        }
    } catch (error) {
        console.error('Error deleting challenge:', error);
        showNotification('Failed to delete challenge', 'error');
    }
}

// Load stats
async function loadStats() {
    try {
        const response = await fetch(`${API_URL}/challenges/stats`);
        const stats = await response.json();
        
        animateValue('totalPoints', 0, stats.totalPoints, 1000);
        animateValue('totalBadges', 0, stats.badges.length, 1000);
        animateValue('longestStreak', 0, stats.longestStreak, 1000);
        animateValue('completedChallenges', 0, stats.completedChallenges, 1000);
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Load leaderboard
async function loadLeaderboard() {
    try {
        const response = await fetch(`${API_URL}/challenges/leaderboard`);
        const leaderboard = await response.json();
        
        const container = document.getElementById('leaderboard');
        
        container.innerHTML = leaderboard.map((entry, index) => `
            <div class="leaderboard-item ${entry.isCurrentUser ? 'current-user' : ''} fade-in" style="animation-delay: ${index * 0.05}s">
                <div class="leaderboard-rank">${entry.rank}</div>
                <div class="leaderboard-info">
                    <strong>${entry.username}</strong>
                    <div class="leaderboard-stats">
                        <span><i class="fas fa-star"></i> ${entry.points} pts</span>
                        <span><i class="fas fa-medal"></i> ${entry.badges} badges</span>
                        <span><i class="fas fa-fire"></i> ${entry.streak} days</span>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading leaderboard:', error);
    }
}

// Confetti animation
function triggerConfetti() {
    if (!confettiCanvas || !confettiCtx) return;
    
    const particles = [];
    const particleCount = 150;
    const colors = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#3b82f6'];
    
    for (let i = 0; i < particleCount; i++) {
        particles.push({
            x: window.innerWidth / 2,
            y: window.innerHeight / 2,
            vx: (Math.random() - 0.5) * 10,
            vy: (Math.random() - 0.5) * 10 - 5,
            color: colors[Math.floor(Math.random() * colors.length)],
            size: Math.random() * 8 + 4,
            rotation: Math.random() * 360,
            rotationSpeed: (Math.random() - 0.5) * 10
        });
    }
    
    function animate() {
        confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
        
        let activeParticles = 0;
        
        particles.forEach(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vy += 0.3; // gravity
            particle.rotation += particle.rotationSpeed;
            
            if (particle.y < confettiCanvas.height) {
                activeParticles++;
                
                confettiCtx.save();
                confettiCtx.translate(particle.x, particle.y);
                confettiCtx.rotate(particle.rotation * Math.PI / 180);
                confettiCtx.fillStyle = particle.color;
                confettiCtx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);
                confettiCtx.restore();
            }
        });
        
        if (activeParticles > 0) {
            requestAnimationFrame(animate);
        }
    }
    
    animate();
}

// Utility functions
function animateValue(id, start, end, duration) {
    const element = document.getElementById(id);
    if (!element) return;
    
    const range = end - start;
    const increment = range / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
            current = end;
            clearInterval(timer);
        }
        element.textContent = Math.floor(current);
    }, 16);
}

function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === 'success' ? 'var(--secondary-color)' : 'var(--danger-color)'};
        color: white;
        border-radius: 0.5rem;
        box-shadow: var(--shadow-lg);
        z-index: 10000;
        animation: fadeIn 0.3s;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initConfetti();
    loadChallenges();
    loadStats();
    loadLeaderboard();
    
    // Handle window resize for confetti
    window.addEventListener('resize', () => {
        if (confettiCanvas) {
            confettiCanvas.width = window.innerWidth;
            confettiCanvas.height = window.innerHeight;
        }
    });
});
