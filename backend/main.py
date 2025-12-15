from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional
import json
import os
from datetime import datetime
import google.generativeai as genai
from pathlib import Path

# Initialize FastAPI app
app = FastAPI(title="AI Feedback System API")

# Configure CORS for Vercel frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Update with your Vercel domain in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure Gemini AI
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    model = genai.GenerativeModel('gemini-pro')

# Data storage path
DATA_DIR = Path(__file__).parent / "data"
DATA_FILE = DATA_DIR / "feedback.json"

# Ensure data directory exists
DATA_DIR.mkdir(exist_ok=True)
if not DATA_FILE.exists():
    DATA_FILE.write_text("[]")


# Pydantic models
class FeedbackSubmission(BaseModel):
    rating: int = Field(..., ge=1, le=5, description="Star rating from 1 to 5")
    review: str = Field(..., min_length=1, max_length=1000, description="User review text")


class FeedbackResponse(BaseModel):
    id: str
    rating: int
    review: str
    ai_response: str
    ai_summary: str
    recommended_actions: List[str]
    timestamp: str
    sentiment: str


class AnalyticsResponse(BaseModel):
    total_submissions: int
    average_rating: float
    sentiment_distribution: dict
    rating_distribution: dict
    recent_feedback_count: int


# Helper functions
def load_feedback() -> List[dict]:
    """Load feedback data from JSON file"""
    try:
        with open(DATA_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except Exception as e:
        print(f"Error loading feedback: {e}")
        return []


def save_feedback(feedback_list: List[dict]) -> bool:
    """Save feedback data to JSON file"""
    try:
        with open(DATA_FILE, 'w', encoding='utf-8') as f:
            json.dump(feedback_list, f, indent=2, ensure_ascii=False)
        return True
    except Exception as e:
        print(f"Error saving feedback: {e}")
        return False


def generate_ai_response(rating: int, review: str) -> str:
    """Generate user-facing AI response using Gemini"""
    if not GEMINI_API_KEY:
        return f"Thank you for your {rating}-star review! We appreciate your feedback."
    
    try:
        prompt = f"""You are a friendly customer service AI. A user has submitted a {rating}-star review: "{review}"

Generate a warm, personalized response (2-3 sentences) that:
- Thanks them for their feedback
- Acknowledges their specific points
- Is encouraging and professional
- Matches the tone of their rating (enthusiastic for high ratings, empathetic for low ratings)

Response:"""
        
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        print(f"AI Response Error: {e}")
        return f"Thank you for your {rating}-star review! We appreciate your feedback and will use it to improve."


def generate_ai_summary(review: str) -> str:
    """Generate concise summary for admin dashboard"""
    if not GEMINI_API_KEY:
        return review[:100] + "..." if len(review) > 100 else review
    
    try:
        prompt = f"""Summarize this customer review in one concise sentence (max 15 words):
"{review}"

Summary:"""
        
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        print(f"AI Summary Error: {e}")
        return review[:100] + "..." if len(review) > 100 else review


def generate_recommended_actions(rating: int, review: str) -> List[str]:
    """Generate recommended actions for admin"""
    if not GEMINI_API_KEY:
        default_actions = {
            1: ["Immediate follow-up required", "Investigate issue", "Offer compensation"],
            2: ["Contact customer", "Address concerns", "Improve service"],
            3: ["Monitor feedback", "Identify improvement areas", "Follow up if needed"],
            4: ["Maintain quality", "Note positive aspects", "Minor improvements"],
            5: ["Celebrate success", "Share with team", "Request testimonial"]
        }
        return default_actions.get(rating, ["Review feedback"])
    
    try:
        prompt = f"""Based on this {rating}-star review: "{review}"

Generate 3 specific, actionable recommendations for the business team. Be concise and practical.

Recommendations (one per line):"""
        
        response = model.generate_content(prompt)
        actions = [line.strip().lstrip('•-*123456789. ') for line in response.text.strip().split('\n') if line.strip()]
        return actions[:3] if actions else ["Review and respond to feedback"]
    except Exception as e:
        print(f"AI Actions Error: {e}")
        return ["Review feedback", "Take appropriate action"]


def determine_sentiment(rating: int) -> str:
    """Determine sentiment based on rating"""
    if rating >= 4:
        return "positive"
    elif rating == 3:
        return "neutral"
    else:
        return "negative"


# API Endpoints
@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "online",
        "service": "AI Feedback System API",
        "version": "1.0.0"
    }


@app.post("/api/feedback", response_model=FeedbackResponse)
async def submit_feedback(submission: FeedbackSubmission):
    """Submit new feedback with AI processing"""
    try:
        # Generate AI responses
        ai_response = generate_ai_response(submission.rating, submission.review)
        ai_summary = generate_ai_summary(submission.review)
        recommended_actions = generate_recommended_actions(submission.rating, submission.review)
        sentiment = determine_sentiment(submission.rating)
        
        # Create feedback entry
        feedback_entry = {
            "id": datetime.now().strftime("%Y%m%d%H%M%S%f"),
            "rating": submission.rating,
            "review": submission.review,
            "ai_response": ai_response,
            "ai_summary": ai_summary,
            "recommended_actions": recommended_actions,
            "sentiment": sentiment,
            "timestamp": datetime.now().isoformat()
        }
        
        # Load existing feedback
        feedback_list = load_feedback()
        feedback_list.append(feedback_entry)
        
        # Save updated feedback
        if not save_feedback(feedback_list):
            raise HTTPException(status_code=500, detail="Failed to save feedback")
        
        return FeedbackResponse(**feedback_entry)
    
    except Exception as e:
        print(f"Error submitting feedback: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/feedback", response_model=List[FeedbackResponse])
async def get_all_feedback():
    """Get all feedback entries for admin dashboard"""
    try:
        feedback_list = load_feedback()
        # Sort by timestamp, newest first
        feedback_list.sort(key=lambda x: x.get('timestamp', ''), reverse=True)
        return [FeedbackResponse(**fb) for fb in feedback_list]
    except Exception as e:
        print(f"Error retrieving feedback: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/analytics", response_model=AnalyticsResponse)
async def get_analytics():
    """Get analytics data for admin dashboard"""
    try:
        feedback_list = load_feedback()
        
        if not feedback_list:
            return AnalyticsResponse(
                total_submissions=0,
                average_rating=0.0,
                sentiment_distribution={"positive": 0, "neutral": 0, "negative": 0},
                rating_distribution={"1": 0, "2": 0, "3": 0, "4": 0, "5": 0},
                recent_feedback_count=0
            )
        
        # Calculate analytics
        total = len(feedback_list)
        avg_rating = sum(fb['rating'] for fb in feedback_list) / total
        
        # Sentiment distribution
        sentiment_dist = {"positive": 0, "neutral": 0, "negative": 0}
        for fb in feedback_list:
            sentiment = fb.get('sentiment', determine_sentiment(fb['rating']))
            sentiment_dist[sentiment] = sentiment_dist.get(sentiment, 0) + 1
        
        # Rating distribution
        rating_dist = {str(i): 0 for i in range(1, 6)}
        for fb in feedback_list:
            rating_dist[str(fb['rating'])] += 1
        
        # Recent feedback (last 24 hours)
        now = datetime.now()
        recent_count = 0
        for fb in feedback_list:
            try:
                fb_time = datetime.fromisoformat(fb['timestamp'])
                if (now - fb_time).total_seconds() < 86400:
                    recent_count += 1
            except:
                pass
        
        return AnalyticsResponse(
            total_submissions=total,
            average_rating=round(avg_rating, 2),
            sentiment_distribution=sentiment_dist,
            rating_distribution=rating_dist,
            recent_feedback_count=recent_count
        )
    
    except Exception as e:
        print(f"Error calculating analytics: {e}")
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
