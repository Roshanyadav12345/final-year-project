import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Home, Phone, Calendar, ExternalLink, AlertTriangle } from 'lucide-react';

const formatDate = (value) => value ? new Date(value).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' }) : null;

const daysSince = (value) => {
  if (!value) return null;
  return Math.floor((Date.now() - new Date(value).getTime()) / 86400000);
};

export default function InspectorDashboard() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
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
      // Oldest first: the longest-waiting owner is the one being kept waiting.
      const sorted = [...res.data.data].sort((a, b) => {
        if ((a.status === 'ASSIGNED') !== (b.status === 'ASSIGNED')) return a.status === 'ASSIGNED' ? -1 : 1;
        return new Date(a.assignedDate) - new Date(b.assignedDate);
      });
      setAssignments(sorted);
    } catch (error) {
      toast.error('Failed to load assignments');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReport = async (id) => {
    if (reportData.report.trim().length < 20) {
      toast.error('Please write at least 20 characters describing the inspection');
      return;
    }

    setSubmitting(true);
    try {
      await api.patch(`/assignments/${id}/report`, reportData);
      toast.success('Inspection report submitted');
      setActiveAssignment(null);
      setReportData({ status: 'VERIFIED', report: '' });
      fetchAssignments();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit report');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading assignments...</div>;

  const pending = assignments.filter(a => a.status === 'ASSIGNED').length;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Inspector Dashboard</h1>
        <p className="text-gray-500 mt-1">
          {pending > 0 ? `${pending} propert${pending === 1 ? 'y' : 'ies'} waiting on your visit` : 'Nothing waiting on you right now'}
        </p>
      </div>

      {assignments.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <p className="text-gray-500">You have no property inspection assignments.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {assignments.map(assignment => {
            const waiting = assignment.status === 'ASSIGNED' ? daysSince(assignment.assignedDate) : null;

            return (
              <div key={assignment.id} className="bg-white border border-gray-200 rounded-lg shadow-sm p-5 sm:p-6">
                <div className="flex flex-col sm:flex-row gap-5">
                  {assignment.propertyImage ? (
                    <img src={assignment.propertyImage} alt={assignment.propertyTitle} className="w-full sm:w-40 h-40 sm:h-28 object-cover rounded-lg flex-shrink-0" />
                  ) : (
                    <div className="w-full sm:w-40 h-40 sm:h-28 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Home className="w-8 h-8 text-gray-300" />
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2 mb-2">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">{assignment.propertyTitle}</h3>
                        <p className="text-gray-500">{assignment.propertyAddress}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${
                        assignment.status === 'VERIFIED' ? 'bg-green-100 text-green-800' :
                        assignment.status === 'REJECTED' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {assignment.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-gray-600">
                      {assignment.assignedDate && (
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          Assigned {formatDate(assignment.assignedDate)}
                        </span>
                      )}
                      {assignment.ownerName && (
                        <span className="flex items-center gap-1.5">
                          <Phone className="w-4 h-4 text-gray-400" />
                          {assignment.ownerName}{assignment.ownerPhone ? ` · ${assignment.ownerPhone}` : ''}
                        </span>
                      )}
                      <Link to={`/properties/${assignment.propertyId}`} className="flex items-center gap-1.5 text-blue-600 hover:text-blue-700 font-medium">
                        <ExternalLink className="w-4 h-4" />
                        View listing
                      </Link>
                    </div>

                    {waiting !== null && waiting >= 3 && (
                      <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-amber-600">
                        <AlertTriangle className="w-4 h-4" />
                        Waiting {waiting} days
                      </p>
                    )}
                  </div>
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
                            onChange={e => setReportData({ ...reportData, status: e.target.value })}
                            className="block w-full rounded-lg border border-gray-300 shadow-sm px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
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
                            onChange={e => setReportData({ ...reportData, report: e.target.value })}
                            className="block w-full rounded-lg border border-gray-300 shadow-sm px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                            placeholder="Describe the condition of the property..."
                          ></textarea>
                          <p className="mt-1 text-xs text-gray-500">
                            The owner sees this text{reportData.status === 'REJECTED' ? ' as the rejection reason' : ''}.
                          </p>
                        </div>
                        <div className="flex justify-end gap-3">
                          <button onClick={() => setActiveAssignment(null)} className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">Cancel</button>
                          <button
                            onClick={() => handleSubmitReport(assignment.id)}
                            disabled={submitting}
                            className={`px-4 py-2.5 rounded-lg text-sm font-medium text-white disabled:bg-gray-400 ${reportData.status === 'VERIFIED' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}`}
                          >
                            {submitting ? 'Submitting...' : 'Submit Report'}
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => setActiveAssignment(assignment.id)}
                      className="mt-4 px-4 py-2.5 border border-blue-600 rounded-lg text-sm font-medium text-blue-600 hover:bg-blue-50 transition-colors"
                    >
                      Conduct Inspection
                    </button>
                  )
                ) : (
                  <div className="mt-4 bg-gray-50 rounded-lg p-4 border border-gray-100">
                    <h4 className="text-sm font-bold text-gray-900 mb-1">Inspection Report</h4>
                    <p className="text-sm text-gray-700">{assignment.report || 'No report recorded.'}</p>
                    {formatDate(assignment.completedDate) && (
                      <p className="text-xs text-gray-400 mt-2">Completed on {formatDate(assignment.completedDate)}</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
