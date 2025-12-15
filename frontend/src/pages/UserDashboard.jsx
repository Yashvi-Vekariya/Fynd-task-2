import { useState } from 'react';
import axios from 'axios';
import StarRating from '../components/StarRating';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const UserDashboard = () => {
    const [rating, setRating] = useState(0);
    const [review, setReview] = useState('');
    const [loading, setLoading] = useState(false);
    const [aiResponse, setAiResponse] = useState(null);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (rating === 0) {
            setError('Please select a star rating');
            return;
        }

        if (review.trim().length === 0) {
            setError('Please write a review');
            return;
        }

        setLoading(true);
        setError(null);
        setAiResponse(null);

        try {
            const response = await axios.post(`${API_URL}/api/feedback`, {
                rating,
                review: review.trim()
            });

            setAiResponse(response.data);

            // Reset form
            setRating(0);
            setReview('');

            // Clear AI response after 10 seconds
            setTimeout(() => {
                setAiResponse(null);
            }, 10000);

        } catch (err) {
            console.error('Error submitting feedback:', err);
            setError(err.response?.data?.detail || 'Failed to submit feedback. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container">
            <div style={{ maxWidth: '600px', margin: '0 auto', paddingTop: '2rem' }}>
                <h1 className="text-center mb-2">Share Your Feedback</h1>
                <p className="text-center" style={{ color: 'var(--gray-600)', marginBottom: '2rem' }}>
                    We value your opinion! Let us know how we're doing.
                </p>

                <div className="card card-glass">
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">How would you rate your experience?</label>
                            <div className="flex-center" style={{ padding: '1rem 0' }}>
                                <StarRating rating={rating} onRatingChange={setRating} />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Tell us more about your experience</label>
                            <textarea
                                className="form-textarea"
                                value={review}
                                onChange={(e) => setReview(e.target.value)}
                                placeholder="Share your thoughts, suggestions, or concerns..."
                                maxLength={1000}
                                disabled={loading}
                            />
                            <div style={{ textAlign: 'right', fontSize: '0.85rem', color: 'var(--gray-500)', marginTop: '0.5rem' }}>
                                {review.length}/1000
                            </div>
                        </div>

                        {error && (
                            <div className="alert alert-error">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ width: '100%' }}
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '3px' }}></div>
                                    Processing...
                                </>
                            ) : (
                                'Submit Feedback'
                            )}
                        </button>
                    </form>
                </div>

                {aiResponse && (
                    <div className="card card-glass mt-2 fade-in">
                        <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span>🤖</span> AI Response
                        </h3>
                        <p style={{ fontSize: '1.1rem', lineHeight: '1.8' }}>
                            {aiResponse.ai_response}
                        </p>
                        <div style={{
                            marginTop: '1rem',
                            paddingTop: '1rem',
                            borderTop: '2px solid var(--black)',
                            fontSize: '0.9rem',
                            color: 'var(--gray-600)',
                            fontWeight: '600'
                        }}>
                            ✓ Your feedback has been recorded. Thank you!
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default UserDashboard;
