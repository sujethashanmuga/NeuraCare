# NeuraCare - Quick Setup Guide

This guide will help you get NeuraCare up and running in minutes.

---

## 🚀 Quick Start (5 Minutes)

### Option 1: Local MongoDB

1. **Install MongoDB** (if not already installed)
   - Windows: Download from https://www.mongodb.com/try/download/community
   - macOS: `brew install mongodb-community`
   - Linux: `sudo apt-get install mongodb`

2. **Start MongoDB**
   ```bash
   # Windows
   net start MongoDB
   
   # macOS/Linux
   sudo systemctl start mongod
   ```

3. **Install Dependencies**
   ```bash
   npm install
   ```

4. **Create .env file**
   ```bash
   # Copy the example file
   cp .env.example .env
   ```

5. **Start the Application**
   ```bash
   npm start
   ```

6. **Open Browser**
   Navigate to: http://localhost:3000

---

### Option 2: MongoDB Atlas (Cloud - Recommended for Demo)

1. **Create MongoDB Atlas Account**
   - Go to https://www.mongodb.com/cloud/atlas
   - Sign up for free
   - Create a new cluster (free tier)

2. **Get Connection String**
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database password

3. **Update .env file**
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/neuracare?retryWrites=true&w=majority
   ```

4. **Install and Start**
   ```bash
   npm install
   npm start
   ```

5. **Access Application**
   http://localhost:3000

---

## 📋 Detailed Setup

### Prerequisites Check

Before starting, verify you have:
- ✅ Node.js v14+ (`node --version`)
- ✅ npm v6+ (`npm --version`)
- ✅ MongoDB installed or Atlas account

### Step-by-Step Installation

#### 1. Clone/Download Project
```bash
cd neuracare2
```

#### 2. Install Dependencies
```bash
npm install
```

This will install:
- express (web framework)
- mongoose (MongoDB ODM)
- cors (cross-origin requests)
- dotenv (environment variables)
- multer (file uploads)
- axios (HTTP client)
- bcryptjs (password hashing)
- jsonwebtoken (authentication)
- tesseract.js (OCR - optional)

#### 3. Configure Environment

Create `.env` file in the root directory:

```env
# Server Configuration
PORT=3000

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/neuracare

# Security (generate your own secret)
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production

# Optional: AI API Keys (not required for demo)
OPENAI_API_KEY=your_openai_api_key_here
EDAMAM_APP_ID=your_edamam_app_id_here
EDAMAM_APP_KEY=your_edamam_app_key_here
```

**Generate JWT Secret:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

#### 4. Create Upload Directories
```bash
mkdir -p uploads/prescriptions
mkdir -p uploads/food
```

#### 5. Start the Server

**Development Mode (with auto-reload):**
```bash
npm run dev
```

**Production Mode:**
```bash
npm start
```

You should see:
```
✅ MongoDB connected successfully
🚀 NeuraCare server running on http://localhost:3000
```

#### 6. Test the Application

Open your browser and visit:
- Dashboard: http://localhost:3000
- Symptom Checker: http://localhost:3000/symptom-checker.html
- Chatbot: http://localhost:3000/chatbot.html
- And more...

---

## 🔧 Configuration Options

### Change Port
Edit `.env`:
```env
PORT=8080
```

### Use Different Database Name
Edit `.env`:
```env
MONGODB_URI=mongodb://localhost:27017/my_health_app
```

### Enable CORS for Specific Origins
Edit `server.js`:
```javascript
app.use(cors({
    origin: 'https://yourdomain.com'
}));
```

---

## 🎯 Demo Mode

NeuraCare works perfectly in demo mode without any external API keys!

**What works without API keys:**
- ✅ All UI features
- ✅ Symptom analysis (built-in knowledge base)
- ✅ Mental health chatbot (NLP logic)
- ✅ Prescription scanning (demo data)
- ✅ Diet planning (BMR/TDEE calculations)
- ✅ Food recognition (sample data)
- ✅ All gamification features
- ✅ Database operations

**Optional enhancements with API keys:**
- 🔑 OpenAI for advanced symptom analysis
- 🔑 Edamam for real food nutrition data
- 🔑 Real OCR with Tesseract.js

---

## 🐛 Common Issues & Solutions

### Issue: MongoDB Connection Failed

**Solution 1:** Check if MongoDB is running
```bash
# Windows
sc query MongoDB

# macOS/Linux
sudo systemctl status mongod
```

**Solution 2:** Use MongoDB Atlas (cloud)
- No local installation needed
- Free tier available
- Update MONGODB_URI in .env

### Issue: Port 3000 Already in Use

**Solution:** Change port in .env
```env
PORT=3001
```

### Issue: Cannot Find Module

**Solution:** Reinstall dependencies
```bash
rm -rf node_modules
npm install
```

### Issue: File Upload Not Working

**Solution:** Create upload directories
```bash
mkdir -p uploads/prescriptions uploads/food
```

### Issue: CORS Error in Browser

**Solution:** Add CORS middleware (already included)
```javascript
app.use(cors());
```

---

## 📱 Mobile Testing

### Test on Mobile Device (Same Network)

1. Find your computer's IP address:
   ```bash
   # Windows
   ipconfig
   
   # macOS/Linux
   ifconfig
   ```

2. On your mobile device, visit:
   ```
   http://YOUR_IP_ADDRESS:3000
   ```
   Example: `http://192.168.1.100:3000`

---

## 🚢 Deployment Options

### Option 1: Heroku

1. Install Heroku CLI
2. Login: `heroku login`
3. Create app: `heroku create neuracare-app`
4. Set environment variables:
   ```bash
   heroku config:set MONGODB_URI=your_atlas_uri
   heroku config:set JWT_SECRET=your_secret
   ```
5. Deploy: `git push heroku main`

### Option 2: Vercel

1. Install Vercel CLI: `npm i -g vercel`
2. Run: `vercel`
3. Follow prompts
4. Set environment variables in Vercel dashboard

### Option 3: DigitalOcean

1. Create a droplet
2. SSH into server
3. Clone repository
4. Install dependencies
5. Use PM2 for process management:
   ```bash
   npm install -g pm2
   pm2 start server.js --name neuracare
   ```

---

## 🔒 Security Checklist

Before deploying to production:

- [ ] Change JWT_SECRET to a strong random value
- [ ] Use environment variables for all secrets
- [ ] Enable HTTPS
- [ ] Implement rate limiting
- [ ] Add input validation
- [ ] Sanitize user inputs
- [ ] Set up proper CORS policies
- [ ] Use helmet.js for security headers
- [ ] Implement user authentication
- [ ] Regular security updates

---

## 📊 Performance Tips

1. **Enable Compression**
   ```bash
   npm install compression
   ```
   ```javascript
   const compression = require('compression');
   app.use(compression());
   ```

2. **Use PM2 for Production**
   ```bash
   npm install -g pm2
   pm2 start server.js -i max
   ```

3. **MongoDB Indexing**
   Add indexes to frequently queried fields

4. **Caching**
   Implement Redis for session storage

---

## 🧪 Testing

### Manual Testing Checklist

- [ ] Dashboard loads correctly
- [ ] Symptom checker analyzes symptoms
- [ ] Chatbot responds to messages
- [ ] Prescription upload works
- [ ] Diet plan generates
- [ ] Food recognition processes images
- [ ] Challenges can be created and updated
- [ ] All charts display correctly
- [ ] Mobile responsive design works

### API Testing with Postman

Import the API endpoints and test:
1. Create a Postman collection
2. Add all API endpoints
3. Test each endpoint
4. Verify responses

---

## 📚 Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Mongoose Guide](https://mongoosejs.com/docs/guide.html)
- [Chart.js Documentation](https://www.chartjs.org/docs/)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)

---

## 💡 Tips for Hackathon Demo

1. **Prepare Demo Data**
   - Pre-populate some challenges
   - Add sample mood entries
   - Upload test prescriptions

2. **Highlight Key Features**
   - Show AI symptom analysis
   - Demonstrate chatbot conversation
   - Display gamification with confetti
   - Show responsive design on mobile

3. **Have Backup Plan**
   - Screenshots of features
   - Video recording of demo
   - Offline mode ready

4. **Practice Your Pitch**
   - 2-minute overview
   - Focus on problem-solution
   - Emphasize AI integration

---

## 🎓 Learning Resources

Want to understand the code better?

- **JavaScript**: MDN Web Docs
- **Node.js**: Node.js official guides
- **MongoDB**: MongoDB University (free courses)
- **REST APIs**: RESTful API design guide
- **Frontend**: HTML/CSS/JS tutorials

---

## ✅ Verification

After setup, verify everything works:

```bash
# Check server is running
curl http://localhost:3000

# Check API endpoint
curl http://localhost:3000/api/user/dashboard

# Check MongoDB connection
# Should see "MongoDB connected" in console
```

---

## 🆘 Need Help?

If you encounter issues:

1. Check the console for error messages
2. Verify all dependencies are installed
3. Ensure MongoDB is running
4. Check .env file configuration
5. Review the troubleshooting section
6. Open an issue on GitHub

---

**You're all set! Enjoy building with NeuraCare! 🎉**
