import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { Users, Home, Calendar, DollarSign, Activity, ShieldCheck, CheckCircle, XCircle } from 'lucide-react';
import SkeletonCard from '../components/SkeletonCard';
import toast from 'react-hot-toast';

export default function AdminDashboardPage() {
  const [analytics, setAnalytics] = useState(null);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const resStats = await api.get('/admin/analytics');
        setAnalytics(resStats.data.data);
        
        const resProps = await api.get('/admin/properties');
        setProperties(resProps.data.data);
      } catch (error) {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleToggleVerification = async (propertyId, currentStatus) => {
    try {
      await api.patch(`/admin/properties/${propertyId}/verify`, { isVerified: !currentStatus });
      toast.success(currentStatus ? 'Property unverified' : 'Property verified!');
      // Refresh properties
      const resProps = await api.get('/admin/properties');
      setProperties(resProps.data.data);
    } catch (error) {
      toast.error('Failed to update verification status');
    }
  };

  if (loading) return <SkeletonCard type="dashboard" />;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      {/* Colorful Hero Banner */}
      <div className="bg-gradient-to-r from-slate-800 via-indigo-900 to-slate-900 rounded-3xl p-8 mb-8 text-white shadow-xl relative overflow-hidden animate-gradient-x flex justify-between items-center flex-col sm:flex-row">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-20 w-40 h-40 bg-indigo-500 opacity-20 rounded-full blur-2xl -mb-10"></div>
        <div className="relative z-10 w-full mb-6 sm:mb-0">
          <div className="flex items-center gap-3 mb-4 flex-wrap">
            <h1 className="text-4xl font-extrabold tracking-tight">Admin Dashboard</h1>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-white/20 backdrop-blur-md border border-white/30 text-white">
              Administrator
            </span>
          </div>
          <p className="text-indigo-200 text-lg font-medium max-w-2xl">Monitor platform health, verify owners, and manage users globally.</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
        <Link to="/admin/kyc" className="glass-card p-4 flex items-center hover-lift group border-l-4 border-l-green-500">
          <div className="bg-green-100 p-3 rounded-md mr-4 text-green-600">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900">KYC Verification</h3>
            <p className="text-xs text-gray-500">Review owner documents</p>
          </div>
        </Link>
        <Link to="/admin/users" className="glass-card p-4 flex items-center hover-lift group border-transparent hover:border-blue-500">
          <div className="bg-blue-100 p-3 rounded-md mr-4 text-blue-600">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900">Manage Users</h3>
            <p className="text-xs text-gray-500">Ban or unban accounts</p>
          </div>
        </Link>
        <Link to="/admin/assignments" className="glass-card p-4 flex items-center hover-lift group border-transparent hover:border-purple-500">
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
        <div className="glass-vibrant-purple p-6 rounded-2xl flex flex-col relative overflow-hidden hover-lift group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/40 blur-2xl rounded-full -mr-8 -mt-8"></div>
          <div className="flex items-center relative z-10">
            <div className="p-3 rounded-xl bg-white text-purple-600 shadow-sm transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3">
              <Users className="w-8 h-8" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-bold text-slate-700">Total Users</p>
              <p className="text-3xl font-black text-slate-900">{analytics?.totalUsers || 0}</p>
            </div>
          </div>
        </div>

        <div className="glass-vibrant-blue p-6 rounded-2xl flex flex-col relative overflow-hidden hover-lift group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/40 blur-2xl rounded-full -mr-8 -mt-8"></div>
          <div className="flex items-center relative z-10">
            <div className="p-3 rounded-xl bg-white text-blue-600 shadow-sm transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3">
              <Home className="w-8 h-8" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-bold text-slate-700">Properties</p>
              <p className="text-3xl font-black text-slate-900">{analytics?.totalProperties || 0}</p>
            </div>
          </div>
        </div>

        <div className="glass-vibrant-amber p-6 rounded-2xl flex flex-col relative overflow-hidden hover-lift group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/40 blur-2xl rounded-full -mr-8 -mt-8"></div>
          <div className="flex items-center relative z-10">
            <div className="p-3 rounded-xl bg-white text-amber-600 shadow-sm transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3">
              <Calendar className="w-8 h-8" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-bold text-slate-700">Total Bookings</p>
              <p className="text-3xl font-black text-slate-900">{analytics?.totalBookings || 0}</p>
            </div>
          </div>
        </div>

        <div className="glass-vibrant-emerald p-6 rounded-2xl flex flex-col relative overflow-hidden hover-lift group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/40 blur-2xl rounded-full -mr-8 -mt-8"></div>
          <div className="flex items-center relative z-10">
            <div className="p-3 rounded-xl bg-white text-emerald-600 shadow-sm transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3">
              <DollarSign className="w-8 h-8" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-bold text-slate-700">Platform Revenue</p>
              <p className="text-2xl font-black text-slate-900">Rs. {analytics?.totalRevenue?.toLocaleString() || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Property Verification Table */}
      <div className="mt-12 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h2 className="text-xl font-bold text-gray-900 flex items-center">
            <ShieldCheck className="w-5 h-5 mr-2 text-indigo-600" />
            Property Verification
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Property</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Address</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {(!properties || properties.length === 0) ? (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-gray-500">No properties available.</td>
                </tr>
              ) : (
                (properties || []).map(property => (
                  <tr key={property.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-gray-900">{property.title}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {property.address}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {property.isVerified ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-800">
                          <CheckCircle className="w-3 h-3 mr-1" /> Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-yellow-100 text-yellow-800">
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleToggleVerification(property.id, property.isVerified)}
                        className={`inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded shadow-sm text-white ${property.isVerified ? 'bg-red-600 hover:bg-red-700' : 'bg-indigo-600 hover:bg-indigo-700'}`}
                      >
                        {property.isVerified ? 'Revoke' : 'Verify'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
