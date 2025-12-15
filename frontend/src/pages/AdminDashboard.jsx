import { useState, useEffect } from 'react';
import axios from 'axios';
import StarRating from '../components/StarRating';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const AdminDashboard = () => {
    const [feedbackList, setFeedbackList] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterRating, setFilterRating] = useState('all');

    const fetchData = async () => {
        try {
            const [feedbackRes, analyticsRes] = await Promise.all([
                axios.get(`${API_URL}/api/feedback`),
                axios.get(`${API_URL}/api/analytics`)
            ]);

            setFeedbackList(feedbackRes.data);
            setAnalytics(analyticsRes.data);
            setError(null);
        } catch (err) {
            console.error('Error fetching data:', err);
            setError('Failed to load data. Please check if the backend is running.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();

        // Auto-refresh every 5 seconds
        const interval = setInterval(fetchData, 5000);

        return () => clearInterval(interval);
    }, []);

    const filteredFeedback = feedbackList.filter(fb => {
        const matchesSearch = fb.review.toLowerCase().includes(searchTerm.toLowerCase()) ||
            fb.ai_summary.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRating = filterRating === 'all' || fb.rating === parseInt(filterRating);
        return matchesSearch && matchesRating;
    });

    const formatDate = (timestamp) => {
        const date = new Date(timestamp);
        return date.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <div className="container flex-center" style={{ minHeight: '80vh' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="container">
            <div style={{ paddingTop: '2rem' }}>
                <h1 className="mb-1">Admin Dashboard</h1>
                <p style={{ color: 'var(--gray-600)', marginBottom: '2rem' }}>
                    Monitor feedback and analytics in real-time
                </p>

                {error && (
                    <div className="alert alert-error mb-2">
                        {error}
                    </div>
                )}

                {/* Analytics Cards */}
                {analytics && (
                    <div className="grid grid-4 mb-3">
                        <div className="card stat-card">
                            <div className="stat-value">{analytics.total_submissions}</div>
                            <div className="stat-label">Total Submissions</div>
                        </div>

                        <div className="card stat-card">
                            <div className="stat-value">{analytics.average_rating.toFixed(1)}</div>
                            <div className="stat-label">Average Rating</div>
                        </div>

                        <div className="card stat-card">
                            <div className="stat-value">{analytics.recent_feedback_count}</div>
                            <div className="stat-label">Last 24 Hours</div>
                        </div>

                        <div className="card stat-card">
                            <div className="stat-value">
                                {analytics.sentiment_distribution.positive}
                            </div>
                            <div className="stat-label">Positive Reviews</div>
                        </div>
                    </div>
                )}

                {/* Sentiment Distribution */}
                {analytics && (
                    <div className="card mb-2">
                        <h3 className="mb-1">Sentiment Distribution</h3>
                        <div className="grid grid-3">
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>😊</div>
                                <div className="sentiment-badge sentiment-positive">
                                    Positive: {analytics.sentiment_distribution.positive}
                                </div>
                            </div>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>😐</div>
                                <div className="sentiment-badge sentiment-neutral">
                                    Neutral: {analytics.sentiment_distribution.neutral}
                                </div>
                            </div>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>😞</div>
                                <div className="sentiment-badge sentiment-negative">
                                    Negative: {analytics.sentiment_distribution.negative}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Filters */}
                <div className="card mb-2">
                    <div className="grid grid-2">
                        <div className="form-group" style={{ marginBottom: 0 }}>
                            <label className="form-label">Search</label>
                            <input
                                type="text"
                                className="form-input"
                                placeholder="Search reviews..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <div className="form-group" style={{ marginBottom: 0 }}>
                            <label className="form-label">Filter by Rating</label>
                            <select
                                className="form-input"
                                value={filterRating}
                                onChange={(e) => setFilterRating(e.target.value)}
                            >
                                <option value="all">All Ratings</option>
                                <option value="5">5 Stars</option>
                                <option value="4">4 Stars</option>
                                <option value="3">3 Stars</option>
                                <option value="2">2 Stars</option>
                                <option value="1">1 Star</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Feedback List */}
                <div className="card">
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '1.5rem'
                    }}>
                        <h2 style={{ marginBottom: 0 }}>All Feedback ({filteredFeedback.length})</h2>
                        <div style={{
                            fontSize: '0.85rem',
                            color: 'var(--gray-600)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            fontWeight: '600'
                        }}>
                            <span style={{
                                width: '8px',
                                height: '8px',
                                borderRadius: '50%',
                                background: 'var(--black)',
                                display: 'inline-block',
                                animation: 'pulse 2s infinite'
                            }}></span>
                            Live updating
                        </div>
                    </div>

                    {filteredFeedback.length === 0 ? (
                        <div style={{
                            textAlign: 'center',
                            padding: '3rem',
                            color: 'var(--gray-600)'
                        }}>
                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
                            <p>No feedback yet. Be the first to submit!</p>
                        </div>
                    ) : (
                        <div>
                            {filteredFeedback.map((fb) => (
                                <div key={fb.id} className="feedback-item">
                                    <div className="feedback-header">
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                            <StarRating rating={fb.rating} readonly={true} />
                                            <span className={`sentiment-badge sentiment-${fb.sentiment}`}>
                                                {fb.sentiment}
                                            </span>
                                        </div>
                                        <span className="feedback-time">{formatDate(fb.timestamp)}</span>
                                    </div>

                                    <div className="feedback-review">
                                        <strong>Review:</strong> {fb.review}
                                    </div>

                                    <div className="feedback-summary">
                                        <strong>AI Summary:</strong> {fb.ai_summary}
                                    </div>

                                    <div>
                                        <strong style={{
                                            display: 'block',
                                            marginBottom: '0.5rem',
                                            color: 'var(--black)',
                                            fontSize: '0.9rem'
                                        }}>
                                            Recommended Actions:
                                        </strong>
                                        <div className="feedback-actions">
                                            {fb.recommended_actions.map((action, idx) => (
                                                <span key={idx} className="action-tag">
                                                    {action}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
