import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { MapPin, Bed, Bath, Square, Calendar, CheckCircle, Home, User, Phone, Mail, Star, Play, Camera, ShieldCheck } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';
import ReviewForm from '../components/ReviewForm';
import MortgageCalculator from '../components/MortgageCalculator';
import TourBookingModal from '../components/TourBookingModal';
import MessageOwnerModal from '../components/MessageOwnerModal';

export default function PropertyDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  
  const [property, setProperty] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(null);
  const [viewMode, setViewMode] = useState('gallery'); // 'gallery' | 'virtual_tour'

  // Booking Modal State
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showTourModal, setShowTourModal] = useState(false);
  const [showChatModal, setShowChatModal] = useState(false);
  const [bookingData, setBookingData] = useState({
    moveInDate: '',
    message: ''
  });

  useEffect(() => {
    fetchPropertyDetails();
    fetchReviews();
  }, [id]);

  const fetchPropertyDetails = async () => {
    try {
      const res = await api.get(`/properties/${id}`);
      if (res.data.success) {
        setProperty(res.data.data);
        if (res.data.data.images && res.data.data.images.length > 0) {
          setActiveImage(res.data.data.images[0].imageUrl);
        }
      }
    } catch (error) {
      toast.error('Failed to load property details');
      navigate('/properties');
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const res = await api.get(`/reviews/property/${id}`);
      if (res.data.success) {
        setReviews(res.data.data);
      }
    } catch (error) {
      console.error('Failed to load reviews');
    }
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to request a booking');
      navigate('/login');
      return;
    }
    if (user.role !== 'TENANT') {
      toast.error('Only tenants can book properties');
      return;
    }

    try {
      const payload = {
        propertyId: id,
        requestedDate: bookingData.moveInDate,
        message: bookingData.message
      };
      const res = await api.post('/bookings', payload);
      if (res.data.success) {
        toast.success('Booking requested successfully!');
        setShowBookingModal(false);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit booking request');
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;
  }

  if (!property) return <div className="text-center py-20 text-gray-500">Property not found</div>;

  // Calculate average rating
  const avgRating = reviews.length > 0 
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) 
    : 0;

  return (
    <div className="bg-gray-50 min-h-screen pb-12">
      {/* Image Gallery Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row gap-6">
            {/* Main Image */}
            <div className="flex-1">
              <div className="flex justify-end mb-4 gap-2">
                <button 
                  onClick={() => setViewMode('gallery')}
                  className={`px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 transition-all ${viewMode === 'gallery' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                >
                  <Camera size={16} /> Gallery
                </button>
                <button 
                  onClick={() => setViewMode('virtual_tour')}
                  className={`px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 transition-all ${viewMode === 'virtual_tour' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                >
                  <Play size={16} /> Virtual Tour
                </button>
              </div>

              <div className="aspect-[16/9] md:aspect-[21/9] bg-gray-200 rounded-2xl overflow-hidden shadow-sm relative group cursor-pointer">
                {viewMode === 'virtual_tour' ? (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gray-900 text-white p-6 text-center">
                    <div className="w-20 h-20 bg-blue-600/30 rounded-full flex items-center justify-center mb-4 animate-pulse">
                      <Play className="w-10 h-10 text-blue-400 ml-1" />
                    </div>
                    <h3 className="text-2xl font-bold mb-2">360° Virtual Tour</h3>
                    <p className="text-gray-400">Interactive walkthrough coming soon for this property.</p>
                  </div>
                ) : activeImage ? (
                  <>
                    <img src={activeImage} alt={property.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors"></div>
                  </>
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <Home className="w-16 h-16" />
                  </div>
                )}
                
                {property.vacantSoon && (
                  <span className="absolute top-4 left-4 px-4 py-1.5 rounded-full text-sm font-bold bg-yellow-400 text-yellow-900 shadow-lg animate-pulse z-10">
                    Vacant Soon!
                  </span>
                )}
              </div>
              {/* Thumbnail Gallery */}
              {property.images && property.images.length > 1 && (
                <div className="flex gap-4 mt-4 overflow-x-auto pb-2 scrollbar-hide">
                  {property.images.map((img, idx) => (
                    <button
                      key={img.id || idx}
                      onClick={() => setActiveImage(img.imageUrl)}
                      className={`flex-shrink-0 h-20 w-32 rounded-lg overflow-hidden border-2 transition-all ${activeImage === img.imageUrl ? 'border-blue-600 shadow-md scale-105' : 'border-transparent opacity-70 hover:opacity-100'}`}
                    >
                      <img src={img.imageUrl} alt={`Thumbnail ${idx}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Details (Left Col) */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <span className="inline-block px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold tracking-wider uppercase mb-3">
                    {property.type}
                  </span>
                  <h1 className="text-3xl font-extrabold text-gray-900 mb-2">{property.title}</h1>
                  <p className="text-lg text-gray-600 flex items-center">
                    <MapPin className="w-5 h-5 mr-2 text-blue-500" /> {property.address}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-black text-blue-600">Rs. {property.price.toLocaleString()}</p>
                  <p className="text-sm text-gray-500 font-medium">per month</p>
                </div>
              </div>

              {/* Review summary badge */}
              {reviews.length > 0 && (
                <div className="flex items-center mt-2 mb-6 text-sm">
                  <div className="flex items-center text-yellow-400 mr-2">
                    <Star className="w-5 h-5 fill-current" />
                  </div>
                  <span className="font-bold text-gray-900 mr-1">{avgRating}</span>
                  <span className="text-gray-500">({reviews.length} reviews)</span>
                </div>
              )}

              <div className="flex flex-wrap gap-6 py-6 border-y border-gray-100 mt-6">
                {property.bedrooms && (
                  <div className="flex items-center">
                    <div className="p-3 bg-indigo-50 rounded-lg mr-3">
                      <Bed className="w-6 h-6 text-indigo-600" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-500">Bedrooms</p>
                      <p className="font-extrabold text-gray-900 text-lg">{property.bedrooms}</p>
                    </div>
                  </div>
                )}
                {property.bathrooms && (
                  <div className="flex items-center">
                    <div className="p-3 bg-cyan-50 rounded-lg mr-3">
                      <Bath className="w-6 h-6 text-cyan-600" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-500">Bathrooms</p>
                      <p className="font-extrabold text-gray-900 text-lg">{property.bathrooms}</p>
                    </div>
                  </div>
                )}
                {property.area && (
                  <div className="flex items-center">
                    <div className="p-3 bg-emerald-50 rounded-lg mr-3">
                      <Square className="w-6 h-6 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-500">Area</p>
                      <p className="font-extrabold text-gray-900 text-lg">{property.area} sqft</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-8">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Description</h2>
                <div className="prose max-w-none text-gray-600 leading-relaxed whitespace-pre-wrap">
                  {property.description}
                </div>
              </div>
            </div>

            {/* Ratings & Reviews Section */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <Star className="w-6 h-6 mr-2 text-yellow-400 fill-current" />
                Ratings & Reviews
              </h2>
              
              {reviews.length === 0 ? (
                <p className="text-gray-500 italic">No reviews yet. Be the first to review this property after renting!</p>
              ) : (
                <div className="space-y-6">
                  {reviews.map(review => (
                    <div key={review.id} className="border-b border-gray-100 pb-6 last:border-0">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold">
                            {review.tenantName.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-gray-900">{review.tenantName}</p>
                            <p className="text-xs text-gray-500">{new Date(review.createdAt).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div className="flex text-yellow-400">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`w-4 h-4 ${i < review.rating ? 'fill-current' : 'text-gray-300'}`} />
                          ))}
                        </div>
                      </div>
                      <p className="text-gray-700 mt-3">{review.comment}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Only show review form if logged in as TENANT */}
              {user?.role === 'TENANT' && (
                <ReviewForm propertyId={id} onReviewAdded={fetchReviews} />
              )}
            </div>

            {/* Mortgage Calculator Section */}
            <div className="mt-8">
              <MortgageCalculator propertyPrice={property.price} />
            </div>

          </div>

          {/* Sidebar (Right Col) */}
          <div className="space-y-6">
            
            {/* Booking Card */}
            <div className="bg-white p-6 rounded-2xl shadow-lg border-t-4 border-blue-600 sticky top-24">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Interested?</h3>
              
              {property.isVerified ? (
                <div className="mb-6 bg-blue-50 p-4 rounded-xl border border-blue-100">
                  <div className="flex items-start">
                    <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
                    <div>
                      <h4 className="font-bold text-blue-900">Verified Listing</h4>
                      <p className="text-sm text-blue-800 mt-1">This property has been inspected and verified by Mero Ghar.</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mb-6 bg-amber-50 p-4 rounded-xl border border-amber-100">
                  <div className="flex items-start">
                    <CheckCircle className="w-5 h-5 text-amber-600 mt-0.5 mr-3 flex-shrink-0" />
                    <div>
                      <h4 className="font-bold text-amber-900">Awaiting Inspection</h4>
                      <p className="text-sm text-amber-800 mt-1">This listing has not been verified by an inspector yet.</p>
                    </div>
                  </div>
                </div>
              )}

              {user?.role === 'TENANT' ? (
                <div className="space-y-3">
                  {property.status === 'BOOKED' ? (
                    <button 
                      disabled
                      className="w-full bg-gray-400 text-white font-bold py-4 rounded-xl shadow-md cursor-not-allowed"
                    >
                      Property Already Booked
                    </button>
                  ) : (
                    <button 
                      onClick={() => setShowBookingModal(true)}
                      className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl shadow-md hover:bg-blue-700 hover:shadow-lg transition-all"
                    >
                      Request to Book
                    </button>
                  )}
                  <button 
                    onClick={() => setShowTourModal(true)}
                    className="w-full bg-white text-blue-600 border-2 border-blue-600 font-bold py-3.5 rounded-xl hover:bg-blue-50 transition-colors"
                  >
                    Schedule a Tour
                  </button>
                </div>
              ) : user ? (
                <div className="bg-gray-100 p-4 rounded-lg text-center text-gray-600 font-medium">
                  Log in as a Tenant to request booking or tours
                </div>
              ) : (
                <div className="space-y-3">
                  <button 
                    onClick={() => navigate('/login')}
                    className="w-full bg-gray-900 text-white font-bold py-4 rounded-xl hover:bg-gray-800 transition-colors"
                  >
                    Log in to Book
                  </button>
                  <button 
                    onClick={() => navigate('/login')}
                    className="w-full bg-white text-gray-900 border-2 border-gray-900 font-bold py-3.5 rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    Log in to Schedule Tour
                  </button>
                </div>
              )}
              <p className="text-xs text-center text-gray-400 mt-4">You won't be charged yet</p>
            </div>

            {/* Owner Info Card */}
            {property.owner && (
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Listed By</h3>
                <div className="flex items-center mb-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-inner">
                    {property.owner.name.charAt(0)}
                  </div>
                  <div className="ml-4 flex-1">
                    <div className="flex items-center">
                      <p className="font-bold text-gray-900 text-lg mr-2">{property.owner.name}</p>
                      {property.owner.isVerified && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
                          <ShieldCheck className="w-3 h-3 mr-1" />
                          Verified
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500">Property Owner</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center text-gray-600 bg-gray-50 p-2 rounded-lg">
                    <Mail className="w-4 h-4 mr-3 text-blue-500" />
                    <span className="text-sm">{property.owner.email}</span>
                  </div>
                  {property.owner.phone && (
                    <div className="flex items-center text-gray-600 bg-gray-50 p-2 rounded-lg">
                      <Phone className="w-4 h-4 mr-3 text-blue-500" />
                      <span className="text-sm">{property.owner.phone}</span>
                    </div>
                  )}
                  
                  {user?.role === 'TENANT' && (
                    <button 
                      onClick={() => setShowChatModal(true)}
                      className="w-full mt-2 bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-700 font-bold py-3 rounded-lg flex items-center justify-center hover:from-blue-200 hover:to-indigo-200 transition-colors"
                    >
                      Message Owner
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 relative animate-fade-in-up">
            <button 
              onClick={() => setShowBookingModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
            
            <h2 className="text-2xl font-extrabold text-gray-900 mb-2">Request to Book</h2>
            <p className="text-gray-500 mb-6">{property.title}</p>
            
            <form onSubmit={handleBookingSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Proposed Move-in Date</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Calendar className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={bookingData.moveInDate}
                    onChange={(e) => setBookingData({...bookingData, moveInDate: e.target.value})}
                    className="pl-10 block w-full border border-gray-300 rounded-lg py-3 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 font-medium"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Message to Owner (Optional)</label>
                <textarea
                  rows="4"
                  placeholder="Introduce yourself and why you're interested..."
                  value={bookingData.message}
                  onChange={(e) => setBookingData({...bookingData, message: e.target.value})}
                  className="block w-full border border-gray-300 rounded-lg py-3 px-4 focus:ring-blue-500 focus:border-blue-500 bg-gray-50"
                ></textarea>
              </div>

              <div className="bg-blue-50 p-4 rounded-xl">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600 font-medium">Monthly Rent</span>
                  <span className="font-bold text-gray-900">Rs. {property.price.toLocaleString()}</span>
                </div>
                <p className="text-xs text-blue-800 text-center mt-2">No payment is required to send a request.</p>
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl shadow-md hover:bg-blue-700 hover:shadow-lg transition-all"
              >
                Submit Request
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Tour Booking Modal */}
      <TourBookingModal 
        isOpen={showTourModal} 
        onClose={() => setShowTourModal(false)} 
        propertyTitle={property.title} 
        propertyId={property.id}
      />

      {/* Message Owner Modal */}
      {property.owner && (
        <MessageOwnerModal 
          isOpen={showChatModal} 
          onClose={() => setShowChatModal(false)} 
          ownerName={property.owner.name} 
          ownerId={property.owner.id}
          propertyId={property.id}
        />
      )}
    </div>
  );
}
