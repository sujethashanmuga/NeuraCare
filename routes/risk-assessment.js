const express = require('express');
const router = express.Router();
const PatientDeteriorationRiskAI = require('../services/riskAssessmentAI');
const RiskAssessment = require('../models/RiskAssessment');

const riskAI = new PatientDeteriorationRiskAI();

// Calculate current risk assessment
router.post('/calculate', async (req, res) => {
  try {
    const { userId } = req.body;
    const assessment = await riskAI.calculateRiskScore(userId || 'demo-user');
    
    res.json({
      success: true,
      assessment,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Risk calculation error:', error);
    res.status(500).json({ 
      error: 'Failed to calculate risk assessment',
      details: error.message 
    });
  }
});

// Get latest risk assessment
router.get('/latest', async (req, res) => {
  try {
    const userId = req.query.userId || 'demo-user';
    
    const latestAssessment = await RiskAssessment
      .findOne({ userId })
      .sort({ createdAt: -1 });
    
    if (!latestAssessment) {
      return res.json({ 
        success: false, 
        message: 'No risk assessment found. Please calculate one first.' 
      });
    }
    
    res.json({
      success: true,
      assessment: latestAssessment
    });
  } catch (error) {
    console.error('Get latest assessment error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch latest assessment',
      details: error.message 
    });
  }
});

// Get risk history
router.get('/history', async (req, res) => {
  try {
    const userId = req.query.userId || 'demo-user';
    const days = parseInt(req.query.days) || 30;
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const assessments = await RiskAssessment.find({
      userId,
      createdAt: { $gte: startDate }
    }).sort({ createdAt: -1 });
    
    res.json({
      success: true,
      assessments,
      period: `${days} days`,
      generatedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Risk history error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch risk history',
      details: error.message 
    });
  }
});

// Get risk trends and analytics
router.get('/trends', async (req, res) => {
  try {
    const userId = req.query.userId || 'demo-user';
    const period = req.query.period || '30'; // days
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(period));
    
    const assessments = await RiskAssessment.find({
      userId,
      createdAt: { $gte: startDate }
    }).sort({ createdAt: 1 });
    
    if (assessments.length < 2) {
      return res.json({
        success: true,
        message: 'Insufficient data for trend analysis',
        trends: null,
        recommendations: ['Continue regular health monitoring']
      });
    }
    
    // Calculate trends
    const scores = assessments.map(a => a.riskScore);
    const dates = assessments.map(a => a.createdAt);
    
    const trendAnalysis = {
      period: `${period} days`,
      dataPoints: assessments.length,
      currentScore: scores[scores.length - 1],
      previousScore: scores[0],
      change: scores[scores.length - 1] - scores[0],
      trendDirection: scores[scores.length - 1] > scores[0] ? 'increasing' : 'decreasing',
      averageScore: scores.reduce((sum, score) => sum + score, 0) / scores.length,
      highestScore: Math.max(...scores),
      lowestScore: Math.min(...scores),
      volatility: calculateVolatility(scores)
    };
    
    // Generate trend-based recommendations
    const recommendations = generateTrendRecommendations(trendAnalysis);
    
    res.json({
      success: true,
      trends: trendAnalysis,
      recommendations,
      chartData: {
        dates: dates.map(d => d.toISOString()),
        scores: scores,
        riskLevels: assessments.map(a => a.riskLevel)
      }
    });
  } catch (error) {
    console.error('Risk trends error:', error);
    res.status(500).json({ 
      error: 'Failed to analyze risk trends',
      details: error.message 
    });
  }
});

// Get active alerts
router.get('/alerts', async (req, res) => {
  try {
    const userId = req.query.userId || 'demo-user';
    const acknowledged = req.query.acknowledged === 'true';
    
    const query = { userId };
    if (!acknowledged) {
      query['alerts.acknowledged'] = false;
    }
    
    const latestAssessment = await RiskAssessment.findOne(query).sort({ createdAt: -1 });
    
    if (!latestAssessment || !latestAssessment.alerts || latestAssessment.alerts.length === 0) {
      return res.json({
        success: true,
        alerts: [],
        message: 'No active alerts'
      });
    }
    
    // Filter alerts based on acknowledgment status
    const alerts = latestAssessment.alerts.filter(alert => 
      acknowledged ? true : !alert.acknowledged
    );
    
    res.json({
      success: true,
      alerts: alerts.sort((a, b) => {
        // Sort by severity first, then by timestamp
        const severityOrder = { critical: 3, high: 2, medium: 1, low: 0 };
        const severityDiff = severityOrder[b.severity] - severityOrder[a.severity];
        if (severityDiff !== 0) return severityDiff;
        return new Date(b.timestamp) - new Date(a.timestamp);
      }),
      totalAlerts: latestAssessment.alerts.length,
      unacknowledgedAlerts: latestAssessment.alerts.filter(a => !a.acknowledged).length
    });
  } catch (error) {
    console.error('Alerts error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch alerts',
      details: error.message 
    });
  }
});

// Acknowledge alerts
router.post('/alerts/acknowledge', async (req, res) => {
  try {
    const { userId, alertIds } = req.body;
    
    if (!alertIds || !Array.isArray(alertIds)) {
      return res.status(400).json({ error: 'Alert IDs array is required' });
    }
    
    const latestAssessment = await RiskAssessment.findOne({ 
      userId: userId || 'demo-user' 
    }).sort({ createdAt: -1 });
    
    if (!latestAssessment) {
      return res.status(404).json({ error: 'No risk assessment found' });
    }
    
    // Update acknowledgment status
    latestAssessment.alerts.forEach(alert => {
      if (alertIds.includes(alert._id.toString())) {
        alert.acknowledged = true;
        alert.acknowledgedAt = new Date();
      }
    });
    
    await latestAssessment.save();
    
    res.json({
      success: true,
      message: `Acknowledged ${alertIds.length} alert(s)`,
      acknowledgedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Acknowledge alerts error:', error);
    res.status(500).json({ 
      error: 'Failed to acknowledge alerts',
      details: error.message 
    });
  }
});

// Get risk factors breakdown
router.get('/factors', async (req, res) => {
  try {
    const userId = req.query.userId || 'demo-user';
    
    const latestAssessment = await RiskAssessment
      .findOne({ userId })
      .sort({ createdAt: -1 });
    
    if (!latestAssessment) {
      return res.json({ 
        success: false, 
        message: 'No risk assessment found' 
      });
    }
    
    // Group factors by category
    const factorsByCategory = latestAssessment.riskFactors.reduce((acc, factor) => {
      if (!acc[factor.category]) {
        acc[factor.category] = [];
      }
      acc[factor.category].push(factor);
      return acc;
    }, {});
    
    // Calculate category scores
    const categoryScores = {};
    Object.entries(factorsByCategory).forEach(([category, factors]) => {
      const weightedSum = factors.reduce((sum, factor) => sum + (factor.score * factor.weight), 0);
      const totalWeight = factors.reduce((sum, factor) => sum + factor.weight, 0);
      categoryScores[category] = totalWeight > 0 ? weightedSum / totalWeight : 0;
    });
    
    res.json({
      success: true,
      riskFactors: latestAssessment.riskFactors,
      factorsByCategory,
      categoryScores,
      overallScore: latestAssessment.riskScore,
      riskLevel: latestAssessment.riskLevel
    });
  } catch (error) {
    console.error('Risk factors error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch risk factors',
      details: error.message 
    });
  }
});

// Helper functions
function calculateVolatility(scores) {
  if (scores.length < 2) return 0;
  
  const mean = scores.reduce((sum, score) => sum + score, 0) / scores.length;
  const squaredDiffs = scores.map(score => Math.pow(score - mean, 2));
  const variance = squaredDiffs.reduce((sum, diff) => sum + diff, 0) / scores.length;
  
  return Math.sqrt(variance);
}

function generateTrendRecommendations(trendAnalysis) {
  const recommendations = [];
  
  if (trendAnalysis.trendDirection === 'increasing' && trendAnalysis.change > 10) {
    recommendations.push({
      priority: 'HIGH',
      action: 'Risk score is significantly increasing - seek medical evaluation',
      category: 'Urgent',
      urgency: 'within 24 hours'
    });
  } else if (trendAnalysis.trendDirection === 'decreasing' && trendAnalysis.change < -10) {
    recommendations.push({
      priority: 'LOW',
      action: 'Risk score is improving - continue current health practices',
      category: 'Positive',
      urgency: 'maintain'
    });
  }
  
  if (trendAnalysis.volatility > 15) {
    recommendations.push({
      priority: 'MEDIUM',
      action: 'Health metrics show high volatility - establish more consistent routines',
      category: 'Stability',
      urgency: 'within 1 week'
    });
  }
  
  if (trendAnalysis.averageScore > 60) {
    recommendations.push({
      priority: 'HIGH',
      action: 'Average risk score is elevated - comprehensive health assessment recommended',
      category: 'Preventive',
      urgency: 'within 48 hours'
    });
  }
  
  return recommendations;
}

module.exports = router;
