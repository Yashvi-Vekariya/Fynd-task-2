import { useState } from 'react';

const StarRating = ({ rating, onRatingChange, readonly = false }) => {
    const [hover, setHover] = useState(0);

    return (
        <div className="star-rating">
            {[1, 2, 3, 4, 5].map((star) => (
                <span
                    key={star}
                    className={`star ${(hover || rating) >= star ? 'filled' : ''}`}
                    onClick={() => !readonly && onRatingChange(star)}
                    onMouseEnter={() => !readonly && setHover(star)}
                    onMouseLeave={() => !readonly && setHover(0)}
                    style={{ cursor: readonly ? 'default' : 'pointer' }}
                >
                    ★
                </span>
            ))}
        </div>
    );
};

export default StarRating;
