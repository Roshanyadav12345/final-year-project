import { Link } from 'react-router-dom';
import { XCircle, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

export default function PaymentFailedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-white py-12 px-4 sm:px-6 lg:px-8">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="max-w-md w-full text-center space-y-8 bg-white p-10 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-red-100 relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-red-400 to-rose-500" />

        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.3, type: "spring", stiffness: 200, damping: 15 }}
        >
          <XCircle className="mx-auto h-24 w-24 text-red-500 drop-shadow-sm" />
        </motion.div>

        <div>
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900 tracking-tight">Payment Failed</h2>
          <p className="mt-3 text-base text-gray-500">Sorry, your transaction could not be completed at this time.</p>
        </div>

        <motion.div 
          className="mt-8 space-y-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <button onClick={() => window.history.back()} className="w-full flex justify-center items-center gap-2 py-4 px-4 border-2 border-red-100 rounded-xl shadow-sm text-base font-bold text-red-700 bg-red-50 hover:bg-red-100 transition-colors">
            <RefreshCw className="w-5 h-5" /> Try Again
          </button>
          <Link to="/tenant/dashboard" className="w-full flex justify-center items-center py-4 px-4 border border-transparent rounded-xl shadow-sm text-base font-bold text-white bg-gray-900 hover:bg-gray-800 transition-colors">
            Go to Dashboard
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}
