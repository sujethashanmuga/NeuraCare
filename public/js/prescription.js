// Prescription Scanner functionality
const API_URL = 'http://localhost:3000/api';

// Mobile menu toggle
document.querySelector('.nav-toggle')?.addEventListener('click', () => {
    document.querySelector('.nav-menu').classList.toggle('active');
});

// File upload handling
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('prescriptionFile');
const imagePreview = document.getElementById('imagePreview');
const previewImage = document.getElementById('previewImage');
const scanButton = document.getElementById('scanButton');

uploadArea.addEventListener('click', () => {
    fileInput.click();
});

uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = 'var(--primary-color)';
    uploadArea.style.background = 'var(--light-bg)';
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.style.borderColor = 'var(--border-color)';
    uploadArea.style.background = 'white';
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = 'var(--border-color)';
    uploadArea.style.background = 'white';
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        handleFileSelect(files[0]);
    }
});

fileInput.addEventListener('change', (e) => {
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
        scanButton.disabled = false;
    };
    reader.readAsDataURL(file);
}

document.getElementById('removeImage').addEventListener('click', () => {
    fileInput.value = '';
    uploadArea.style.display = 'block';
    imagePreview.style.display = 'none';
    scanButton.disabled = true;
    document.getElementById('scanResults').style.display = 'none';
});

// Scan prescription
document.getElementById('prescriptionForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const file = fileInput.files[0];
    if (!file) return;
    
    const formData = new FormData();
    formData.append('prescription', file);
    
    scanButton.disabled = true;
    scanButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Scanning...';
    
    try {
        const response = await fetch(`${API_URL}/prescription/scan`, {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            displayScanResults(data.prescription);
            loadPrescriptions();
        }
    } catch (error) {
        console.error('Error scanning prescription:', error);
        alert('Failed to scan prescription. Please try again.');
    } finally {
        scanButton.disabled = false;
        scanButton.innerHTML = '<i class="fas fa-search"></i> Scan Prescription';
    }
});

function displayScanResults(prescription) {
    const resultsDiv = document.getElementById('scanResults');
    const extractedData = document.getElementById('extractedData');
    
    let html = `
        <div class="fade-in">
            <div style="margin-bottom: 1.5rem;">
                <p><strong>Doctor:</strong> ${prescription.doctorName}</p>
                <p><strong>Date:</strong> ${new Date(prescription.date).toLocaleDateString()}</p>
            </div>
            
            <h3 style="margin-bottom: 1rem;">Medications:</h3>
            ${prescription.medications.map((med, index) => `
                <div class="medication-card" style="animation-delay: ${index * 0.1}s">
                    <h4 style="color: var(--primary-color); margin-bottom: 0.5rem;">${med.name}</h4>
                    <p><strong>Dosage:</strong> ${med.dosage}</p>
                    <p><strong>Frequency:</strong> ${med.frequency}</p>
                    <p><strong>Duration:</strong> ${med.duration}</p>
                    <p><strong>Instructions:</strong> ${med.instructions}</p>
                    <button class="btn btn-secondary btn-sm" onclick="setReminder('${med.name}', '${med.frequency}')">
                        <i class="fas fa-bell"></i> Set Reminder
                    </button>
                </div>
            `).join('')}
        </div>
    `;
    
    extractedData.innerHTML = html;
    resultsDiv.style.display = 'block';
}

// Load prescriptions list
async function loadPrescriptions() {
    try {
        const response = await fetch(`${API_URL}/prescription/list`);
        const prescriptions = await response.json();
        
        const listDiv = document.getElementById('prescriptionsList');
        
        if (prescriptions.length === 0) {
            listDiv.innerHTML = '<p class="empty-state">No prescriptions yet. Upload one to get started!</p>';
            return;
        }
        
        listDiv.innerHTML = prescriptions.map(prescription => `
            <div class="medication-card fade-in" style="margin-bottom: 1rem;">
                <div style="display: flex; justify-content: space-between; align-items: start;">
                    <div>
                        <h4 style="color: var(--primary-color);">${prescription.doctorName}</h4>
                        <p style="color: var(--text-secondary); font-size: 0.9rem;">
                            ${new Date(prescription.date).toLocaleDateString()}
                        </p>
                    </div>
                    <span style="background: var(--primary-color); color: white; padding: 0.25rem 0.75rem; border-radius: 1rem; font-size: 0.9rem;">
                        ${prescription.medications.length} meds
                    </span>
                </div>
                <div style="margin-top: 0.5rem;">
                    ${prescription.medications.slice(0, 2).map(med => `
                        <p style="font-size: 0.9rem;">• ${med.name} - ${med.dosage}</p>
                    `).join('')}
                    ${prescription.medications.length > 2 ? `<p style="font-size: 0.9rem; color: var(--text-secondary);">+${prescription.medications.length - 2} more</p>` : ''}
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading prescriptions:', error);
    }
}

// Reminder modal
const reminderModal = document.getElementById('reminderModal');
const addReminderBtn = document.getElementById('addReminder');
const closeModal = document.querySelector('.close');

addReminderBtn?.addEventListener('click', () => {
    reminderModal.style.display = 'block';
});

closeModal?.addEventListener('click', () => {
    reminderModal.style.display = 'none';
});

window.addEventListener('click', (e) => {
    if (e.target === reminderModal) {
        reminderModal.style.display = 'none';
    }
});

function setReminder(medicationName, frequency) {
    document.getElementById('medicationName').value = medicationName;
    document.getElementById('reminderTimes').value = frequency;
    reminderModal.style.display = 'block';
}

// Save reminder
document.getElementById('reminderForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const medicationName = document.getElementById('medicationName').value;
    const times = document.getElementById('reminderTimes').value;
    const startDate = document.getElementById('startDate').value;
    
    try {
        const response = await fetch(`${API_URL}/prescription/reminder`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                medicationName,
                times,
                startDate
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert('Reminder set successfully!');
            reminderModal.style.display = 'none';
            document.getElementById('reminderForm').reset();
        }
    } catch (error) {
        console.error('Error setting reminder:', error);
        alert('Failed to set reminder. Please try again.');
    }
});

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadPrescriptions();
    
    // Set default start date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('startDate').value = today;
});
