import { Link } from 'react-router-dom';
import { Home, Calendar, CreditCard, MessageSquare, Megaphone, Clock } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useState, useEffect } from 'react';
import api from '../api/axios';

export default function TenantDashboard() {
  const { user } = useAuthStore();
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotices = async () => {
      try {
        const res = await api.get('/notices/tenant');
        if (res.data.success) {
          setNotices(res.data.data);
        }
      } catch (error) {
        console.error("Failed to load notices");
      } finally {
        setLoading(false);
      }
    };
    fetchNotices();
  }, []);

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome back, {user?.name}!</h1>
      <p className="text-gray-500 mb-8">Here's a quick overview of your tenant account.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-10">
        {/* ... existing links ... */}
        <Link to="/properties" className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:border-blue-500 hover:shadow-md transition-all group">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-md inline-block mb-4 group-hover:bg-blue-100">
            <Home className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Find Property</h3>
        </Link>

        <Link to="/tenant/bookings" className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:border-purple-500 hover:shadow-md transition-all group">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-md inline-block mb-4 group-hover:bg-purple-100">
            <Calendar className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">My Bookings</h3>
        </Link>

        <Link to="/tenant/tours" className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:border-pink-500 hover:shadow-md transition-all group">
          <div className="p-3 bg-pink-50 text-pink-600 rounded-md inline-block mb-4 group-hover:bg-pink-100">
            <Clock className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Property Tours</h3>
        </Link>

        <Link to="/tenant/invoices" className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:border-green-500 hover:shadow-md transition-all group">
          <div className="p-3 bg-green-50 text-green-600 rounded-md inline-block mb-4 group-hover:bg-green-100">
            <CreditCard className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Rent Invoices</h3>
        </Link>

        <Link to="/tenant/complaints" className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:border-orange-500 hover:shadow-md transition-all group">
          <div className="p-3 bg-orange-50 text-orange-600 rounded-md inline-block mb-4 group-hover:bg-orange-100">
            <MessageSquare className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Complaints</h3>
        </Link>

        <Link to="/tenant/wishlist" className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:border-red-500 hover:shadow-md transition-all group">
          <div className="p-3 bg-red-50 text-red-600 rounded-md inline-block mb-4 group-hover:bg-red-100">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
          </div>
          <h3 className="text-lg font-bold text-gray-900">My Wishlist</h3>
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-8">
        <div className="bg-blue-50 px-6 py-4 border-b border-blue-100 flex items-center">
          <Megaphone className="w-5 h-5 text-blue-600 mr-2" />
          <h2 className="text-lg font-bold text-blue-900">Announcements from Owners</h2>
        </div>
        
        {loading ? (
          <div className="p-8 flex justify-center"><div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div></div>
        ) : notices.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <Megaphone className="mx-auto h-12 w-12 text-gray-300 mb-3" />
            <p className="text-sm">No new announcements at this time.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {notices.map(notice => (
              <div key={notice.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-bold text-gray-900">{notice.title}</h3>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    From: {notice.ownerName}
                  </span>
                </div>
                <p className="text-gray-600 whitespace-pre-wrap text-sm mb-3">{notice.message}</p>
                <div className="flex items-center text-xs text-gray-400 font-medium">
                  <Clock className="w-3.5 h-3.5 mr-1" />
                  {new Date(notice.createdAt).toLocaleDateString()} at {new Date(notice.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
