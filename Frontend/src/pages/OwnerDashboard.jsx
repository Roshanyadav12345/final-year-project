import { Link } from 'react-router-dom';
import { Home, Calendar, CreditCard, MessageSquare, PlusCircle, Clock, ShieldAlert } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export default function OwnerDashboard() {
  const { user } = useAuthStore();

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome back, {user?.name}!</h1>
          <p className="text-gray-500">Manage your properties and tenants efficiently.</p>
        </div>
        <Link to="/owner/list-property" className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700">
          <PlusCircle className="w-4 h-4 mr-2" />
          List New Property
        </Link>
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
          <Link to="/owner/verify-kyc" className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-sm transition-colors whitespace-nowrap">
            Verify Now
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Link to="/owner/properties" className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:border-blue-500 hover:shadow-md transition-all group">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-md inline-block mb-4 group-hover:bg-blue-100">
            <Home className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">My Properties</h3>
          <p className="text-sm text-gray-500 mt-1">View and manage your listings.</p>
        </Link>

        <Link to="/owner/bookings" className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:border-blue-500 hover:shadow-md transition-all group">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-md inline-block mb-4 group-hover:bg-purple-100">
            <Calendar className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Booking Requests</h3>
          <p className="text-sm text-gray-500 mt-1">Review incoming applications from tenants.</p>
        </Link>

        <Link to="/owner/tours" className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:border-pink-500 hover:shadow-md transition-all group">
          <div className="p-3 bg-pink-50 text-pink-600 rounded-md inline-block mb-4 group-hover:bg-pink-100">
            <Clock className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Tour Requests</h3>
          <p className="text-sm text-gray-500 mt-1">Manage physical property viewings.</p>
        </Link>

        <Link to="/owner/expenses" className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:border-blue-500 hover:shadow-md transition-all group">
          <div className="p-3 bg-red-50 text-red-600 rounded-md inline-block mb-4 group-hover:bg-red-100">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
          </div>
          <h3 className="text-lg font-bold text-gray-900">Expense Tracker</h3>
          <p className="text-sm text-gray-500 mt-1">Log maintenance costs and track profits.</p>
        </Link>

        <Link to="/owner/notices" className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:border-purple-500 hover:shadow-md transition-all group">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-md inline-block mb-4 group-hover:bg-purple-100">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><path d="m3 11 18-5v12L3 14v-3z"></path><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"></path></svg>
          </div>
          <h3 className="text-lg font-bold text-gray-900">Notice Board</h3>
          <p className="text-sm text-gray-500 mt-1">Broadcast announcements to tenants.</p>
        </Link>

        <Link to="/owner/invoices" className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:border-blue-500 hover:shadow-md transition-all group">
          <div className="p-3 bg-green-50 text-green-600 rounded-md inline-block mb-4 group-hover:bg-green-100">
            <CreditCard className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Invoices & Revenue</h3>
          <p className="text-sm text-gray-500 mt-1">Track expected rent and overdue invoices.</p>
        </Link>

        <Link to="/owner/complaints" className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:border-blue-500 hover:shadow-md transition-all group">
          <div className="p-3 bg-red-50 text-red-600 rounded-md inline-block mb-4 group-hover:bg-red-100">
            <MessageSquare className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Tenant Complaints</h3>
          <p className="text-sm text-gray-500 mt-1">Manage and resolve reported issues.</p>
        </Link>
      </div>
    </div>
  );
}
