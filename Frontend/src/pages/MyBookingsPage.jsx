import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { Calendar, Home, CheckCircle, XCircle, FileText, CreditCard } from 'lucide-react';
import { generateLeasePDF } from '../utils/pdfGenerator';
import toast from 'react-hot-toast';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const res = await api.get('/bookings/my');
      if (res.data.success) {
        setBookings(res.data.data);
      }
    } catch (error) {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      const res = await api.patch(`/bookings/${bookingId}/cancel`);
      if (res.data.success) {
        toast.success('Booking cancelled successfully');
        fetchBookings();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel booking');
    }
  };

  const handleEndTenancy = async (booking) => {
    if (!window.confirm(`Confirm you have moved out of ${booking.property.title}?`)) return;
    try {
      await api.patch(`/bookings/${booking.id}/end`);
      toast.success('Tenancy ended');
      fetchBookings();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to end tenancy');
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;
  }

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center mb-8">
        <div className="p-3 bg-purple-100 rounded-lg mr-4">
          <Calendar className="w-8 h-8 text-purple-600" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">My Bookings</h1>
          <p className="text-gray-500 mt-1">Track the status of your property rental requests.</p>
        </div>
      </div>

      {bookings.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <Home className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">No bookings yet</h3>
          <p className="text-gray-500 mb-6">You haven't requested to book any properties.</p>
          <Link to="/properties" className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700">
            Browse Properties
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {bookings.map(booking => (
            <div key={booking.id} className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
              <div className="p-6 sm:flex sm:items-center sm:justify-between">
                <div className="flex-1">
                  <div className="flex items-center justify-between sm:justify-start sm:space-x-4 mb-2">
                    <h3 className="text-lg font-bold text-gray-900">
                      <Link to={`/properties/${booking.property.id}`} className="hover:text-blue-600">{booking.property.title}</Link>
                    </h3>
                    {booking.status === 'PENDING' && <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">Pending</span>}
                    {booking.status === 'CONFIRMED' && <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Confirmed</span>}
                    {booking.status === 'DECLINED' && <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">Declined</span>}
                    {booking.status === 'CANCELLED' && <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">Cancelled</span>}
                    {booking.status === 'ENDED' && <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">Tenancy ended</span>}
                  </div>
                  <p className="text-sm text-gray-500 mb-4">{booking.property.address}</p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500">Requested Date</p>
                      <p className="font-medium text-gray-900">{booking.requestedDate}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Price</p>
                      <p className="font-medium text-blue-600">Rs. {booking.property.price}</p>
                    </div>
                    {booking.status === 'CONFIRMED' && (
                      <div className="sm:col-span-2">
                        <p className="text-gray-500">Owner Contact</p>
                        <p className="font-medium text-gray-900">{booking.property.owner.name} • {booking.property.owner.phone}</p>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="mt-6 sm:mt-0 sm:ml-6 flex flex-col space-y-3 shrink-0">
                  {booking.status === 'CONFIRMED' && !booking.nextRentDueDate && (
                    <Link to={`/tenant/payment?bookingId=${booking.id}`} className="w-full sm:w-auto inline-flex justify-center items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700">
                      <CreditCard className="w-4 h-4 mr-2" /> Pay Deposit
                    </Link>
                  )}
                  {booking.status === 'CONFIRMED' && booking.nextRentDueDate && (
                    <span className="w-full sm:w-auto inline-flex justify-center items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-green-800 bg-green-100">
                      <CheckCircle className="w-4 h-4 mr-2" /> Deposit Paid (Active)
                    </span>
                  )}
                  {booking.status === 'CONFIRMED' && (
                    <button onClick={() => generateLeasePDF(booking)} className="w-full sm:w-auto inline-flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                      <FileText className="w-4 h-4 mr-2" /> Lease Agreement
                    </button>
                  )}
                  {booking.status === 'CONFIRMED' && booking.nextRentDueDate && (
                    <button onClick={() => handleEndTenancy(booking)} className="w-full sm:w-auto inline-flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                      <XCircle className="w-4 h-4 mr-2" /> Move Out
                    </button>
                  )}
                  {(booking.status === 'PENDING' || (booking.status === 'CONFIRMED' && !booking.nextRentDueDate)) && (
                    <button onClick={() => handleCancel(booking.id)} className="w-full sm:w-auto inline-flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-red-700 bg-white hover:bg-gray-50">
                      <XCircle className="w-4 h-4 mr-2" /> Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
