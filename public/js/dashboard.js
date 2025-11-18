// Dashboard functionality
const API_URL = 'http://localhost:3000/api';

// Mobile menu toggle
document.querySelector('.nav-toggle')?.addEventListener('click', () => {
    document.querySelector('.nav-menu').classList.toggle('active');
});

// Load dashboard data
async function loadDashboardData() {
    try {
        const response = await fetch(`${API_URL}/user/dashboard`);
        const data = await response.json();

        // Update today's stats
        animateValue('todaySteps', 0, data.todayStats.steps, 1000);
        animateValue('todayCalories', 0, data.todayStats.calories, 1000);
        animateValue('todayWater', 0, data.todayStats.water, 1000);
        document.getElementById('todaySleep').textContent = data.todayStats.sleep.toFixed(1);

        // Update weekly progress
        updateProgress('steps', data.weeklyProgress.stepsCompleted, data.weeklyProgress.stepsGoal);
        updateProgress('calories', data.weeklyProgress.caloriesConsumed, data.weeklyProgress.caloriesGoal);
        updateProgress('workouts', data.weeklyProgress.workoutsCompleted, data.weeklyProgress.workoutsGoal);

        // Load recent activities
        loadActivities(data.recentActivities);

        // Load reminders
        loadReminders(data.upcomingReminders);
    } catch (error) {
        console.error('Error loading dashboard:', error);
        // Load demo data if API fails
        loadDemoData();
    }
}

function loadDemoData() {
    // Demo data for when backend is not available
    animateValue('todaySteps', 0, 7234, 1000);
    animateValue('todayCalories', 0, 1650, 1000);
    animateValue('todayWater', 0, 6, 1000);
    document.getElementById('todaySleep').textContent = '7.5';

    updateProgress('steps', 48500, 70000);
    updateProgress('calories', 11200, 14000);
    updateProgress('workouts', 3, 5);

    const demoActivities = [
        { type: 'meal', description: 'Logged breakfast', time: '2 hours ago' },
        { type: 'challenge', description: 'Completed water challenge', time: '4 hours ago' },
        { type: 'mood', description: 'Logged mood: Happy', time: '6 hours ago' }
    ];
    loadActivities(demoActivities);

    const demoReminders = [
        { type: 'medication', description: 'Take Vitamin D', time: '2:00 PM' },
        { type: 'water', description: 'Drink water', time: '3:00 PM' },
        { type: 'exercise', description: 'Evening workout', time: '6:00 PM' }
    ];
    loadReminders(demoReminders);
}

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
        element.textContent = Math.floor(current).toLocaleString();
    }, 16);
}

function updateProgress(type, completed, goal) {
    const percentage = Math.min((completed / goal) * 100, 100);
    
    document.getElementById(`${type}Completed`).textContent = completed.toLocaleString();
    document.getElementById(`${type}Goal`).textContent = goal.toLocaleString();
    document.getElementById(`${type}Percentage`).textContent = `${Math.round(percentage)}%`;
    document.getElementById(`${type}Progress`).style.width = `${percentage}%`;
}

function loadActivities(activities) {
    const activityList = document.getElementById('activityList');
    if (!activityList) return;

    activityList.innerHTML = activities.map(activity => `
        <div class="activity-item fade-in">
            <i class="fas fa-${getActivityIcon(activity.type)}"></i>
            <strong>${activity.description}</strong>
            <small style="display: block; color: var(--text-secondary); margin-top: 0.25rem;">
                ${activity.time}
            </small>
        </div>
    `).join('');
}

function loadReminders(reminders) {
    const remindersList = document.getElementById('remindersList');
    if (!remindersList) return;

    remindersList.innerHTML = reminders.map(reminder => `
        <div class="reminder-item fade-in">
            <i class="fas fa-${getReminderIcon(reminder.type)}"></i>
            <strong>${reminder.description}</strong>
            <small style="display: block; color: var(--text-secondary); margin-top: 0.25rem;">
                ${reminder.time}
            </small>
        </div>
    `).join('');
}

function getActivityIcon(type) {
    const icons = {
        meal: 'utensils',
        challenge: 'trophy',
        mood: 'smile',
        exercise: 'running',
        medication: 'pills'
    };
    return icons[type] || 'circle';
}

function getReminderIcon(type) {
    const icons = {
        medication: 'pills',
        water: 'tint',
        exercise: 'dumbbell',
        meal: 'utensils'
    };
    return icons[type] || 'bell';
}

// Logout function
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('neuracare_user');
        sessionStorage.removeItem('neuracare_user');
        window.location.href = 'login.html';
    }
}

// Initialize dashboard
document.addEventListener('DOMContentLoaded', () => {
    loadDashboardData();
});
