import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { Home, Calendar, CreditCard, Key } from 'lucide-react';
import toast from 'react-hot-toast';
import EmptyState from '../components/EmptyState';

export default function ActivePropertiesPage() {
  const [activeProperties, setActiveProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActiveProperties();
  }, []);

  const fetchActiveProperties = async () => {
    try {
      const res = await api.get('/bookings/my');
      if (res.data.success) {
        // Filter for active properties (confirmed and deposit paid / rent due date set)
        const active = res.data.data.filter(b => b.status === 'CONFIRMED' && b.nextRentDueDate != null);
        setActiveProperties(active);
      }
    } catch (error) {
      toast.error('Failed to load active properties');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center mb-8">
        <div className="p-3 bg-blue-100 rounded-lg mr-4">
          <Key className="w-8 h-8 text-blue-600" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">My Active Properties</h1>
          <p className="text-gray-500 mt-1">Manage the properties you are currently renting and pay your monthly rent.</p>
        </div>
      </div>

      {activeProperties.length === 0 ? (
        <EmptyState 
          icon={Home}
          title="No Active Properties"
          message="You are not currently renting any properties."
          actionText="Find a Property"
          actionLink="/properties"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {activeProperties.map(booking => (
            <div key={booking.id} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow flex flex-col">
              <div className="p-6 flex-1">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">
                      <Link to={`/properties/${booking.property.id}`} className="hover:text-blue-600">
                        {booking.property.title}
                      </Link>
                    </h3>
                    <p className="text-sm text-gray-500 flex items-center mt-1">
                      <Home className="w-4 h-4 mr-1" /> {booking.property.address}
                    </p>
                  </div>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Active
                  </span>
                </div>
                
                <div className="bg-gray-50 rounded-xl p-4 mb-6 border border-gray-100">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-gray-500 font-medium">Monthly Rent</span>
                    <span className="text-lg font-bold text-blue-600">Rs. {booking.property.price}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500 font-medium">Next Due Date</span>
                    <span className="text-sm font-bold text-gray-900 flex items-center">
                      <Calendar className="w-4 h-4 mr-1 text-gray-400" /> {booking.nextRentDueDate}
                    </span>
                  </div>
                </div>
              </div>
              <div className="p-6 pt-0 mt-auto">
                <Link 
                  to={`/tenant/payment?bookingId=${booking.id}&type=RENT`}
                  className="w-full flex justify-center items-center px-4 py-3 border border-transparent text-sm font-bold rounded-xl text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-sm"
                >
                  <CreditCard className="w-5 h-5 mr-2" /> Pay Monthly Rent
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
