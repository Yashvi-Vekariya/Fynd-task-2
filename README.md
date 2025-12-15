# Two-Dashboard AI Feedback System

A modern web application with AI-powered feedback analysis featuring separate user and admin dashboards.

## 🌟 Features

### User Dashboard
- ⭐ Interactive star rating (1-5 stars)
- 📝 Review submission form
- 🤖 AI-generated personalized responses
- ✨ Beautiful, responsive UI with animations

### Admin Dashboard
- 📊 Real-time analytics and statistics
- 📈 Sentiment distribution analysis
- 🔍 Search and filter functionality
- 🔄 Live-updating feedback list (auto-refresh every 5s)
- 💡 AI-generated summaries and recommended actions

## 🛠️ Tech Stack

**Backend:**
- Python 3.11
- FastAPI
- Google Gemini AI
- JSON file storage

**Frontend:**
- React 18
- Vite
- React Router
- Axios

## 📦 Project Structure

```
Fynd-task-2/
├── backend/
│   ├── main.py                 # FastAPI application
│   ├── requirements.txt        # Python dependencies
│   ├── render.yaml            # Render deployment config
│   ├── .env.example           # Environment variables template
│   └── data/
│       └── feedback.json      # Data storage (auto-created)
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   └── StarRating.jsx
    │   ├── pages/
    │   │   ├── UserDashboard.jsx
    │   │   └── AdminDashboard.jsx
    │   ├── App.jsx
    │   └── index.css
    ├── vercel.json            # Vercel deployment config
    ├── .env.example           # Environment variables template
    └── package.json
```

## 🚀 Local Development Setup

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create virtual environment:
```bash
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create `.env` file:
```bash
cp .env.example .env
```

5. Get your free Gemini API key:
   - Visit: https://makersuite.google.com/app/apikey
   - Copy your API key
   - Add to `.env` file: `GEMINI_API_KEY=your_key_here`

6. Run the backend:
```bash
uvicorn main:app --reload
```

Backend will be available at: `http://localhost:8000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
cp .env.example .env
```

4. Run the frontend:
```bash
npm run dev
```

Frontend will be available at: `http://localhost:5173`

## 🌐 Deployment

### Backend Deployment (Render)

1. Push your code to GitHub
2. Go to [Render Dashboard](https://dashboard.render.com/)
3. Click "New +" → "Web Service"
4. Connect your GitHub repository
5. Configure:
   - **Name**: ai-feedback-backend
   - **Environment**: Python 3
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
6. Add environment variable:
   - **Key**: `GEMINI_API_KEY`
   - **Value**: Your Gemini API key
7. Click "Create Web Service"
8. Copy your backend URL (e.g., `https://your-app.onrender.com`)

### Frontend Deployment (Vercel)

1. Push your code to GitHub
2. Go to [Vercel Dashboard](https://vercel.com/dashboard)
3. Click "Add New..." → "Project"
4. Import your GitHub repository
5. Configure:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
6. Add environment variable:
   - **Key**: `VITE_API_URL`
   - **Value**: Your Render backend URL
7. Click "Deploy"

## 📡 API Endpoints

### POST `/api/feedback`
Submit new feedback with AI processing

**Request:**
```json
{
  "rating": 5,
  "review": "Great service!"
}
```

**Response:**
```json
{
  "id": "20231214223000123456",
  "rating": 5,
  "review": "Great service!",
  "ai_response": "Thank you for your wonderful 5-star review!...",
  "ai_summary": "Customer praises excellent service quality",
  "recommended_actions": ["Share with team", "Request testimonial"],
  "sentiment": "positive",
  "timestamp": "2023-12-14T22:30:00.123456"
}
```

### GET `/api/feedback`
Get all feedback entries

### GET `/api/analytics`
Get analytics data

**Response:**
```json
{
  "total_submissions": 42,
  "average_rating": 4.2,
  "sentiment_distribution": {
    "positive": 30,
    "neutral": 8,
    "negative": 4
  },
  "rating_distribution": {
    "1": 2, "2": 2, "3": 8, "4": 15, "5": 15
  },
  "recent_feedback_count": 5
}
```

## 🎨 Design Features

- 🌙 Dark mode with glassmorphism effects
- 🎨 Vibrant gradient accents
- ✨ Smooth animations and transitions
- 📱 Fully responsive design
- ⚡ Fast and optimized performance

## 🔑 Environment Variables

### Backend (.env)
```
GEMINI_API_KEY=your_gemini_api_key_here
CORS_ORIGINS=http://localhost:5173,https://your-app.vercel.app
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:8000  # Local
# VITE_API_URL=https://your-backend.onrender.com  # Production
```

## 🧪 Testing

1. Start both backend and frontend locally
2. Open `http://localhost:5173` in your browser
3. Submit feedback through User Dashboard
4. Check Admin Dashboard for real-time updates
5. Verify AI responses and analytics

## 📝 Notes

- The backend uses JSON file storage which persists on Render's free tier
- Admin dashboard auto-refreshes every 5 seconds
- AI responses are generated using Google Gemini API
- For production, consider upgrading to a database (PostgreSQL/MongoDB)

## 🤝 Support

For issues or questions, please check:
- Backend API health: `https://your-backend.onrender.com/`
- Frontend deployment: Vercel dashboard
- API documentation: `https://your-backend.onrender.com/docs`

## 📄 License

MIT License - feel free to use this project for your needs!
