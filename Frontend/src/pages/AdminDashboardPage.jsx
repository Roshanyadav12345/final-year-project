import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { Users, Home, Calendar, DollarSign, Activity, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminDashboardPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get('/admin/analytics');
        setAnalytics(res.data.data);
      } catch (error) {
        toast.error('Failed to load analytics');
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) return <div className="p-8 text-center">Loading dashboard...</div>;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
        <Link to="/admin/kyc" className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex items-center hover:bg-gray-50 transition-colors border-l-4 border-l-green-500">
          <div className="bg-green-100 p-3 rounded-md mr-4 text-green-600">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900">KYC Verification</h3>
            <p className="text-xs text-gray-500">Review owner documents</p>
          </div>
        </Link>
        <Link to="/admin/users" className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex items-center hover:bg-gray-50 transition-colors">
          <div className="bg-blue-100 p-3 rounded-md mr-4 text-blue-600">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900">Manage Users</h3>
            <p className="text-xs text-gray-500">Ban or unban accounts</p>
          </div>
        </Link>
        <Link to="/admin/assignments" className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex items-center hover:bg-gray-50 transition-colors">
          <div className="bg-purple-100 p-3 rounded-md mr-4 text-purple-600">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900">Inspector Jobs</h3>
            <p className="text-xs text-gray-500">Dispatch inspectors</p>
          </div>
        </Link>
      </div>

      {/* Analytics Cards */}
      <h2 className="text-xl font-bold text-gray-900 mb-4">Platform Overview</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-3 rounded-md bg-indigo-100 text-indigo-600">
              <Users className="w-6 h-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Users</p>
              <p className="text-2xl font-semibold text-gray-900">{analytics?.totalUsers || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-3 rounded-md bg-green-100 text-green-600">
              <Home className="w-6 h-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Properties</p>
              <p className="text-2xl font-semibold text-gray-900">{analytics?.totalProperties || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-3 rounded-md bg-yellow-100 text-yellow-600">
              <Calendar className="w-6 h-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Bookings</p>
              <p className="text-2xl font-semibold text-gray-900">{analytics?.totalBookings || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-3 rounded-md bg-blue-100 text-blue-600">
              <DollarSign className="w-6 h-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Platform Revenue (commission)</p>
              <p className="text-2xl font-semibold text-gray-900">Rs. {analytics?.platformRevenue?.toLocaleString() || 0}</p>
              <p className="text-xs text-gray-400 mt-0.5">Rs. {analytics?.totalRevenue?.toLocaleString() || 0} rent processed</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
