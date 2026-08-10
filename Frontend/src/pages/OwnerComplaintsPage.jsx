import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Send, MessageSquare } from 'lucide-react';
import EmptyState from '../components/EmptyState';

export default function OwnerComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [replyText, setReplyText] = useState('');
  const [replyImage, setReplyImage] = useState(null);
  const [activeReply, setActiveReply] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const res = await api.get('/complaints/owner');
      setComplaints(res.data.data);
    } catch (error) {
      toast.error('Failed to load complaints');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.patch(`/complaints/${id}/status`, { status: newStatus });
      toast.success('Status updated');
      fetchComplaints();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleReply = async (id) => {
    if (!replyText.trim() && !replyImage) return;
    setUploading(true);
    try {
      if (replyText.trim()) {
        await api.patch(`/complaints/${id}/response`, { response: replyText });
      }
      
      if (replyImage) {
        const imgData = new FormData();
        imgData.append('file', replyImage);
        await api.post(`/complaints/${id}/owner-image`, imgData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }
      
      toast.success('Reply and proof uploaded successfully');
      setActiveReply(null);
      setReplyText('');
      setReplyImage(null);
      fetchComplaints();
    } catch (error) {
      toast.error('Failed to send reply or image');
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading complaints...</div>;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-8 gap-4">
        <h1 className="text-3xl font-bold text-gray-900">Tenant Complaints</h1>
      </div>

      {complaints.length === 0 ? (
        <EmptyState 
          icon={MessageSquare}
          title="No Complaints"
          message="No complaints reported for your properties. Your tenants are happy!"
        />
      ) : (
        <div className="space-y-6">
          {complaints.map(complaint => (
            <div key={complaint.id} className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden p-6">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{complaint.title}</h3>
                  <div className="text-sm text-gray-500 mt-1 flex space-x-4">
                    <span><strong>Tenant:</strong> {complaint.tenantName}</span>
                    <span><strong>Property:</strong> {complaint.propertyTitle}</span>
                  </div>
                </div>
                <div className="mt-4 sm:mt-0">
                  <select 
                    value={complaint.status} 
                    onChange={(e) => handleStatusChange(complaint.id, e.target.value)}
                    className={`text-sm font-medium rounded-full px-3 py-1 border-0 focus:ring-2 ${
                      complaint.status === 'RESOLVED' ? 'bg-green-100 text-green-800' :
                      complaint.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    <option value="OPEN">Open</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="RESOLVED">Resolved</option>
                  </select>
                </div>
              </div>
              
              <div className="bg-gray-50 rounded-md p-4 mb-4 text-sm text-gray-700 border border-gray-100">
                {complaint.description}
              </div>

              <div className="flex flex-col md:flex-row gap-4 mb-4 w-full">
                {complaint.imageUrl && (
                  <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 flex-1">
                    <span className="font-bold block mb-2 text-sm text-gray-700">Tenant's Photo:</span>
                    <a href={complaint.imageUrl} target="_blank" rel="noopener noreferrer">
                      <img src={complaint.imageUrl} alt="Complaint Evidence" className="rounded-md border border-gray-200 h-48 w-full object-cover hover:opacity-90 transition-opacity" />
                    </a>
                  </div>
                )}
                {complaint.ownerImageUrl && (
                  <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 flex-1">
                    <span className="font-bold block mb-2 text-sm text-blue-800">Your Proof Photo:</span>
                    <a href={complaint.ownerImageUrl} target="_blank" rel="noopener noreferrer">
                      <img src={complaint.ownerImageUrl} alt="Resolution Evidence" className="rounded-md border border-blue-200 h-48 w-full object-cover hover:opacity-90 transition-opacity" />
                    </a>
                  </div>
                )}
              </div>

              {complaint.ownerResponse ? (
                <div className="bg-blue-50 rounded-md p-4 text-sm text-blue-800 border border-blue-100">
                  <span className="font-bold block mb-1">Your Response:</span>
                  {complaint.ownerResponse}
                  <button onClick={() => { setActiveReply(complaint.id); setReplyText(complaint.ownerResponse); setReplyImage(null); }} className="text-xs text-blue-600 mt-2 hover:underline block font-bold">Edit Reply or Add Photo</button>
                </div>
              ) : (
                activeReply !== complaint.id && (
                  <button onClick={() => setActiveReply(complaint.id)} className="text-sm text-blue-600 font-bold hover:text-blue-500">
                    + Add Reply & Proof Photo
                  </button>
                )
              )}

              {activeReply === complaint.id && (
                <div className="mt-4 bg-gray-50 p-4 rounded-lg border border-gray-200 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Your Response Message</label>
                    <input 
                      type="text" 
                      value={replyText} 
                      onChange={e => setReplyText(e.target.value)} 
                      placeholder="Type your response..."
                      className="w-full rounded-md border-gray-300 border p-2 text-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Proof Photo (Optional)</label>
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={e => setReplyImage(e.target.files[0])}
                      className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 border border-gray-200 p-1 bg-white rounded-md"
                    />
                  </div>
                  <div className="flex space-x-2 pt-2">
                    <button 
                      onClick={() => handleReply(complaint.id)}
                      disabled={uploading}
                      className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                    >
                      {uploading ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      ) : (
                        <Send className="w-4 h-4 mr-2" />
                      )}
                      {uploading ? 'Uploading...' : 'Send Reply'}
                    </button>
                    <button onClick={() => { setActiveReply(null); setReplyText(''); setReplyImage(null); }} className="px-3 text-sm font-medium text-gray-600 hover:text-gray-800 bg-gray-200 rounded-md">Cancel</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
