import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Megaphone, Plus, Trash2, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import ConfirmModal from '../components/ConfirmModal';

export default function NoticeBoardPage() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTenants, setActiveTenants] = useState([]);
  
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    targetTenantId: ''
  });

  const [confirmConfig, setConfirmConfig] = useState({
    isOpen: false,
    id: null,
    isLoading: false
  });

  useEffect(() => {
    fetchNotices();
    fetchActiveTenants();
  }, []);

  const fetchActiveTenants = async () => {
    try {
      const res = await api.get('/bookings/owner');
      if (res.data.success) {
        const confirmed = res.data.data.filter(b => b.status === 'CONFIRMED');
        setActiveTenants(confirmed);
      }
    } catch (error) {
      console.error('Failed to load active tenants');
    }
  };

  const fetchNotices = async () => {
    try {
      const res = await api.get('/notices/owner');
      if (res.data.success) {
        setNotices(res.data.data);
      }
    } catch (error) {
      toast.error('Failed to load notices');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData };
      if (!payload.targetTenantId) {
        delete payload.targetTenantId;
      }
      
      const res = await api.post('/notices', payload);
      if (res.data.success) {
        toast.success(res.data.message);
        setIsModalOpen(false);
        fetchNotices();
        setFormData({ title: '', message: '', targetTenantId: '' });
      }
    } catch (error) {
      toast.error('Failed to post notice');
    }
  };

  const handleDeleteClick = (id) => {
    setConfirmConfig({ isOpen: true, id, isLoading: false });
  };

  const executeDelete = async () => {
    const { id } = confirmConfig;
    if (!id) return;
    
    setConfirmConfig(prev => ({ ...prev, isLoading: true }));
    try {
      const res = await api.delete(`/notices/${id}`);
      if (res.data.success) {
        toast.success('Notice deleted');
        setNotices(notices.filter(n => n.id !== id));
      }
    } catch (error) {
      toast.error('Failed to delete notice');
    } finally {
      setConfirmConfig({ isOpen: false, id: null, isLoading: false });
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-purple-100 rounded-lg">
            <Megaphone className="w-8 h-8 text-purple-600" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">Notice Board</h1>
            <p className="text-gray-500">Broadcast announcements to all your active tenants.</p>
          </div>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5 mr-1" /> New Notice
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-12 flex justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>
        ) : notices.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <Megaphone className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-bold text-gray-900 mb-1">No notices broadcasted yet</h3>
            <p>Keep your tenants informed about maintenance or general updates.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-0 divide-y divide-gray-100">
            {notices.map(notice => (
              <div key={notice.id} className="p-6 hover:bg-gray-50 transition-colors flex flex-col md:flex-row md:items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-bold text-gray-900">{notice.title}</h3>
                    {notice.targetTenantName && notice.targetTenantName !== 'All Tenants' ? (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        Targeted: {notice.targetTenantName}
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        Broadcast
                      </span>
                    )}
                  </div>
                  <p className="text-gray-700 whitespace-pre-wrap">{notice.message}</p>
                  <div className="mt-4 flex items-center text-xs text-gray-500 font-medium">
                    <Clock className="w-4 h-4 mr-1" />
                    Posted on {new Date(notice.createdAt).toLocaleDateString()} at {new Date(notice.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </div>
                </div>
                <div className="mt-4 md:mt-0 md:ml-6 flex-shrink-0">
                  <button onClick={() => handleDeleteClick(notice.id)} className="text-red-500 hover:text-red-700 text-sm font-medium flex items-center px-3 py-1.5 bg-red-50 hover:bg-red-100 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4 mr-1" /> Delete Notice
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full p-6">
            <h2 className="text-xl font-bold mb-4 flex items-center"><Megaphone className="w-5 h-5 mr-2 text-blue-600" /> New Notice</h2>
            <p className="text-sm text-gray-500 mb-6">Send an announcement to all tenants, or target a specific tenant directly.</p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Target Audience</label>
                <select name="targetTenantId" value={formData.targetTenantId} onChange={handleChange} className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-gray-50 py-2 px-3 border">
                  <option value="">Broadcast to All Tenants</option>
                  {activeTenants.map(booking => (
                    <option key={booking.tenant.id} value={booking.tenant.id}>
                      {booking.property.title} - {booking.tenant.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Notice Title</label>
                <input type="text" name="title" value={formData.title} onChange={handleChange} required placeholder="e.g. Water Tank Maintenance" className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-gray-50 py-2 px-3 border" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Message Content</label>
                <textarea name="message" value={formData.message} onChange={handleChange} required rows="5" placeholder="Detail the announcement..." className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-gray-50 py-2 px-3 border"></textarea>
              </div>
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-sm flex items-center">
                  Publish Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={confirmConfig.isOpen}
        title="Delete Notice?"
        message="Are you sure you want to delete this notice? It will be permanently removed from all tenant dashboards."
        confirmText="Delete Notice"
        cancelText="Keep Notice"
        type="danger"
        isLoading={confirmConfig.isLoading}
        onConfirm={executeDelete}
        onCancel={() => setConfirmConfig({ isOpen: false, id: null, isLoading: false })}
      />
    </div>
  );
}
