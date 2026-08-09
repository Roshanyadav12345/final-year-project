import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function AdminAssignmentsPage() {
  const [assignments, setAssignments] = useState([]);
  const [properties, setProperties] = useState([]);
  const [inspectors, setInspectors] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [formData, setFormData] = useState({
    propertyId: '',
    inspectorId: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [assignmentsRes, propertiesRes, inspectorsRes] = await Promise.all([
        api.get('/assignments'),
        api.get('/admin/properties'), // Admin sees all properties without verification filter
        api.get('/users/inspectors')
      ]);
      
      setAssignments(assignmentsRes.data.data);
      // Only show properties that are not yet verified
      // Since it's /admin/properties, it returns a plain array inside .data
      const propertyList = propertiesRes.data.data;
      setProperties(propertyList.filter(p => !p.isVerified));
      setInspectors(inspectorsRes.data.data);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    try {
      await api.post('/assignments', formData);
      toast.success('Inspector assigned successfully');
      setFormData({ propertyId: '', inspectorId: '' });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to assign inspector');
    }
  };

  if (loading) return <div className="p-8 text-center">Loading assignments...</div>;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Inspector Assignments</h1>

      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mb-8">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Assign New Inspection</h2>
        <form onSubmit={handleAssign} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700">Property to Verify</label>
            <select required value={formData.propertyId} onChange={e => setFormData({...formData, propertyId: e.target.value})} className="mt-1 block w-full rounded-md border-gray-300 border p-2 shadow-sm focus:border-blue-500 focus:ring-blue-500">
              <option value="">Select Property...</option>
              {properties.map(p => (
                <option key={p.id} value={p.id}>{p.title} ({p.address})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Assign Inspector</label>
            <select required value={formData.inspectorId} onChange={e => setFormData({...formData, inspectorId: e.target.value})} className="mt-1 block w-full rounded-md border-gray-300 border p-2 shadow-sm focus:border-blue-500 focus:ring-blue-500">
              <option value="">Select Inspector...</option>
              {inspectors.map(i => (
                <option key={i.id} value={i.id}>{i.name} ({i.email})</option>
              ))}
            </select>
          </div>
          <div>
            <button type="submit" className="w-full px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700">
              Assign
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Property</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Inspector</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Report</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {assignments.length === 0 ? (
              <tr>
                <td colSpan="4" className="px-6 py-10 text-center text-gray-500">No assignments made yet.</td>
              </tr>
            ) : (
              assignments.map(assignment => (
                <tr key={assignment.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div>{assignment.propertyTitle}</div>
                    <div className="text-xs text-gray-500">{assignment.propertyAddress}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {assignment.inspectorName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      assignment.status === 'VERIFIED' ? 'bg-green-100 text-green-800' :
                      assignment.status === 'REJECTED' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {assignment.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 truncate max-w-xs">
                    {assignment.report || '-'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
