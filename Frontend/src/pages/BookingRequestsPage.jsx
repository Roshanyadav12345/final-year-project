import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { Users, CheckCircle, XCircle, Clock, Mail, FileText } from 'lucide-react';
import { generateLeasePDF } from '../utils/pdfGenerator';
import toast from 'react-hot-toast';
import ConfirmModal from '../components/ConfirmModal';

export default function BookingRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmConfig, setConfirmConfig] = useState({
    isOpen: false,
    id: null,
    action: null,
    isLoading: false
  });

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const res = await api.get('/bookings/owner');
      setRequests(res.data.data);
    } catch (error) {
      toast.error('Failed to load booking requests');
    } finally {
      setLoading(false);
    }
  };

  const handleActionClick = (id, action) => {
    setConfirmConfig({ isOpen: true, id, action, isLoading: false });
  };

  const executeAction = async () => {
    const { id, action } = confirmConfig;
    if (!id || !action) return;
    
    setConfirmConfig(prev => ({ ...prev, isLoading: true }));
    try {
      await api.patch(`/bookings/${id}/${action}`);
      toast.success(`Booking ${action}ed successfully`);
      fetchRequests();
    } catch (error) {
      toast.error(`Failed to ${action} booking`);
    } finally {
      setConfirmConfig({ isOpen: false, id: null, action: null, isLoading: false });
    }
  };

  if (loading) return <div className="p-8 text-center">Loading requests...</div>;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Incoming Booking Requests</h1>

      {requests.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <p className="text-gray-500">You have no booking requests at the moment.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {requests.map(request => (
            <div key={request.id} className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-bold text-gray-900">
                      <Link to={`/properties/${request.property.id}`} className="hover:text-blue-600">
                        {request.property.title}
                      </Link>
                    </h3>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      request.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                      request.status === 'CONFIRMED' ? 'bg-green-100 text-green-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {request.status}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm mt-4">
                    <div className="bg-gray-50 p-3 rounded-md border border-gray-100">
                      <p className="text-xs text-gray-500 uppercase font-medium mb-1">Tenant Details</p>
                      <p className="font-medium text-gray-900">{request.tenant.name}</p>
                      <p className="text-gray-600">{request.tenant.email}</p>
                      <p className="text-gray-600">{request.tenant.phone}</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-md border border-gray-100">
                      <p className="text-xs text-gray-500 uppercase font-medium mb-1">Request Details</p>
                      <p className="text-gray-900"><strong>Date:</strong> {request.requestedDate}</p>
                      {request.message && (
                        <p className="text-gray-600 mt-1 italic">"{request.message}"</p>
                      )}
                    </div>
                  </div>
                </div>

                {request.status === 'PENDING' && (
                  <div className="mt-6 sm:mt-0 sm:ml-6 flex sm:flex-col space-x-3 sm:space-x-0 sm:space-y-3 shrink-0">
                    <button 
                      onClick={() => handleActionClick(request.id, 'confirm')}
                      className="inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 shadow-sm"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" /> Confirm
                    </button>
                    <button 
                      onClick={() => handleActionClick(request.id, 'decline')}
                      className="inline-flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-red-700 bg-white hover:bg-red-50"
                    >
                      <XCircle className="w-4 h-4 mr-2" /> Decline
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        isOpen={confirmConfig.isOpen}
        title={confirmConfig.action === 'confirm' ? "Approve Booking?" : "Decline Booking?"}
        message={confirmConfig.action === 'confirm' 
          ? "Are you sure you want to approve this booking? The tenant will be notified to proceed with the payment."
          : "Are you sure you want to decline this booking request? This action cannot be undone."}
        confirmText={confirmConfig.action === 'confirm' ? "Approve" : "Decline"}
        cancelText="Cancel"
        type={confirmConfig.action === 'confirm' ? "success" : "danger"}
        isLoading={confirmConfig.isLoading}
        onConfirm={executeAction}
        onCancel={() => setConfirmConfig({ isOpen: false, id: null, action: null, isLoading: false })}
      />
    </div>
  );
}
