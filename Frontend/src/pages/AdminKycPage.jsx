import React, { useState, useEffect } from 'react';
import { Shield, Check, X, Search, FileText } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function AdminKycPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDoc, setSelectedDoc] = useState(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const res = await api.get('/kyc/requests');
      setRequests(res.data.data || []);
    } catch (error) {
      console.error('Failed to load KYC requests');
      toast.error('Failed to load KYC requests');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (userId, status) => {
    try {
      await api.patch(`/kyc/${userId}/status?status=${status}`);
      toast.success(`KYC request ${status.toLowerCase()} successfully`);
      setSelectedDoc(null);
      fetchRequests();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center p-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">KYC Verification Queue</h1>
          <p className="text-gray-500 mt-1">Review and approve owner identity documents.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Owner</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Email</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Document</th>
              <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {requests.length === 0 ? (
              <tr>
                <td colSpan="4" className="px-6 py-12 text-center">
                  <Shield className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 font-medium">No pending KYC requests at the moment.</p>
                </td>
              </tr>
            ) : (
              requests.map((req) => (
                <tr key={req.userId} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold">
                        {req.name.charAt(0)}
                      </div>
                      <div className="ml-4 font-bold text-gray-900">{req.name}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {req.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button 
                      onClick={() => setSelectedDoc(req)}
                      className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800 font-bold bg-blue-50 px-3 py-1.5 rounded-lg"
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      View Document
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button 
                      onClick={() => handleUpdateStatus(req.userId, 'APPROVED')}
                      className="text-white bg-green-600 hover:bg-green-700 px-3 py-1.5 rounded-md shadow-sm transition-colors mr-2 inline-flex items-center"
                    >
                      <Check className="w-4 h-4 mr-1" /> Approve
                    </button>
                    <button 
                      onClick={() => handleUpdateStatus(req.userId, 'REJECTED')}
                      className="text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 px-3 py-1.5 rounded-md transition-colors inline-flex items-center"
                    >
                      <X className="w-4 h-4 mr-1" /> Reject
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Document Viewer Modal */}
      {selectedDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-fade-in-up">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-gray-900 text-lg">Document for {selectedDoc.name}</h3>
              <button onClick={() => setSelectedDoc(null)} className="text-gray-400 hover:text-gray-900 bg-white p-1 rounded-md shadow-sm border border-gray-200">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 flex-1 overflow-auto flex justify-center bg-gray-100">
              <img 
                src={selectedDoc.documentUrl} 
                alt="KYC Document" 
                className="max-w-full h-auto object-contain shadow-lg border border-gray-200 bg-white"
              />
            </div>
            <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3">
              <button 
                onClick={() => setSelectedDoc(null)}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 font-medium hover:bg-gray-100"
              >
                Close
              </button>
              <button 
                onClick={() => handleUpdateStatus(selectedDoc.userId, 'REJECTED')}
                className="px-4 py-2 bg-red-600 text-white rounded-md font-medium hover:bg-red-700"
              >
                Reject Document
              </button>
              <button 
                onClick={() => handleUpdateStatus(selectedDoc.userId, 'APPROVED')}
                className="px-4 py-2 bg-green-600 text-white rounded-md font-medium hover:bg-green-700 shadow-sm"
              >
                Approve & Verify Owner
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
