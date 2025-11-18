const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Prescription = require('../models/Prescription');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/prescriptions';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error('Only images (JPEG, PNG) and PDF files are allowed'));
    }
  }
});

// Upload and scan prescription
router.post('/scan', upload.single('prescription'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a prescription image' });
    }

    const imageUrl = `/uploads/prescriptions/${req.file.filename}`;
    
    // Simulate OCR extraction (In production, use Tesseract.js)
    const extractedData = simulateOCRExtraction(req.file.filename);
    
    const prescription = new Prescription({
      medications: extractedData.medications,
      doctorName: extractedData.doctorName,
      date: extractedData.date,
      imageUrl,
      extractedText: extractedData.rawText
    });

    await prescription.save();
    
    res.json({
      success: true,
      prescription,
      message: 'Prescription scanned successfully'
    });
  } catch (error) {
    console.error('Prescription scan error:', error);
    res.status(500).json({ error: 'Failed to scan prescription' });
  }
});

// Get all prescriptions
router.get('/list', async (req, res) => {
  try {
    const prescriptions = await Prescription.find().sort({ createdAt: -1 });
    res.json(prescriptions);
  } catch (error) {
    console.error('Prescription list error:', error);
    res.status(500).json({ error: 'Failed to fetch prescriptions' });
  }
});

// Get prescription by ID
router.get('/:id', async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id);
    if (!prescription) {
      return res.status(404).json({ error: 'Prescription not found' });
    }
    res.json(prescription);
  } catch (error) {
    console.error('Prescription fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch prescription' });
  }
});

// Simulate OCR extraction (Demo version)
function simulateOCRExtraction(filename) {
  // In production, this would use Tesseract.js to extract text from image
  // For demo purposes, we'll return sample data
  
  const sampleMedications = [
    {
      name: 'Amoxicillin',
      dosage: '500mg',
      frequency: 'Three times daily',
      duration: '7 days',
      instructions: 'Take with food'
    },
    {
      name: 'Ibuprofen',
      dosage: '400mg',
      frequency: 'As needed',
      duration: '5 days',
      instructions: 'Take after meals for pain relief'
    }
  ];

  return {
    medications: sampleMedications,
    doctorName: 'Dr. Sarah Johnson',
    date: new Date(),
    rawText: 'Rx: Amoxicillin 500mg TID x 7 days, Ibuprofen 400mg PRN x 5 days'
  };
}

// Set medication reminder
router.post('/reminder', async (req, res) => {
  try {
    const { medicationName, times, startDate } = req.body;
    
    // In a full implementation, this would integrate with a notification system
    res.json({
      success: true,
      message: `Reminder set for ${medicationName}`,
      reminder: {
        medication: medicationName,
        times,
        startDate,
        active: true
      }
    });
  } catch (error) {
    console.error('Reminder error:', error);
    res.status(500).json({ error: 'Failed to set reminder' });
  }
});

module.exports = router;
