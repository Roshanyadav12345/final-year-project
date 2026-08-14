import { useEffect, useState, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function PaymentSuccessPage() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('Verifying payment...');

  const verifiedRef = useRef(false);

  useEffect(() => {
    if (verifiedRef.current) return;
    verifiedRef.current = true;

    // For eSewa callback
    const data = searchParams.get('data');
    if (data) {
      try {
        const decoded = JSON.parse(atob(data));
        api.get('/payments/verify', { 
          params: { 
            transaction_uuid: decoded.transaction_uuid,
            status: decoded.status
          } 
        }).then(res => {
          setStatus('Payment Successful!');
        }).catch(err => {
          setStatus('Payment verification failed.');
        });
      } catch (e) {
        setStatus('Invalid payment response format.');
      }
    } else {
      const pidx = searchParams.get('pidx');
      const transactionId = searchParams.get('transaction_id');
      const amount = searchParams.get('amount');
      const paymentId = searchParams.get('purchase_order_id');

      if (pidx && transactionId && paymentId) {
        api.post('/payments/khalti-callback', {
          pidx,
          transactionId,
          amount,
          paymentId
        }).then(res => {
          setStatus('Payment Successful!');
        }).catch(err => {
          setStatus('Payment verification failed.');
        });
      } else {
        setStatus('Payment Processed.');
      }
    }
  }, [searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-white py-12 px-4 sm:px-6 lg:px-8">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="max-w-md w-full text-center space-y-8 bg-white p-10 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-green-100 relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-green-400 to-emerald-500" />
        
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.3, type: "spring", stiffness: 200, damping: 15 }}
        >
          <CheckCircle className="mx-auto h-24 w-24 text-green-500 drop-shadow-sm" />
        </motion.div>

        <div>
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900 tracking-tight">{status}</h2>
          <p className="mt-3 text-base text-gray-500">Thank you. Your transaction has been securely recorded.</p>
        </div>

        <motion.div 
          className="mt-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <Link to="/tenant/dashboard" className="w-full flex justify-center items-center py-4 px-4 border border-transparent rounded-xl shadow-sm text-base font-bold text-white bg-green-600 hover:bg-green-700 focus:outline-none transition-colors">
            Go to Dashboard
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}
