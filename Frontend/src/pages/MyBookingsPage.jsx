import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { Calendar, Home, CheckCircle, XCircle, Clock, CreditCard } from 'lucide-react';
import { generateLeasePDF } from '../utils/pdfGenerator';
import toast from 'react-hot-toast';
import EmptyState from '../components/EmptyState';
import ConfirmModal from '../components/ConfirmModal';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmConfig, setConfirmConfig] = useState({
    isOpen: false,
    id: null,
    isLoading: false
  });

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

  const handleCancelClick = (id) => {
    setConfirmConfig({ isOpen: true, id, isLoading: false });
  };

  const executeCancel = async () => {
    const { id } = confirmConfig;
    if (!id) return;
    setConfirmConfig(prev => ({ ...prev, isLoading: true }));
    try {
      const res = await api.patch(`/bookings/${id}/cancel`);
      if (res.data.success) {
        toast.success('Booking cancelled successfully');
        fetchBookings();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel booking');
    } finally {
      setConfirmConfig({ isOpen: false, id: null, isLoading: false });
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'PENDING':
        return <span className="px-3 py-1 inline-flex items-center text-sm leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800"><Clock className="w-4 h-4 mr-1"/> Pending</span>;
      case 'APPROVED':
        return <span className="px-3 py-1 inline-flex items-center text-sm leading-5 font-semibold rounded-full bg-green-100 text-green-800"><CheckCircle className="w-4 h-4 mr-1"/> Approved</span>;
      case 'DECLINED':
        return <span className="px-3 py-1 inline-flex items-center text-sm leading-5 font-semibold rounded-full bg-red-100 text-red-800"><XCircle className="w-4 h-4 mr-1"/> Declined</span>;
      case 'CANCELLED':
        return <span className="px-3 py-1 inline-flex items-center text-sm leading-5 font-semibold rounded-full bg-gray-100 text-gray-800"><XCircle className="w-4 h-4 mr-1"/> Cancelled</span>;
      default:
        return <span className="px-3 py-1 inline-flex items-center text-sm leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">{status}</span>;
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
        <EmptyState 
          icon={Home}
          title="No bookings yet"
          message="You haven't requested to book any properties."
          actionText="Browse Properties"
          actionLink="/properties"
        />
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
                    <div className="flex flex-col space-y-2">
                      <span className="w-full sm:w-auto inline-flex justify-center items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-green-800 bg-green-100">
                        <CheckCircle className="w-4 h-4 mr-2" /> Deposit Paid (Active)
                      </span>
                    </div>
                  )}
                  {(booking.status === 'PENDING' || (booking.status === 'CONFIRMED' && !booking.nextRentDueDate)) && (
                    <button onClick={() => handleCancelClick(booking.id)} className="w-full sm:w-auto inline-flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-red-700 bg-white hover:bg-gray-50">
                      <XCircle className="w-4 h-4 mr-2" /> Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        isOpen={confirmConfig.isOpen}
        title="Cancel Booking?"
        message="Are you sure you want to cancel this booking request? This action cannot be undone."
        confirmText="Cancel Booking"
        cancelText="Keep Booking"
        type="warning"
        isLoading={confirmConfig.isLoading}
        onConfirm={executeCancel}
        onCancel={() => setConfirmConfig({ isOpen: false, id: null, isLoading: false })}
      />
    </div>
  );
}
