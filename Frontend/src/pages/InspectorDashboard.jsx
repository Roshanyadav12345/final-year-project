import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { CheckCircle, XCircle } from 'lucide-react';

export default function InspectorDashboard() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeAssignment, setActiveAssignment] = useState(null);
  const [reportData, setReportData] = useState({
    status: 'VERIFIED',
    report: ''
  });

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      const res = await api.get('/assignments/my');
      setAssignments(res.data.data);
    } catch (error) {
      toast.error('Failed to load assignments');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReport = async (id) => {
    if (!reportData.report.trim()) {
      toast.error('Report details are required');
      return;
    }
    
    try {
      await api.patch(`/assignments/${id}/report`, reportData);
      toast.success('Inspection report submitted');
      setActiveAssignment(null);
      setReportData({ status: 'VERIFIED', report: '' });
      fetchAssignments();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit report');
    }
  };

  if (loading) return <div className="p-8 text-center">Loading assignments...</div>;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Inspector Dashboard</h1>

      {assignments.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <p className="text-gray-500">You have no property inspection assignments.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {assignments.map(assignment => (
            <div key={assignment.id} className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{assignment.propertyTitle}</h3>
                  <p className="text-gray-500 mb-2">{assignment.propertyAddress}</p>
                  
                  {assignment.propertyLatitude && assignment.propertyLongitude && (
                    <a 
                      href={`https://www.google.com/maps/search/?api=1&query=${assignment.propertyLatitude},${assignment.propertyLongitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline bg-blue-50 px-2.5 py-1 rounded-md"
                    >
                      <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                      View on Map
                    </a>
                  )}
                </div>
                <span className={`mt-2 md:mt-0 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${
                  assignment.status === 'VERIFIED' ? 'bg-green-100 text-green-800' :
                  assignment.status === 'REJECTED' ? 'bg-red-100 text-red-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {assignment.status}
                </span>
              </div>

              {assignment.status === 'ASSIGNED' ? (
                activeAssignment === assignment.id ? (
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mt-4">
                    <h4 className="font-bold text-gray-900 mb-3">Submit Inspection Report</h4>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Result</label>
                        <select 
                          value={reportData.status} 
                          onChange={e => setReportData({...reportData, status: e.target.value})}
                          className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2 border"
                        >
                          <option value="VERIFIED">Approve (Verified)</option>
                          <option value="REJECTED">Reject (Failed)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Inspection Details</label>
                        <textarea 
                          rows="3"
                          value={reportData.report}
                          onChange={e => setReportData({...reportData, report: e.target.value})}
                          className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2 border"
                          placeholder="Describe the condition of the property..."
                        ></textarea>
                      </div>
                      <div className="flex justify-end space-x-3">
                        <button onClick={() => setActiveAssignment(null)} className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">Cancel</button>
                        <button onClick={() => handleSubmitReport(assignment.id)} className={`px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white ${reportData.status === 'VERIFIED' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}`}>
                          Submit Report
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button 
                    onClick={() => setActiveAssignment(assignment.id)}
                    className="mt-4 px-4 py-2 border border-blue-600 rounded-md text-sm font-medium text-blue-600 hover:bg-blue-50 transition-colors"
                  >
                    Conduct Inspection
                  </button>
                )
              ) : (
                <div className="mt-4 bg-gray-50 rounded-md p-4 border border-gray-100">
                  <h4 className="text-sm font-bold text-gray-900 mb-1">Inspection Report</h4>
                  <p className="text-sm text-gray-700">{assignment.report}</p>
                  <p className="text-xs text-gray-400 mt-2">Completed on: {new Date(assignment.completedDate).toLocaleString()}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
