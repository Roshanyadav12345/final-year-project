import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Home, ShieldCheck, CreditCard, ChevronRight } from 'lucide-react';

export default function PaymentPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const bookingId = searchParams.get('bookingId');
  
  const [gateway, setGateway] = useState('ESEWA');
  const [type, setType] = useState('DEPOSIT');
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState(null);
  const [fetchingBooking, setFetchingBooking] = useState(true);

  useEffect(() => {
    if (!bookingId) {
      toast.error('Booking ID is missing');
      navigate('/tenant/bookings');
      return;
    }

    const fetchBooking = async () => {
      try {
        const res = await api.get(`/bookings/${bookingId}`);
        if (res.data.success) {
          setBooking(res.data.data);
        }
      } catch (error) {
        toast.error('Failed to load booking details');
        navigate('/tenant/bookings');
      } finally {
        setFetchingBooking(false);
      }
    };

    fetchBooking();
  }, [bookingId, navigate]);

  const handlePayment = async () => {
    setLoading(true);
    try {
      const res = await api.post('/payments/initiate', {
        bookingId,
        gateway,
        type
      });
      
      const data = res.data.data;

      if (gateway === 'ESEWA') {
        // eSewa requires a form POST redirect
        const form = document.createElement('form');
        form.setAttribute('method', 'POST');
        form.setAttribute('action', 'https://rc-epay.esewa.com.np/api/epay/main/v2/form');

        const params = {
          amount: data.amount,
          tax_amount: 0,
          total_amount: data.amount,
          transaction_uuid: data.transactionUuid,
          product_code: data.merchantCode,
          product_service_charge: 0,
          product_delivery_charge: 0,
          success_url: `${window.location.origin}/payment/success`,
          failure_url: `${window.location.origin}/payment/failed`,
          signed_field_names: 'total_amount,transaction_uuid,product_code',
          signature: data.signature,
        };

        for (const key in params) {
          const hiddenField = document.createElement('input');
          hiddenField.setAttribute('type', 'hidden');
          hiddenField.setAttribute('name', key);
          hiddenField.setAttribute('value', params[key]);
          form.appendChild(hiddenField);
        }

        document.body.appendChild(form);
        form.submit();
      } else if (gateway === 'KHALTI') {
        // Redirect to Khalti URL
        window.location.href = data.khaltiUrl;
      }

    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to initiate payment');
      setLoading(false);
    }
  };

  if (fetchingBooking) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-gray-50">
        <motion.div 
          animate={{ rotate: 360 }} 
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full"
        />
      </div>
    );
  }

  const rentAmount = booking?.property?.price || 0;
  const totalAmount = type === 'DEPOSIT' ? rentAmount * 2 : rentAmount;

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-6xl mx-auto"
      >
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Secure Checkout</h1>
          <p className="mt-2 text-lg text-gray-500">Complete your payment for your dream home.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Invoice Summary */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden sticky top-8">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <ShieldCheck className="w-6 h-6 text-blue-200" />
                  Invoice Summary
                </h2>
              </div>
              <div className="p-6">
                {booking?.property && (
                  <div className="mb-6 flex items-start gap-4">
                    <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Home className="w-8 h-8 text-gray-400" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 text-lg">{booking.property.title}</h3>
                      <p className="text-gray-500 text-sm">{booking.property.address}</p>
                    </div>
                  </div>
                )}

                <div className="space-y-4 py-4 border-t border-b border-gray-100">
                  <div className="flex justify-between text-gray-600">
                    <span>Monthly Rent</span>
                    <span className="font-medium text-gray-900">Rs. {rentAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Payment Type</span>
                    <span className="font-medium text-gray-900">{type === 'DEPOSIT' ? 'Security Deposit (2x)' : 'Monthly Rent'}</span>
                  </div>
                </div>

                <div className="mt-6 flex justify-between items-center">
                  <span className="text-lg font-bold text-gray-900">Total Due</span>
                  <span className="text-3xl font-black text-blue-600">Rs. {totalAmount.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Payment Controls */}
          <div className="lg:col-span-7 space-y-6">
            
            <div className="bg-white shadow-sm rounded-2xl border border-gray-100 p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-gray-400" />
                Select Payment Type
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <motion.label 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`relative border-2 rounded-xl p-5 cursor-pointer flex flex-col items-center justify-center transition-colors ${type === 'DEPOSIT' ? 'border-blue-600 bg-blue-50' : 'border-gray-100 hover:border-gray-300 bg-white'}`}
                >
                  <input type="radio" className="sr-only" checked={type === 'DEPOSIT'} onChange={() => setType('DEPOSIT')} />
                  <span className={`font-bold text-lg ${type === 'DEPOSIT' ? 'text-blue-700' : 'text-gray-700'}`}>Security Deposit</span>
                  <span className="text-xs text-gray-500 mt-1">First & Last month rent</span>
                  {type === 'DEPOSIT' && (
                    <motion.div layoutId="typeRing" className="absolute inset-0 border-2 border-blue-600 rounded-xl" />
                  )}
                </motion.label>

                <motion.label 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`relative border-2 rounded-xl p-5 cursor-pointer flex flex-col items-center justify-center transition-colors ${type === 'RENT' ? 'border-blue-600 bg-blue-50' : 'border-gray-100 hover:border-gray-300 bg-white'}`}
                >
                  <input type="radio" className="sr-only" checked={type === 'RENT'} onChange={() => setType('RENT')} />
                  <span className={`font-bold text-lg ${type === 'RENT' ? 'text-blue-700' : 'text-gray-700'}`}>Monthly Rent</span>
                  <span className="text-xs text-gray-500 mt-1">Standard monthly payment</span>
                  {type === 'RENT' && (
                    <motion.div layoutId="typeRing" className="absolute inset-0 border-2 border-blue-600 rounded-xl" />
                  )}
                </motion.label>
              </div>
            </div>

            <div className="bg-white shadow-sm rounded-2xl border border-gray-100 p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-6">Select Payment Gateway</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <motion.label 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`relative border-2 rounded-xl p-6 cursor-pointer flex items-center justify-center transition-colors ${gateway === 'ESEWA' ? 'border-green-500 bg-green-50' : 'border-gray-100 hover:border-gray-300 bg-white'}`}
                >
                  <input type="radio" className="sr-only" checked={gateway === 'ESEWA'} onChange={() => setGateway('ESEWA')} />
                  <img src="https://esewa.com.np/common/images/esewa-logo.png" alt="eSewa" className="h-10 object-contain" />
                  {gateway === 'ESEWA' && (
                    <motion.div layoutId="gatewayRing" className="absolute inset-0 border-2 border-green-500 rounded-xl" />
                  )}
                </motion.label>

                <motion.label 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`relative border-2 rounded-xl p-6 cursor-pointer flex items-center justify-center transition-colors ${gateway === 'KHALTI' ? 'border-purple-500 bg-purple-50' : 'border-gray-100 hover:border-gray-300 bg-white'}`}
                >
                  <input type="radio" className="sr-only" checked={gateway === 'KHALTI'} onChange={() => setGateway('KHALTI')} />
                  <img src="https://web.khalti.com/static/img/logo1.png" alt="Khalti" className="h-10 object-contain" />
                  {gateway === 'KHALTI' && (
                    <motion.div layoutId="gatewayRing" className="absolute inset-0 border-2 border-purple-500 rounded-xl" />
                  )}
                </motion.label>
              </div>
            </div>

            <motion.button 
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={handlePayment} 
              disabled={loading}
              className="w-full flex items-center justify-center py-4 px-8 border border-transparent rounded-xl shadow-lg text-lg font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-70 disabled:cursor-not-allowed transition-all"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Processing...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  Proceed to Pay Rs. {totalAmount.toLocaleString()}
                  <ChevronRight className="w-5 h-5" />
                </div>
              )}
            </motion.button>

          </div>
        </div>
      </motion.div>
    </div>
  );
}
