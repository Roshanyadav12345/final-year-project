import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, CheckCircle, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function TenantToursPage() {
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTours();
  }, []);

  const fetchTours = async () => {
    try {
      const res = await api.get('/tours/tenant');
      setTours(res.data);
    } catch (error) {
      console.error('Failed to load tours', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PENDING':
        return <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-bold rounded-full flex items-center"><Clock className="w-3 h-3 mr-1" /> Pending</span>;
      case 'CONFIRMED':
        return <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-bold rounded-full flex items-center"><CheckCircle className="w-3 h-3 mr-1" /> Confirmed</span>;
      case 'REJECTED':
        return <span className="px-3 py-1 bg-red-100 text-red-800 text-xs font-bold rounded-full flex items-center"><XCircle className="w-3 h-3 mr-1" /> Rejected</span>;
      default:
        return <span className="px-3 py-1 bg-gray-100 text-gray-800 text-xs font-bold rounded-full">{status}</span>;
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8 flex justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Property Tours</h1>
          <p className="text-gray-500 mt-1">Manage your scheduled property viewings.</p>
        </div>
      </div>

      {tours.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">No tours scheduled</h3>
          <p className="text-gray-500 mb-6">You haven't requested any property tours yet.</p>
          <Link to="/properties" className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
            Browse Properties
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tours.map((tour) => (
            <div key={tour.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
              <div className="p-5 border-b border-gray-100 bg-gray-50 flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-gray-900 line-clamp-1">{tour.propertyTitle}</h3>
                  <p className="text-xs text-gray-500 mt-1 flex items-center">
                    <MapPin className="w-3 h-3 mr-1" /> View Property Details
                  </p>
                </div>
                {getStatusBadge(tour.status)}
              </div>
              
              <div className="p-5 space-y-4">
                <div className="flex items-center text-gray-700">
                  <Calendar className="w-5 h-5 mr-3 text-blue-500" />
                  <div>
                    <p className="text-xs text-gray-500 font-bold uppercase">Date</p>
                    <p className="font-medium">{new Date(tour.scheduledDate).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  </div>
                </div>
                
                <div className="flex items-center text-gray-700">
                  <Clock className="w-5 h-5 mr-3 text-blue-500" />
                  <div>
                    <p className="text-xs text-gray-500 font-bold uppercase">Time</p>
                    <p className="font-medium">{tour.scheduledTime}</p>
                  </div>
                </div>
              </div>

              <div className="px-5 py-4 border-t border-gray-100 bg-gray-50 flex justify-between items-center">
                <div className="text-sm">
                  <span className="text-gray-500 block text-xs">Listed by</span>
                  <span className="font-bold text-gray-900">{tour.ownerName}</span>
                </div>
                <Link to={`/properties/${tour.propertyId}`} className="text-sm text-blue-600 font-bold hover:text-blue-800">
                  View Listing
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
