# NeuraCare - AI-Powered Health & Wellness Platform

![NeuraCare](https://img.shields.io/badge/NeuraCare-AI%20Health-6366f1)
![License](https://img.shields.io/badge/license-MIT-green)
![Node](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen)

**NeuraCare** is an AI-powered health and wellness web application designed to make healthcare personal, interactive, and intelligent. Users can check symptoms, chat with a mental health companion, scan prescriptions, plan diets, recognize foods from photos, and complete gamified health challenges.

Perfect for hackathons — visually engaging, fully demoable, and practical.

---

## 🌟 Features

### 1. **AI Symptom Checker**
- Analyze symptoms using AI-powered medical knowledge base
- Get possible conditions with confidence scores
- Receive personalized health recommendations
- Urgency level assessment

### 2. **Mental Health Chatbot**
- Conversational AI companion for mental wellness
- Mood tracking with visual charts
- Sentiment analysis and personalized responses
- Crisis resources and coping strategies

### 3. **AI Prescription Scanner**
- Upload prescription images (OCR-ready)
- Extract medication names, dosage, and frequency
- Set medication reminders
- Digital prescription storage

### 4. **AI Diet Planner & Calorie Tracker**
- Personalized meal plans based on BMR/TDEE calculations
- Macro tracking (protein, carbs, fat)
- Food database search
- Daily nutrition summary with charts

### 5. **Food Recognition & Nutrient Estimator**
- AI-powered food recognition from images
- Instant nutrition information
- Health score calculation
- Alternative food suggestions

### 6. **Gamified Health Challenges**
- Create custom health challenges
- Track progress with streaks
- Earn badges and points
- Leaderboard competition
- Confetti animations for achievements

---

## 🛠️ Tech Stack

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Modern styling with CSS Grid/Flexbox
- **Vanilla JavaScript** - No frameworks, pure JS
- **Chart.js** - Data visualization
- **Font Awesome** - Icons

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **Multer** - File uploads
- **Tesseract.js** - OCR (ready for integration)

### AI/ML (Free Tier Ready)
- OpenAI GPT-3.5-turbo (optional)
- Hugging Face models (optional)
- Custom NLP logic for demo
- TensorFlow.js (ready for integration)

---

## 📦 Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Step 1: Clone the Repository
```bash
git clone <repository-url>
cd neuracare2
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Configure Environment Variables
Create a `.env` file in the root directory:
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/neuracare
JWT_SECRET=your_jwt_secret_key_here
OPENAI_API_KEY=your_openai_api_key_here (optional)
EDAMAM_APP_ID=your_edamam_app_id_here (optional)
EDAMAM_APP_KEY=your_edamam_app_key_here (optional)
```

### Step 4: Start MongoDB
Make sure MongoDB is running on your system:
```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
```

Or use MongoDB Atlas (cloud):
- Sign up at https://www.mongodb.com/cloud/atlas
- Create a cluster and get your connection string
- Update `MONGODB_URI` in `.env`

### Step 5: Start the Application
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

### Step 6: Access the Application
Open your browser and navigate to:
```
http://localhost:3000
```

---

## 📁 Project Structure

```
neuracare2/
├── models/              # MongoDB schemas
│   ├── User.js
│   ├── MoodEntry.js
│   ├── Prescription.js
│   ├── Challenge.js
│   └── DietEntry.js
├── routes/              # API endpoints
│   ├── symptoms.js
│   ├── chatbot.js
│   ├── prescription.js
│   ├── diet.js
│   ├── food.js
│   ├── challenges.js
│   └── user.js
├── public/              # Frontend files
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── dashboard.js
│   │   ├── symptom-checker.js
│   │   ├── chatbot.js
│   │   ├── prescription.js
│   │   ├── diet.js
│   │   ├── food-recognition.js
│   │   └── challenges.js
│   ├── index.html
│   ├── symptom-checker.html
│   ├── chatbot.html
│   ├── prescription.html
│   ├── diet.html
│   ├── food-recognition.html
│   └── challenges.html
├── uploads/             # User uploaded files
├── server.js            # Main server file
├── package.json
├── .env.example
└── README.md
```

---

## 🚀 API Endpoints

### Symptoms
- `POST /api/symptoms/analyze` - Analyze symptoms

### Chatbot
- `POST /api/chatbot/chat` - Send message to chatbot
- `POST /api/chatbot/mood` - Save mood entry
- `GET /api/chatbot/mood/history` - Get mood history

### Prescription
- `POST /api/prescription/scan` - Upload and scan prescription
- `GET /api/prescription/list` - Get all prescriptions
- `POST /api/prescription/reminder` - Set medication reminder

### Diet
- `POST /api/diet/plan` - Generate personalized diet plan
- `POST /api/diet/log` - Log a meal
- `GET /api/diet/summary` - Get daily nutrition summary
- `GET /api/diet/search` - Search food database

### Food Recognition
- `POST /api/food/recognize` - Recognize food from image
- `POST /api/food/estimate` - Estimate nutrition from description

### Challenges
- `GET /api/challenges/list` - Get all challenges
- `POST /api/challenges/create` - Create new challenge
- `PUT /api/challenges/:id/progress` - Update challenge progress
- `GET /api/challenges/stats` - Get user statistics
- `GET /api/challenges/leaderboard` - Get leaderboard

### User
- `GET /api/user/profile` - Get user profile
- `GET /api/user/dashboard` - Get dashboard data

---

## 🎨 Features Showcase

### Responsive Design
- Mobile-first approach
- Works on desktop, tablet, and mobile
- Touch-friendly interface

### Visual Elements
- Animated progress bars
- Interactive charts (Chart.js)
- Confetti animations for achievements
- Smooth transitions and hover effects
- Color-coded health indicators

### User Experience
- Intuitive navigation
- Real-time feedback
- Loading states
- Error handling
- Empty states

---

## 🔧 Customization

### Adding AI Models

#### OpenAI Integration
Update `routes/symptoms.js` or `routes/chatbot.js`:
```javascript
const openai = require('openai');
const configuration = new openai.Configuration({
    apiKey: process.env.OPENAI_API_KEY,
});
const client = new openai.OpenAIApi(configuration);

// Use in your route
const response = await client.createChatCompletion({
    model: "gpt-3.5-turbo",
    messages: [{ role: "user", content: userMessage }],
});
```

#### Tesseract.js for OCR
Update `routes/prescription.js`:
```javascript
const Tesseract = require('tesseract.js');

const { data: { text } } = await Tesseract.recognize(
    imagePath,
    'eng',
    { logger: m => console.log(m) }
);
```

### Styling
Modify `public/css/style.css` to change colors, fonts, or layout.

### Database Schema
Update models in `models/` directory to add new fields.

---

## 🐛 Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check connection string in `.env`
- Verify network access if using MongoDB Atlas

### Port Already in Use
Change the port in `.env`:
```env
PORT=3001
```

### File Upload Issues
- Check `uploads/` directory exists
- Verify file size limits in `routes/prescription.js` and `routes/food.js`

### API Errors
- Check browser console for errors
- Verify API endpoints are correct
- Ensure backend server is running

---

## 📝 Demo Mode

The application works in demo mode without external API keys:
- Symptom checker uses built-in medical knowledge base
- Chatbot uses NLP-based response generation
- Prescription scanner returns sample data
- Food recognition returns demo results
- All features are fully functional for demonstration

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 🎯 Future Enhancements

- [ ] User authentication and authorization
- [ ] Real-time notifications
- [ ] Integration with wearable devices
- [ ] Telemedicine video consultations
- [ ] AI-powered workout recommendations
- [ ] Social features and community support
- [ ] Multi-language support
- [ ] Progressive Web App (PWA)
- [ ] Voice commands
- [ ] Export health reports as PDF

---

## 👥 Authors

- **Your Name** - Initial work

---

## 🙏 Acknowledgments

- Chart.js for beautiful charts
- Font Awesome for icons
- MongoDB for database
- Express.js community
- All open-source contributors

---

## 📞 Support

For support, email support@neuracare.com or open an issue in the repository.

---

## 🌐 Demo

Live demo: [Coming Soon]

---

**Made with ❤️ for healthier lives**
