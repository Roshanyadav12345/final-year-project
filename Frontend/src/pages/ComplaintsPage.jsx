import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { MessageSquare, Plus, X } from 'lucide-react';
import EmptyState from '../components/EmptyState';

export default function ComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  
  const [formData, setFormData] = useState({
    propertyId: '',
    title: '',
    description: '',
    image: null
  });

  useEffect(() => {
    fetchComplaints();
    fetchMyProperties();
  }, []);

  const fetchComplaints = async () => {
    try {
      const res = await api.get('/complaints/my');
      setComplaints(res.data.data);
    } catch (error) {
      toast.error('Failed to load complaints');
    } finally {
      setLoading(false);
    }
  };

  // In a real app, this should fetch properties the tenant is currently renting.
  // Using booking history as a proxy for now.
  const fetchMyProperties = async () => {
    try {
      const res = await api.get('/bookings/my');
      // Filter for confirmed bookings
      const confirmed = res.data.data.filter(b => b.status === 'CONFIRMED');
      setProperties(confirmed.map(b => b.property));
    } catch (error) {
      console.error('Failed to load rented properties');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        propertyId: formData.propertyId,
        title: formData.title,
        description: formData.description
      };
      const res = await api.post('/complaints', payload);
      
      if (formData.image) {
        const complaintId = res.data.data.id;
        const imgData = new FormData();
        imgData.append('file', formData.image);
        await api.post(`/complaints/${complaintId}/image`, imgData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      toast.success('Complaint submitted successfully');
      setShowForm(false);
      setFormData({ propertyId: '', title: '', description: '', image: null });
      fetchComplaints();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit complaint');
    }
  };

  if (loading) return <div className="p-8 text-center">Loading complaints...</div>;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-8 gap-4">
        <h1 className="text-3xl font-bold text-gray-900">My Complaints</h1>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
        >
          {showForm ? <><X className="w-4 h-4 mr-2" /> Cancel</> : <><Plus className="w-4 h-4 mr-2" /> New Complaint</>}
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mb-8 transition-all">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Submit a New Complaint</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Property</label>
              <select required value={formData.propertyId} onChange={e => setFormData({...formData, propertyId: e.target.value})} className="mt-1 block w-full rounded-md border-gray-300 border p-2 shadow-sm focus:border-blue-500 focus:ring-blue-500">
                <option value="">Select a property...</option>
                {properties.map(p => (
                  <option key={p.id} value={p.id}>{p.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Subject</label>
              <input type="text" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="mt-1 block w-full rounded-md border-gray-300 border p-2 shadow-sm focus:border-blue-500 focus:ring-blue-500" placeholder="E.g. Leaking tap in bathroom" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea required rows="4" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="mt-1 block w-full rounded-md border-gray-300 border p-2 shadow-sm focus:border-blue-500 focus:ring-blue-500" placeholder="Please describe the issue in detail..."></textarea>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 mb-4">
              <label className="block text-sm font-bold text-blue-900 mb-2">Photo Evidence (Optional)</label>
              <div className="flex items-center space-x-4">
                <input type="file" accept="image/*" onChange={e => setFormData({...formData, image: e.target.files[0]})} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-bold file:bg-blue-600 file:text-white hover:file:bg-blue-700 bg-white border border-blue-200 rounded-md p-1" />
              </div>
              <p className="text-xs text-blue-600 mt-2">Uploading a photo helps the owner understand and fix the issue faster.</p>
            </div>
            <div className="flex justify-end">
              <button type="submit" className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700">
                Submit
              </button>
            </div>
          </form>
        </div>
      )}

      {complaints.length === 0 ? (
        <EmptyState 
          icon={MessageSquare}
          title="No Complaints Found"
          message="You haven't submitted any complaints yet. Everything seems to be running smoothly!"
          actionText="File a Complaint"
          onAction={() => setShowForm(true)}
        />
      ) : (
        <div className="space-y-6">
          {complaints.map(complaint => (
            <div key={complaint.id} className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{complaint.title}</h3>
                  <p className="text-sm text-gray-500 mt-1">Property: {complaint.propertyTitle}</p>
                  <p className="text-xs text-gray-400 mt-1">Submitted on {new Date(complaint.createdAt).toLocaleDateString()}</p>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  complaint.status === 'RESOLVED' ? 'bg-green-100 text-green-800' :
                  complaint.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {complaint.status.replace('_', ' ')}
                </span>
              </div>
              
              <div className="bg-gray-50 rounded-md p-4 mb-4 text-sm text-gray-700 border border-gray-100">
                {complaint.description}
              </div>

              <div className="flex flex-col md:flex-row gap-4 mb-4 w-full">
                {complaint.imageUrl && (
                  <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 flex-1">
                    <span className="font-bold block mb-2 text-sm text-gray-700">Your Photo Evidence:</span>
                    <a href={complaint.imageUrl} target="_blank" rel="noopener noreferrer">
                      <img src={complaint.imageUrl} alt="Complaint Evidence" className="rounded-md border border-gray-200 h-48 w-full object-cover hover:opacity-90 transition-opacity" />
                    </a>
                  </div>
                )}
                {complaint.ownerImageUrl && (
                  <div className="bg-green-50 p-3 rounded-lg border border-green-100 flex-1">
                    <span className="font-bold block mb-2 text-sm text-green-800">Owner's Proof of Fix:</span>
                    <a href={complaint.ownerImageUrl} target="_blank" rel="noopener noreferrer">
                      <img src={complaint.ownerImageUrl} alt="Resolution Evidence" className="rounded-md border border-green-200 h-48 w-full object-cover hover:opacity-90 transition-opacity" />
                    </a>
                  </div>
                )}
              </div>

              {complaint.ownerResponse && (
                <div className="bg-blue-50 rounded-md p-4 text-sm text-blue-800 border border-blue-100">
                  <span className="font-bold block mb-1">Owner Response:</span>
                  {complaint.ownerResponse}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
