const MoodEntry = require('../models/MoodEntry');
const DietEntry = require('../models/DietEntry');
const RiskAssessment = require('../models/RiskAssessment');

class PatientDeteriorationRiskAI {
  constructor() {
    this.riskWeights = {
      // Physical health factors (40% total)
      symptoms: 0.15,
      vitals: 0.10,
      activity: 0.08,
      sleep: 0.07,
      
      // Mental health factors (35% total)
      mood: 0.20,
      stress: 0.10,
      anxiety: 0.05,
      
      // Nutritional factors (15% total)
      diet: 0.10,
      hydration: 0.05,
      
      // Medication adherence (10% total)
      medication: 0.10
    };
    
    this.riskThresholds = {
      LOW: { min: 0, max: 30, color: '#10b981', alert: 'info' },
      MEDIUM: { min: 31, max: 60, color: '#f59e0b', alert: 'warning' },
      HIGH: { min: 61, max: 80, color: '#ef4444', alert: 'danger' },
      CRITICAL: { min: 81, max: 100, color: '#dc2626', alert: 'critical' }
    };
  }

  async calculateRiskScore(userId = 'demo-user') {
    try {
      // Gather data from all sources
      const [symptomsData, moodData, dietData, medicationData] = await Promise.all([
        this.getSymptomsData(userId),
        this.getMoodData(userId),
        this.getDietData(userId),
        this.getMedicationData(userId)
      ]);

      // Calculate individual risk factors
      const riskFactors = await this.calculateRiskFactors(symptomsData, moodData, dietData, medicationData);
      
      // Calculate weighted risk score
      const riskScore = this.calculateWeightedScore(riskFactors);
      
      // Determine risk level
      const riskLevel = this.getRiskLevel(riskScore);
      
      // Generate recommendations
      const recommendations = this.generateRecommendations(riskFactors, riskLevel);
      
      // Analyze trends
      const healthTrends = await this.analyzeHealthTrends(userId, riskFactors);
      
      // Generate alerts
      const alerts = this.generateAlerts(riskFactors, riskLevel);
      
      // Create risk assessment
      const assessment = new RiskAssessment({
        userId,
        riskScore,
        riskLevel,
        riskFactors,
        recommendations,
        healthTrends,
        alerts,
        dataSources: {
          symptoms: { lastUpdate: symptomsData.lastUpdate, dataPoints: symptomsData.count },
          mood: { lastUpdate: moodData.lastUpdate, dataPoints: moodData.count },
          diet: { lastUpdate: dietData.lastUpdate, dataPoints: dietData.count },
          medications: { lastUpdate: medicationData.lastUpdate, dataPoints: medicationData.count },
          activity: { lastUpdate: new Date(), dataPoints: 0 } // TODO: Implement activity tracking
        },
        nextAssessment: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours from now
      });

      await assessment.save();
      return assessment;
    } catch (error) {
      console.error('Risk calculation error:', error);
      throw error;
    }
  }

  async getSymptomsData(userId) {
    // Mock symptoms data - in real implementation, this would query symptoms database
    return {
      count: 5,
      lastUpdate: new Date(),
      symptoms: ['headache', 'fatigue', 'anxiety', 'insomnia', 'nausea'],
      severity: [3, 4, 6, 5, 2], // 1-10 scale
      urgency: ['low', 'medium', 'high', 'medium', 'low']
    };
  }

  async getMoodData(userId) {
    try {
      const moodHistory = await MoodEntry.find({
        userId,
        timestamp: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
      }).sort({ timestamp: -1 });

      if (moodHistory.length === 0) {
        return { count: 0, lastUpdate: new Date(), avgIntensity: 0, moodDistribution: {} };
      }

      const avgIntensity = moodHistory.reduce((sum, entry) => sum + entry.intensity, 0) / moodHistory.length;
      const moodDistribution = moodHistory.reduce((acc, entry) => {
        acc[entry.mood] = (acc[entry.mood] || 0) + 1;
        return acc;
      }, {});

      return {
        count: moodHistory.length,
        lastUpdate: moodHistory[0].timestamp,
        avgIntensity,
        moodDistribution,
        recentMoods: moodHistory.slice(0, 5)
      };
    } catch (error) {
      console.error('Mood data error:', error);
      return { count: 0, lastUpdate: new Date(), avgIntensity: 0, moodDistribution: {} };
    }
  }

  async getDietData(userId) {
    try {
      const dietHistory = await DietEntry.find({
        userId,
        date: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
      }).sort({ date: -1 });

      if (dietHistory.length === 0) {
        return { count: 0, lastUpdate: new Date(), avgCalories: 0, nutritionScore: 50 };
      }

      const totalCalories = dietHistory.reduce((sum, entry) => sum + (entry.totalCalories || 0), 0);
      const avgCalories = totalCalories / dietHistory.length;
      
      // Calculate nutrition score based on balance
      const nutritionScore = this.calculateNutritionScore(dietHistory);

      return {
        count: dietHistory.length,
        lastUpdate: dietHistory[0].date,
        avgCalories,
        nutritionScore,
        recentMeals: dietHistory.slice(0, 10)
      };
    } catch (error) {
      console.error('Diet data error:', error);
      return { count: 0, lastUpdate: new Date(), avgCalories: 0, nutritionScore: 50 };
    }
  }

  async getMedicationData(userId) {
    // Mock medication data - in real implementation, this would query prescription database
    return {
      count: 3,
      lastUpdate: new Date(),
      adherence: 0.75, // 75% adherence rate
      missedDoses: 2,
      medications: ['Lisinopril', 'Metformin', 'Vitamin D']
    };
  }

  calculateNutritionScore(dietHistory) {
    let score = 50; // Base score
    
    // Check calorie balance (ideal 2000-2500 per day)
    const avgCalories = dietHistory.reduce((sum, entry) => sum + (entry.totalCalories || 0), 0) / dietHistory.length;
    if (avgCalories >= 1800 && avgCalories <= 2500) {
      score += 20;
    } else if (avgCalories < 1200 || avgCalories > 3000) {
      score -= 15;
    }

    // Check protein intake
    const avgProtein = dietHistory.reduce((sum, entry) => sum + (entry.totalProtein || 0), 0) / dietHistory.length;
    if (avgProtein >= 50 && avgProtein <= 100) {
      score += 10;
    } else if (avgProtein < 30) {
      score -= 10;
    }

    // Check meal regularity
    const mealsPerDay = dietHistory.length / 7;
    if (mealsPerDay >= 2.5 && mealsPerDay <= 3.5) {
      score += 10;
    } else if (mealsPerDay < 2) {
      score -= 10;
    }

    return Math.max(0, Math.min(100, score));
  }

  async calculateRiskFactors(symptomsData, moodData, dietData, medicationData) {
    const riskFactors = [];

    // Symptoms risk factor
    if (symptomsData.count > 0) {
      const avgSeverity = symptomsData.severity.reduce((sum, sev) => sum + sev, 0) / symptomsData.severity.length;
      const highUrgencyCount = symptomsData.urgency.filter(u => u === 'high').length;
      
      let symptomsScore = 0;
      if (avgSeverity > 6) symptomsScore += 30;
      if (highUrgencyCount > 0) symptomsScore += highUrgencyCount * 15;
      if (symptomsData.count > 5) symptomsScore += 20;

      riskFactors.push({
        category: 'Physical',
        factor: 'Symptom Severity',
        weight: this.riskWeights.symptoms,
        score: Math.min(100, symptomsScore),
        description: `Analysis of ${symptomsData.count} recent symptoms with average severity ${avgSeverity.toFixed(1)}/10`,
        severity: symptomsScore > 50 ? 'high' : symptomsScore > 25 ? 'medium' : 'low'
      });
    }

    // Mood risk factor
    if (moodData.count > 0) {
      const negativeMoods = ['sad', 'anxious', 'stressed', 'angry', 'tired'];
      const negativeCount = Object.entries(moodData.moodDistribution)
        .filter(([mood]) => negativeMoods.includes(mood))
        .reduce((sum, [, count]) => sum + count, 0);
      
      const negativeRatio = moodData.count > 0 ? negativeCount / moodData.count : 0;
      let moodScore = negativeRatio * 100;
      
      if (moodData.avgIntensity > 7) moodScore += 20;
      if (negativeRatio > 0.6) moodScore += 30;

      riskFactors.push({
        category: 'Mental',
        factor: 'Mood Stability',
        weight: this.riskWeights.mood,
        score: Math.min(100, moodScore),
        description: `${(negativeRatio * 100).toFixed(1)}% negative mood entries with average intensity ${moodData.avgIntensity.toFixed(1)}/10`,
        severity: moodScore > 60 ? 'high' : moodScore > 30 ? 'medium' : 'low'
      });
    }

    // Diet risk factor
    if (dietData.count > 0) {
      const dietScore = 100 - dietData.nutritionScore; // Invert so higher = worse
      
      riskFactors.push({
        category: 'Nutritional',
        factor: 'Diet Quality',
        weight: this.riskWeights.diet,
        score: dietScore,
        description: `Nutrition score: ${dietData.nutritionScore}/100 based on calorie balance and meal regularity`,
        severity: dietScore > 50 ? 'high' : dietScore > 25 ? 'medium' : 'low'
      });
    }

    // Medication adherence risk factor
    if (medicationData.count > 0) {
      const adherenceScore = (1 - medicationData.adherence) * 100;
      
      riskFactors.push({
        category: 'Medication',
        factor: 'Medication Adherence',
        weight: this.riskWeights.medication,
        score: adherenceScore,
        description: `${(medicationData.adherence * 100).toFixed(1)}% adherence rate with ${medicationData.missedDoses} missed doses`,
        severity: adherenceScore > 30 ? 'high' : adherenceScore > 15 ? 'medium' : 'low'
      });
    }

    return riskFactors;
  }

  calculateWeightedScore(riskFactors) {
    const totalWeight = Object.values(this.riskWeights).reduce((sum, weight) => sum + weight, 0);
    let weightedScore = 0;

    riskFactors.forEach(factor => {
      weightedScore += factor.score * factor.weight;
    });

    // Normalize to 0-100 scale
    return Math.min(100, Math.max(0, weightedScore / totalWeight * 100));
  }

  getRiskLevel(score) {
    for (const [level, config] of Object.entries(this.riskThresholds)) {
      if (score >= config.min && score <= config.max) {
        return level;
      }
    }
    return 'LOW';
  }

  generateRecommendations(riskFactors, riskLevel) {
    const recommendations = [];

    riskFactors.forEach(factor => {
      if (factor.score > 30) {
        switch (factor.factor) {
          case 'Symptom Severity':
            recommendations.push({
              priority: factor.score > 60 ? 'HIGH' : 'MEDIUM',
              action: 'Schedule medical consultation for symptom evaluation',
              category: 'Medical',
              urgency: factor.score > 60 ? 'immediate' : 'within 48 hours'
            });
            break;
          case 'Mood Stability':
            recommendations.push({
              priority: factor.score > 60 ? 'HIGH' : 'MEDIUM',
              action: 'Consider mental health support or counseling',
              category: 'Mental Health',
              urgency: factor.score > 60 ? 'within 24 hours' : 'within 72 hours'
            });
            break;
          case 'Diet Quality':
            recommendations.push({
              priority: 'MEDIUM',
              action: 'Consult with nutritionist for dietary improvements',
              category: 'Nutrition',
              urgency: 'within 1 week'
            });
            break;
          case 'Medication Adherence':
            recommendations.push({
              priority: factor.score > 30 ? 'HIGH' : 'MEDIUM',
              action: 'Review medication schedule and set up reminders',
              category: 'Medication',
              urgency: factor.score > 30 ? 'immediate' : 'within 48 hours'
            });
            break;
        }
      }
    });

    return recommendations;
  }

  async analyzeHealthTrends(userId, currentFactors) {
    // Get previous assessments for trend analysis
    const previousAssessments = await RiskAssessment.find({
      userId,
      createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
    }).sort({ createdAt: -1 }).limit(7);

    if (previousAssessments.length < 2) {
      return {
        overall: { trend: 'stable', change: 0, period: 'insufficient data' },
        categories: {
          physical: { trend: 'stable', score: 50 },
          mental: { trend: 'stable', score: 50 },
          nutritional: { trend: 'stable', score: 50 },
          medication: { trend: 'stable', score: 50 }
        }
      };
    }

    const latestScore = previousAssessments[0].riskScore;
    const previousScore = previousAssessments[1].riskScore;
    const change = ((latestScore - previousScore) / previousScore) * 100;

    let trend = 'stable';
    if (Math.abs(change) > 10) {
      trend = change > 0 ? 'declining' : 'improving';
    }

    return {
      overall: { trend, change: Math.abs(change), period: '7 days' },
      categories: {
        physical: { trend: 'stable', score: 50 }, // TODO: Calculate per-category trends
        mental: { trend: 'stable', score: 50 },
        nutritional: { trend: 'stable', score: 50 },
        medication: { trend: 'stable', score: 50 }
      }
    };
  }

  generateAlerts(riskFactors, riskLevel) {
    const alerts = [];

    riskFactors.forEach(factor => {
      if (factor.score > 70) {
        alerts.push({
          type: 'CRITICAL_RISK_FACTOR',
          severity: 'critical',
          message: `Critical risk detected in ${factor.category}: ${factor.factor}`,
          timestamp: new Date(),
          acknowledged: false
        });
      } else if (factor.score > 50) {
        alerts.push({
          type: 'HIGH_RISK_FACTOR',
          severity: 'high',
          message: `High risk detected in ${factor.category}: ${factor.factor}`,
          timestamp: new Date(),
          acknowledged: false
        });
      }
    });

    // Add overall risk level alerts
    if (riskLevel === 'CRITICAL') {
      alerts.push({
        type: 'OVERALL_CRITICAL_RISK',
        severity: 'critical',
        message: 'Overall patient health risk level is CRITICAL - immediate attention required',
        timestamp: new Date(),
        acknowledged: false
      });
    } else if (riskLevel === 'HIGH') {
      alerts.push({
        type: 'OVERALL_HIGH_RISK',
        severity: 'high',
        message: 'Overall patient health risk level is HIGH - medical consultation recommended',
        timestamp: new Date(),
        acknowledged: false
      });
    }

    return alerts;
  }
}

module.exports = PatientDeteriorationRiskAI;
