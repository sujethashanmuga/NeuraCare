// Mental Health Chatbot functionality
const API_URL = 'http://localhost:3000/api';

let currentMood = null;
let moodChart = null;

// Mobile menu toggle
document.querySelector('.nav-toggle')?.addEventListener('click', () => {
    document.querySelector('.nav-menu').classList.toggle('active');
});

// Mood selection
document.querySelectorAll('.mood-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        currentMood = btn.dataset.mood;
        
        // Show intensity slider
        document.getElementById('moodIntensity').style.display = 'block';
    });
});

// Intensity slider
const intensitySlider = document.getElementById('intensitySlider');
const intensityValue = document.getElementById('intensityValue');

intensitySlider?.addEventListener('input', (e) => {
    intensityValue.textContent = e.target.value;
});

// Save mood
document.getElementById('saveMood')?.addEventListener('click', async () => {
    if (!currentMood) {
        alert('Please select a mood first');
        return;
    }
    
    const intensity = intensitySlider.value;
    
    try {
        const response = await fetch(`${API_URL}/chatbot/mood`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                mood: currentMood,
                intensity: parseInt(intensity),
                notes: '',
                activities: []
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showNotification('Mood saved successfully!');
            loadMoodHistory();
        }
    } catch (error) {
        console.error('Error saving mood:', error);
        showNotification('Failed to save mood', 'error');
    }
});

// Chat functionality
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');
const chatMessages = document.getElementById('chatMessages');

chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const message = chatInput.value.trim();
    if (!message) return;
    
    // Add user message
    addMessage(message, 'user');
    chatInput.value = '';
    
    // Show typing indicator
    const typingId = addTypingIndicator();
    
    try {
        const response = await fetch(`${API_URL}/chatbot/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message,
                mood: currentMood,
                context: {}
            })
        });
        
        const data = await response.json();
        
        // Remove typing indicator
        removeTypingIndicator(typingId);
        
        // Add bot response
        addMessage(data.response, 'bot');
        
        // Show suggestions
        if (data.suggestions && data.suggestions.length > 0) {
            showQuickReplies(data.suggestions);
        }
        
        // Show resources if urgent
        if (data.resources) {
            const urgentResource = data.resources.find(r => r.urgent);
            if (urgentResource) {
                addMessage(`🚨 ${urgentResource.description}`, 'bot', 'urgent');
            }
        }
    } catch (error) {
        console.error('Error sending message:', error);
        removeTypingIndicator(typingId);
        addMessage('Sorry, I encountered an error. Please try again.', 'bot');
    }
});

function addMessage(text, sender, type = 'normal') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message fade-in`;
    
    const avatarDiv = document.createElement('div');
    avatarDiv.className = 'message-avatar';
    avatarDiv.innerHTML = sender === 'bot' ? '<i class="fas fa-robot"></i>' : '<i class="fas fa-user"></i>';
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    if (type === 'urgent') {
        contentDiv.style.background = '#fee2e2';
        contentDiv.style.borderLeft = '4px solid var(--danger-color)';
    }
    contentDiv.innerHTML = `<p>${text}</p>`;
    
    messageDiv.appendChild(avatarDiv);
    messageDiv.appendChild(contentDiv);
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function addTypingIndicator() {
    const id = 'typing-' + Date.now();
    const messageDiv = document.createElement('div');
    messageDiv.id = id;
    messageDiv.className = 'message bot-message';
    messageDiv.innerHTML = `
        <div class="message-avatar">
            <i class="fas fa-robot"></i>
        </div>
        <div class="message-content">
            <p>Typing...</p>
        </div>
    `;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return id;
}

function removeTypingIndicator(id) {
    document.getElementById(id)?.remove();
}

function showQuickReplies(suggestions) {
    const quickReplies = document.getElementById('quickReplies');
    quickReplies.innerHTML = suggestions.slice(0, 3).map(suggestion => `
        <button class="quick-reply-btn" onclick="sendQuickReply('${suggestion}')">
            ${suggestion}
        </button>
    `).join('');
}

function sendQuickReply(text) {
    chatInput.value = text;
    chatForm.dispatchEvent(new Event('submit'));
    document.getElementById('quickReplies').innerHTML = '';
}

// Load mood history and create chart
async function loadMoodHistory() {
    try {
        const response = await fetch(`${API_URL}/chatbot/mood/history?days=7`);
        const data = await response.json();
        
        createMoodChart(data);
    } catch (error) {
        console.error('Error loading mood history:', error);
        createMoodChart([]); // Create empty chart
    }
}

function createMoodChart(moodData) {
    const ctx = document.getElementById('moodChart');
    if (!ctx) return;
    
    // Destroy existing chart
    if (moodChart) {
        moodChart.destroy();
    }
    
    // Prepare data
    const last7Days = [];
    const moodValues = [];
    const moodColors = {
        happy: '#10b981',
        calm: '#3b82f6',
        excited: '#f59e0b',
        sad: '#6366f1',
        anxious: '#ef4444',
        stressed: '#f97316',
        tired: '#8b5cf6',
        angry: '#dc2626'
    };
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        last7Days.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
        
        const dayMood = moodData.find(m => {
            const moodDate = new Date(m.timestamp);
            return moodDate.toDateString() === date.toDateString();
        });
        
        moodValues.push(dayMood ? dayMood.intensity : 0);
    }
    
    moodChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: last7Days,
            datasets: [{
                label: 'Mood Intensity',
                data: moodValues,
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                tension: 0.4,
                fill: true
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
                    max: 10,
                    ticks: {
                        stepSize: 2
                    }
                }
            }
        }
    });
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
    loadMoodHistory();
});
