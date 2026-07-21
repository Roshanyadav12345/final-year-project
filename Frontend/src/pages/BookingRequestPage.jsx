import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function BookingRequestPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    requestedDate: '',
    message: ''
  });

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const res = await api.get(`/properties/${id}`);
        setProperty(res.data.data);
      } catch (error) {
        toast.error('Failed to load property details');
        navigate('/properties');
      } finally {
        setLoading(false);
      }
    };
    fetchProperty();
  }, [id, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/bookings', {
        propertyId: id,
        ...formData
      });
      toast.success('Booking request sent successfully!');
      navigate('/tenant/bookings');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to request booking');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center">Loading property details...</div>;
  }

  return (
    <div className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="bg-white shadow-lg rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-8 border-b border-gray-200 bg-gray-50">
          <h1 className="text-2xl font-bold text-gray-900">Request Booking</h1>
          <p className="mt-2 text-sm text-gray-500">
            You are requesting to book <span className="font-semibold text-gray-900">{property.title}</span> located at <span className="font-semibold text-gray-900">{property.address}</span>.
          </p>
        </div>
        
        <form onSubmit={handleSubmit} className="px-6 py-8 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">When would you like to move in?</label>
            <input 
              type="date" 
              required 
              min={new Date().toISOString().split('T')[0]}
              value={formData.requestedDate}
              onChange={(e) => setFormData({...formData, requestedDate: e.target.value})}
              className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm px-3 py-2 focus:border-blue-500 focus:ring-blue-500" 
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Message to Owner (Optional)</label>
            <textarea 
              rows="4" 
              placeholder="Hi, I'm interested in this property because..."
              value={formData.message}
              onChange={(e) => setFormData({...formData, message: e.target.value})}
              className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm px-3 py-2 focus:border-blue-500 focus:ring-blue-500"
            ></textarea>
          </div>

          <div className="bg-blue-50 p-4 rounded-md">
            <h4 className="text-sm font-medium text-blue-800">Price Details</h4>
            <p className="mt-1 text-2xl font-bold text-blue-900">Rs. {property.price}</p>
            <p className="text-xs text-blue-600 mt-1">Payment will be required only after the owner confirms your request.</p>
          </div>

          <div className="flex justify-end space-x-3">
            <button 
              type="button" 
              onClick={() => navigate(-1)}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={submitting || !formData.requestedDate}
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400"
            >
              {submitting ? 'Sending Request...' : 'Send Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
