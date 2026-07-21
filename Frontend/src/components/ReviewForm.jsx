import { useState } from 'react';
import api from '../api/axios';
import { Star } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ReviewForm({ propertyId, onReviewAdded }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      toast.error('Please select a star rating');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/reviews', {
        propertyId,
        rating,
        comment
      });
      if (res.data.success) {
        toast.success(res.data.message);
        setRating(0);
        setComment('');
        if (onReviewAdded) onReviewAdded();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to post review');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-gray-50 rounded-xl p-6 border border-gray-200 mt-8">
      <h3 className="text-lg font-bold text-gray-900 mb-4">Leave a Review</h3>
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
          <div className="flex space-x-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                type="button"
                key={star}
                className="focus:outline-none transition-transform hover:scale-110"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
              >
                <Star 
                  className={`w-8 h-8 ${(hoverRating || rating) >= star ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} 
                />
              </button>
            ))}
          </div>
        </div>
        
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Your Comment</label>
          <textarea
            rows="3"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            required
            placeholder="Tell us about your experience living here..."
            className="w-full rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500 bg-white py-2 px-3 border shadow-sm"
          ></textarea>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed shadow-sm"
        >
          {submitting ? 'Posting...' : 'Post Review'}
        </button>
      </form>
    </div>
  );
}
