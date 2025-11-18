const express = require('express');
const router = express.Router();
const axios = require('axios');

// AI Symptom Analysis (Using free logic + optional OpenAI)
router.post('/analyze', async (req, res) => {
  try {
    const { symptoms, age, gender, duration } = req.body;

    if (!symptoms || symptoms.length === 0) {
      return res.status(400).json({ error: 'Please provide symptoms' });
    }

    // Demo AI response with medical knowledge base
    const analysis = generateSymptomAnalysis(symptoms, age, gender, duration);
    
    res.json(analysis);
  } catch (error) {
    console.error('Symptom analysis error:', error);
    res.status(500).json({ error: 'Failed to analyze symptoms' });
  }
});

// Generate symptom analysis (Demo AI logic)
function generateSymptomAnalysis(symptoms, age, gender, duration) {
  const symptomLower = symptoms.map(s => s.toLowerCase());
  
  // Medical knowledge base
  const conditions = {
    'common_cold': {
      symptoms: ['cough', 'runny nose', 'sore throat', 'sneezing', 'congestion'],
      severity: 'mild',
      description: 'Common Cold',
      recommendations: [
        'Rest and stay hydrated',
        'Use over-the-counter cold medications',
        'Gargle with warm salt water',
        'Use a humidifier'
      ]
    },
    'flu': {
      symptoms: ['fever', 'body aches', 'fatigue', 'cough', 'headache', 'chills'],
      severity: 'moderate',
      description: 'Influenza (Flu)',
      recommendations: [
        'Get plenty of rest',
        'Stay hydrated with fluids',
        'Take fever reducers like acetaminophen',
        'Consult a doctor if symptoms worsen'
      ]
    },
    'migraine': {
      symptoms: ['headache', 'nausea', 'sensitivity to light', 'dizziness'],
      severity: 'moderate',
      description: 'Migraine Headache',
      recommendations: [
        'Rest in a dark, quiet room',
        'Apply cold compress to forehead',
        'Stay hydrated',
        'Consider preventive medications with doctor'
      ]
    },
    'anxiety': {
      symptoms: ['chest pain', 'rapid heartbeat', 'shortness of breath', 'sweating', 'nervousness'],
      severity: 'moderate',
      description: 'Anxiety or Panic Attack',
      recommendations: [
        'Practice deep breathing exercises',
        'Try progressive muscle relaxation',
        'Consider speaking with a mental health professional',
        'Regular exercise and meditation'
      ]
    },
    'allergies': {
      symptoms: ['sneezing', 'itchy eyes', 'runny nose', 'congestion', 'watery eyes'],
      severity: 'mild',
      description: 'Allergic Reaction',
      recommendations: [
        'Avoid known allergens',
        'Use antihistamine medications',
        'Keep windows closed during high pollen days',
        'Consider allergy testing'
      ]
    },
    'gastritis': {
      symptoms: ['stomach pain', 'nausea', 'bloating', 'indigestion', 'loss of appetite'],
      severity: 'moderate',
      description: 'Gastritis or Indigestion',
      recommendations: [
        'Eat smaller, more frequent meals',
        'Avoid spicy and acidic foods',
        'Reduce stress',
        'Consider antacids or consult a doctor'
      ]
    }
  };

  // Match symptoms to conditions
  let matches = [];
  for (const [key, condition] of Object.entries(conditions)) {
    let matchCount = 0;
    for (const symptom of symptomLower) {
      if (condition.symptoms.some(s => symptom.includes(s) || s.includes(symptom))) {
        matchCount++;
      }
    }
    if (matchCount > 0) {
      matches.push({
        condition: condition.description,
        confidence: Math.min((matchCount / condition.symptoms.length) * 100, 95),
        severity: condition.severity,
        recommendations: condition.recommendations
      });
    }
  }

  // Sort by confidence
  matches.sort((a, b) => b.confidence - a.confidence);

  // If no matches, provide general advice
  if (matches.length === 0) {
    matches.push({
      condition: 'General Health Concern',
      confidence: 50,
      severity: 'unknown',
      recommendations: [
        'Monitor your symptoms closely',
        'Stay hydrated and get adequate rest',
        'Consult a healthcare provider if symptoms persist',
        'Keep a symptom diary'
      ]
    });
  }

  return {
    possibleConditions: matches.slice(0, 3),
    urgency: determineUrgency(symptoms, matches),
    disclaimer: '⚠️ This is an AI-generated analysis and should not replace professional medical advice. Please consult a healthcare provider for accurate diagnosis.',
    timestamp: new Date().toISOString()
  };
}

function determineUrgency(symptoms, matches) {
  const emergencySymptoms = ['chest pain', 'difficulty breathing', 'severe bleeding', 'loss of consciousness', 'severe headache'];
  const hasEmergency = symptoms.some(s => 
    emergencySymptoms.some(e => s.toLowerCase().includes(e))
  );

  if (hasEmergency) {
    return 'HIGH - Seek immediate medical attention';
  } else if (matches.length > 0 && matches[0].severity === 'moderate') {
    return 'MEDIUM - Consult a doctor within 24-48 hours';
  } else {
    return 'LOW - Monitor symptoms and seek care if they worsen';
  }
}

module.exports = router;
