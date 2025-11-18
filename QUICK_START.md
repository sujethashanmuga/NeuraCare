# NeuraCare - Quick Start Guide

## ⚡ Get Started in 3 Steps

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Setup Environment
Copy `.env.example` to `.env` and configure:
```bash
cp .env.example .env
```

Edit `.env` file:
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/neuracare
JWT_SECRET=your_secret_key_here
```

### Step 3: Start Application
```bash
# Make sure MongoDB is running first!
npm start
```

Visit: **http://localhost:3000**

---

## 🎯 Using MongoDB Atlas (Recommended)

Don't have MongoDB installed? Use MongoDB Atlas (free cloud database):

1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up and create a free cluster
3. Get your connection string
4. Update `.env`:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/neuracare
   ```

---

## 🚀 Features to Try

1. **Dashboard** - View your health stats
2. **Symptom Checker** - Analyze symptoms with AI
3. **Mental Health Chatbot** - Chat with AI companion
4. **Prescription Scanner** - Upload prescription images
5. **Diet Planner** - Get personalized meal plans
6. **Food Recognition** - Scan food for nutrition info
7. **Health Challenges** - Gamify your wellness journey

---

## 🎮 Demo Mode

All features work without API keys! The app uses:
- Built-in medical knowledge base
- NLP-based chatbot responses
- Demo OCR data
- Local nutrition calculations

---

## 🐛 Troubleshooting

**MongoDB not connecting?**
- Use MongoDB Atlas (cloud) instead
- Or install MongoDB locally

**Port already in use?**
- Change PORT in `.env` to 3001 or 8080

**Need help?**
- Check `SETUP_GUIDE.md` for detailed instructions
- Review `README.md` for full documentation

---

**Happy coding! 🎉**
