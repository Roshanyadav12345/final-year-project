import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Users, Home, Calendar, DollarSign, TrendingUp, Activity, Database, Download } from 'lucide-react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';
import ConfirmModal from '../components/ConfirmModal';

export default function AdminAnalyticsDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState({
    isOpen: false,
    isLoading: false
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get('/analytics/admin-dashboard');
      if (res.data.success) {
        setStats(res.data.data);
      }
    } catch (error) {
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  const handleSeedClick = () => {
    setConfirmConfig({ isOpen: true, isLoading: false });
  };

  const executeSeed = async () => {
    setConfirmConfig(prev => ({ ...prev, isLoading: true }));
    setSeeding(true);
    try {
      const res = await api.post('/admin/seed-database');
      if (res.data.success) {
        toast.success(res.data.message);
        fetchStats(); // Refresh stats
      }
    } catch (error) {
      toast.error('Failed to seed database');
    } finally {
      setConfirmConfig({ isOpen: false, isLoading: false });
      setSeeding(false);
    }
  };

  const handleExportCsv = () => {
    // Navigate or trigger download by opening URL
    // We can do this simply by creating a link and clicking it
    const token = localStorage.getItem('token');
    const url = `${import.meta.env.VITE_API_URL || 'http://localhost:8080/api'}/analytics/export/csv`;
    
    fetch(url, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    .then(response => response.blob())
    .then(blob => {
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = 'meroghar_analytics.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
    })
    .catch(() => toast.error('Failed to export CSV'));
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;
  }

  if (!stats) return <div className="p-8 text-center text-gray-500">No data available</div>;

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

  const pieData = Object.keys(stats.propertyDistribution).map(key => ({
    name: key,
    value: stats.propertyDistribution[key]
  }));

  const userRoleData = [
    { name: 'Tenants', count: stats.totalTenants },
    { name: 'Owners', count: stats.totalOwners }
  ];

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div className="flex items-center">
          <div className="p-3 bg-indigo-100 rounded-lg mr-4">
            <Activity className="w-8 h-8 text-indigo-600" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">System Analytics</h1>
            <p className="text-gray-500 mt-1">Real-time overview of the Mero Ghar platform.</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleSeedClick}
            disabled={seeding || confirmConfig.isLoading}
            className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
          >
            <Database className="w-4 h-4 mr-2 text-indigo-600" />
            {seeding ? 'Seeding...' : 'Seed Dummy Data'}
          </button>
          <button 
            onClick={handleExportCsv}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
          >
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex items-center">
          <div className="p-4 rounded-full bg-blue-50 text-blue-600 mr-4">
            <Users className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-500 uppercase tracking-wider">Total Users</p>
            <h3 className="text-3xl font-black text-gray-900">{stats.totalUsers}</h3>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex items-center">
          <div className="p-4 rounded-full bg-indigo-50 text-indigo-600 mr-4">
            <Home className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-500 uppercase tracking-wider">Properties</p>
            <h3 className="text-3xl font-black text-gray-900">{stats.totalProperties}</h3>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex items-center">
          <div className="p-4 rounded-full bg-green-50 text-green-600 mr-4">
            <Calendar className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-500 uppercase tracking-wider">Active Bookings</p>
            <h3 className="text-3xl font-black text-gray-900">{stats.activeBookings}</h3>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex items-center">
          <div className="p-4 rounded-full bg-emerald-50 text-emerald-600 mr-4">
            <DollarSign className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-500 uppercase tracking-wider">Platform Revenue</p>
            <h3 className="text-2xl font-black text-emerald-600">Rs. {stats.totalCommission ? stats.totalCommission.toLocaleString() : '0'}</h3>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* User Distribution Bar Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
            <TrendingUp className="w-5 h-5 mr-2 text-blue-500" /> User Roles Distribution
          </h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={userRoleData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip cursor={{fill: '#f3f4f6'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}} />
                <Bar dataKey="count" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={60} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Property Type Pie Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
            <Home className="w-5 h-5 mr-2 text-indigo-500" /> Properties by Category
          </h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                  label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}} />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      
      <ConfirmModal
        isOpen={confirmConfig.isOpen}
        title="Seed Database?"
        message="Are you sure you want to seed the database with dummy data? This might create duplicates if the database is already populated."
        confirmText="Seed Data"
        cancelText="Cancel"
        type="warning"
        isLoading={confirmConfig.isLoading}
        onConfirm={executeSeed}
        onCancel={() => setConfirmConfig({ isOpen: false, isLoading: false })}
      />
    </div>
  );
}
