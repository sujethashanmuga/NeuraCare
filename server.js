const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/neuracare';
mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB connected successfully'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/symptoms', require('./routes/symptoms'));
app.use('/api/chatbot', require('./routes/chatbot'));
app.use('/api/prescription', require('./routes/prescription'));
app.use('/api/diet', require('./routes/diet'));
app.use('/api/food', require('./routes/food'));
app.use('/api/challenges', require('./routes/challenges'));
app.use('/api/user', require('./routes/user'));
app.use('/api/risk-assessment', require('./routes/risk-assessment'));

// Serve frontend
app.get('/', (req, res) => {
  // Redirect to login page by default
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!', message: err.message });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 NeuraCare server running on http://localhost:${PORT}`);
});
