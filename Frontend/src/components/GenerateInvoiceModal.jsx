import React, { useState, useEffect } from 'react';
import { PlusCircle, FileText } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function GenerateInvoiceModal({ isOpen, onClose, onGenerate }) {
  const [bookings, setBookings] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchActiveBookings();
    }
  }, [isOpen]);

  const fetchActiveBookings = async () => {
    setFetching(true);
    try {
      const res = await api.get('/owner/bookings');
      if (res.data.success) {
        // Filter only confirmed bookings
        const active = res.data.data.filter(b => b.status === 'CONFIRMED');
        setBookings(active);
        if (active.length > 0) {
          setSelectedBooking(active[0].id);
        }
      }
    } catch (error) {
      toast.error('Failed to load active bookings');
    } finally {
      setFetching(false);
    }
  };

  const handleGenerate = async () => {
    if (!selectedBooking) return;
    setLoading(true);
    try {
      const res = await api.post(`/invoices/generate/${selectedBooking}`);
      if (res.data.success) {
        toast.success('Invoice generated successfully! You can now add utilities.');
        onGenerate();
        onClose();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to generate invoice');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose}></div>
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="sm:flex sm:items-start">
              <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 sm:mx-0 sm:h-10 sm:w-10">
                <FileText className="h-6 w-6 text-blue-600" />
              </div>
              <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Generate Manual Invoice
                </h3>
                <div className="mt-2 text-sm text-gray-500">
                  Select an active booking to generate an invoice for the current month.
                </div>
                
                <div className="mt-4">
                  {fetching ? (
                    <div className="flex justify-center p-4">
                      <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  ) : bookings.length === 0 ? (
                    <div className="text-sm text-red-500 p-4 bg-red-50 rounded-lg">
                      You have no active confirmed bookings to generate invoices for.
                    </div>
                  ) : (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Select Property / Tenant</label>
                      <select 
                        value={selectedBooking} 
                        onChange={e => setSelectedBooking(e.target.value)}
                        className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                      >
                        {bookings.map(b => (
                          <option key={b.id} value={b.id}>
                            {b.propertyTitle} - {b.tenantName}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button 
              type="button" 
              onClick={handleGenerate} 
              disabled={loading || bookings.length === 0}
              className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50"
            >
              {loading ? 'Generating...' : 'Generate Invoice'}
            </button>
            <button 
              type="button" 
              onClick={onClose} 
              className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
