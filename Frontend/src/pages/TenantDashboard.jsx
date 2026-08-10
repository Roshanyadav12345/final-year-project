import { Link } from 'react-router-dom';
import { Home, Calendar, CreditCard, MessageSquare, Megaphone, Clock, FileText } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useState, useEffect } from 'react';
import api from '../api/axios';
import SkeletonCard from '../components/SkeletonCard';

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

  if (loading) return <SkeletonCard type="dashboard" />;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      {/* Colorful Hero Banner */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-3xl p-8 mb-10 text-white shadow-xl relative overflow-hidden animate-gradient-x">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-20 w-40 h-40 bg-purple-400 opacity-20 rounded-full blur-2xl -mb-10"></div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4 flex-wrap">
            <h1 className="text-4xl font-extrabold tracking-tight">Welcome back, {user?.name}!</h1>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-white/20 backdrop-blur-md border border-white/30 text-white">
              Tenant Account
            </span>
            {(user?.isVerified || user?.verified) && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-green-400/20 backdrop-blur-md border border-green-400/30 text-green-100">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                Verified
              </span>
            )}
          </div>
          <p className="text-blue-100 text-lg font-medium max-w-2xl">Here's a quick overview of your tenant account. Manage your properties, payments, and complaints easily.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <Link to="/tenant/active-properties" className="glass-vibrant-emerald p-6 hover-lift group rounded-2xl flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/40 blur-2xl rounded-full -mr-10 -mt-10"></div>
          <div className="p-4 bg-white shadow-sm text-emerald-600 rounded-2xl mb-4 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 relative z-10">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
          </div>
          <h3 className="text-lg font-bold text-slate-800 relative z-10">My Active Properties</h3>
        </Link>
        
        <Link to="/properties" className="glass-vibrant-blue p-6 hover-lift group rounded-2xl flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/40 blur-2xl rounded-full -mr-10 -mt-10"></div>
          <div className="p-4 bg-white shadow-sm text-blue-600 rounded-2xl mb-4 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 relative z-10">
            <Home className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 relative z-10">Find Property</h3>
        </Link>

        <Link to="/tenant/bookings" className="glass-vibrant-purple p-6 hover-lift group rounded-2xl flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/40 blur-2xl rounded-full -mr-10 -mt-10"></div>
          <div className="p-4 bg-white shadow-sm text-purple-600 rounded-2xl mb-4 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 relative z-10">
            <Calendar className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 relative z-10">My Bookings</h3>
        </Link>

        <Link to="/tenant/invoices" className="glass-vibrant-emerald p-6 hover-lift group rounded-2xl flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/40 blur-2xl rounded-full -mr-10 -mt-10"></div>
          <div className="p-4 bg-white shadow-sm text-emerald-600 rounded-2xl mb-4 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 relative z-10">
            <FileText className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 relative z-10">Rent Invoices</h3>
        </Link>

        <Link to="/tenant/payments" className="glass-vibrant-amber p-6 hover-lift group rounded-2xl flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/40 blur-2xl rounded-full -mr-10 -mt-10"></div>
          <div className="p-4 bg-white shadow-sm text-amber-600 rounded-2xl mb-4 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 relative z-10">
            <CreditCard className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 relative z-10">Payment History</h3>
        </Link>

        <Link to="/tenant/complaints" className="glass-vibrant-orange p-6 hover-lift group rounded-2xl flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/40 blur-2xl rounded-full -mr-10 -mt-10"></div>
          <div className="p-4 bg-white shadow-sm text-orange-600 rounded-2xl mb-4 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 relative z-10">
            <MessageSquare className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 relative z-10">Complaints</h3>
        </Link>

        <Link to="/tenant/wishlist" className="glass-vibrant-blue p-6 hover-lift group rounded-2xl flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/40 blur-2xl rounded-full -mr-10 -mt-10"></div>
          <div className="p-4 bg-white shadow-sm text-blue-600 rounded-2xl mb-4 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 relative z-10">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
          </div>
          <h3 className="text-lg font-bold text-slate-800 relative z-10">My Wishlist</h3>
        </Link>
        
        <Link to="/tenant/tours" className="glass-vibrant-purple p-6 hover-lift group rounded-2xl flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/40 blur-2xl rounded-full -mr-10 -mt-10"></div>
          <div className="p-4 bg-white shadow-sm text-purple-600 rounded-2xl mb-4 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 relative z-10">
            <Clock className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 relative z-10">Property Tours</h3>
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
