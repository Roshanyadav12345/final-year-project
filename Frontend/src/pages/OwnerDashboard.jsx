import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Home, Calendar, CreditCard, MessageSquare, PlusCircle, Clock, ShieldAlert, Save, FileText } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import api from '../api/axios';
import toast from 'react-hot-toast';
import SkeletonCard from '../components/SkeletonCard';

export default function OwnerDashboard() {
  const { user, login } = useAuthStore();
  const [esewaId, setEsewaId] = useState(user?.esewaId || '');
  const [khaltiId, setKhaltiId] = useState(user?.khaltiId || '');
  const [savingPayment, setSavingPayment] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(false);
    };
    fetchDashboardData();
  }, []);

  const handleSavePaymentSettings = async () => {
    setSavingPayment(true);
    try {
      const res = await api.put('/users/payment-settings', { esewaId, khaltiId });
      if (res.data.success) {
        toast.success('Payment settings updated');
        // Update user context (which is tricky without refreshing, but let's assume authStore has an update method or we just show toast)
      }
    } catch (error) {
      toast.error('Failed to save payment settings');
    } finally {
      setSavingPayment(false);
    }
  };

  if (loading) return <SkeletonCard type="dashboard" />;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      {/* Colorful Hero Banner */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 rounded-3xl p-8 mb-8 text-white shadow-xl relative overflow-hidden animate-gradient-x flex justify-between items-center flex-col sm:flex-row">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-20 w-40 h-40 bg-teal-400 opacity-20 rounded-full blur-2xl -mb-10"></div>
        <div className="relative z-10 w-full sm:w-auto mb-6 sm:mb-0">
          <div className="flex items-center gap-3 mb-4 flex-wrap">
            <h1 className="text-4xl font-extrabold tracking-tight">Welcome back, {user?.name}!</h1>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-white/20 backdrop-blur-md border border-white/30 text-white">
              Owner Account
            </span>
            {(user?.isVerified || user?.verified) && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-green-400/20 backdrop-blur-md border border-green-400/30 text-green-100">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                Verified
              </span>
            )}
          </div>
          <p className="text-emerald-100 text-lg font-medium max-w-2xl">Manage your properties, review bookings, and track your rental income easily.</p>
        </div>
        <div className="relative z-10 w-full sm:w-auto">
          <Link to="/owner/list-property" className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-bold rounded-xl shadow-lg text-teal-900 bg-white hover:bg-emerald-50 transition-all hover-lift">
            <PlusCircle className="w-5 h-5 mr-2" />
            List New Property
          </Link>
        </div>
      </div>

      {(!user?.kycStatus || user?.kycStatus === 'NONE' || user?.kycStatus === 'REJECTED') && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 mb-8 flex flex-col sm:flex-row items-center justify-between">
          <div className="flex items-center mb-4 sm:mb-0">
            <ShieldAlert className="w-6 h-6 text-orange-500 mr-3 flex-shrink-0" />
            <div>
              <h3 className="text-orange-800 font-bold">Action Required: Verify Your Identity</h3>
              <p className="text-orange-700 text-sm">Verified owners get up to 80% more rental inquiries. Protect your account now.</p>
            </div>
          </div>
          <Link to="/owner/verify-kyc" className="btn btn-danger">
            Verify Now
          </Link>
        </div>
      )}

      {/* Direct Payment Settings */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-blue-600" />
          Direct Payment Settings (Receive rent directly)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="label-text">eSewa ID (Mobile Number)</label>
            <input 
              type="text" 
              value={esewaId} 
              onChange={(e) => setEsewaId(e.target.value)} 
              className="input-field" 
              placeholder="e.g. 9840000000"
            />
          </div>
          <div>
            <label className="label-text">Khalti ID (Mobile Number)</label>
            <input 
              type="text" 
              value={khaltiId} 
              onChange={(e) => setKhaltiId(e.target.value)} 
              className="input-field" 
              placeholder="e.g. 9840000000"
            />
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <button 
            onClick={handleSavePaymentSettings} 
            disabled={savingPayment}
            className="btn btn-primary"
          >
            <Save className="w-4 h-4 mr-2" />
            {savingPayment ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Link to="/owner/properties" className="glass-vibrant-blue p-6 hover-lift group rounded-2xl flex flex-col relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/40 blur-2xl rounded-full -mr-8 -mt-8"></div>
          <div className="p-3 bg-white shadow-sm text-blue-600 rounded-xl inline-flex w-max mb-4 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 relative z-10">
            <Home className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 relative z-10">My Properties</h3>
          <p className="text-sm text-slate-600 mt-1 relative z-10">View and manage your listings.</p>
        </Link>

        <Link to="/owner/bookings" className="glass-vibrant-purple p-6 hover-lift group rounded-2xl flex flex-col relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/40 blur-2xl rounded-full -mr-8 -mt-8"></div>
          <div className="p-3 bg-white shadow-sm text-purple-600 rounded-xl inline-flex w-max mb-4 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 relative z-10">
            <Calendar className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 relative z-10">Booking Requests</h3>
          <p className="text-sm text-slate-600 mt-1 relative z-10">Review incoming applications.</p>
        </Link>

        <Link to="/owner/tours" className="glass-vibrant-amber p-6 hover-lift group rounded-2xl flex flex-col relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/40 blur-2xl rounded-full -mr-8 -mt-8"></div>
          <div className="p-3 bg-white shadow-sm text-amber-600 rounded-xl inline-flex w-max mb-4 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 relative z-10">
            <Clock className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 relative z-10">Tour Requests</h3>
          <p className="text-sm text-slate-600 mt-1 relative z-10">Manage physical property viewings.</p>
        </Link>

        <Link to="/owner/expenses" className="glass-vibrant-orange p-6 hover-lift group rounded-2xl flex flex-col relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/40 blur-2xl rounded-full -mr-8 -mt-8"></div>
          <div className="p-3 bg-white shadow-sm text-orange-600 rounded-xl inline-flex w-max mb-4 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 relative z-10">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
          </div>
          <h3 className="text-lg font-bold text-slate-800 relative z-10">Expense Tracker</h3>
          <p className="text-sm text-slate-600 mt-1 relative z-10">Log maintenance costs & profits.</p>
        </Link>

        <Link to="/owner/notices" className="glass-vibrant-purple p-6 hover-lift group rounded-2xl flex flex-col relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/40 blur-2xl rounded-full -mr-8 -mt-8"></div>
          <div className="p-3 bg-white shadow-sm text-purple-600 rounded-xl inline-flex w-max mb-4 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 relative z-10">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 11 18-5v12L3 14v-3z"></path><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"></path></svg>
          </div>
          <h3 className="text-lg font-bold text-slate-800 relative z-10">Notice Board</h3>
          <p className="text-sm text-slate-600 mt-1 relative z-10">Broadcast announcements.</p>
        </Link>

        <Link to="/owner/invoices" className="glass-vibrant-emerald p-6 hover-lift group rounded-2xl flex flex-col relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/40 blur-2xl rounded-full -mr-8 -mt-8"></div>
          <div className="p-3 bg-white shadow-sm text-emerald-600 rounded-xl inline-flex w-max mb-4 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 relative z-10">
            <FileText className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 relative z-10">Invoices</h3>
          <p className="text-sm text-slate-600 mt-1 relative z-10">Track expected rent.</p>
        </Link>

        <Link to="/owner/payments" className="glass-vibrant-emerald p-6 hover-lift group rounded-2xl flex flex-col relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/40 blur-2xl rounded-full -mr-8 -mt-8"></div>
          <div className="p-3 bg-white shadow-sm text-emerald-600 rounded-xl inline-flex w-max mb-4 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 relative z-10">
            <CreditCard className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 relative z-10">Payment History</h3>
          <p className="text-sm text-slate-600 mt-1 relative z-10">View rent payments & revenue.</p>
        </Link>

        <Link to="/owner/complaints" className="glass-vibrant-orange p-6 hover-lift group rounded-2xl flex flex-col relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/40 blur-2xl rounded-full -mr-8 -mt-8"></div>
          <div className="p-3 bg-white shadow-sm text-orange-600 rounded-xl inline-flex w-max mb-4 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 relative z-10">
            <MessageSquare className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 relative z-10">Tenant Complaints</h3>
          <p className="text-sm text-slate-600 mt-1 relative z-10">Manage and resolve issues.</p>
        </Link>
      </div>
    </div>
  );
}
