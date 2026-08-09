import { Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { 
  Home, 
  Calendar, 
  CreditCard, 
  MessageSquare, 
  FileText, 
  Heart, 
  Navigation,
  Building,
  PlusCircle,
  PieChart,
  Users,
  ShieldCheck,
  ClipboardList,
  Bell,
  Mail,
  Receipt
} from 'lucide-react';

export default function Sidebar() {
  const { user } = useAuthStore();
  const location = useLocation();

  if (!user) return null;

  const role = user.role;

  const tenantLinks = [
    { name: 'Dashboard', path: '/tenant/dashboard', icon: Home },
    { name: 'My Bookings', path: '/tenant/bookings', icon: Calendar },
    { name: 'Payments', path: '/tenant/payments', icon: CreditCard },
    { name: 'Invoices', path: '/tenant/invoices', icon: Receipt },
    { name: 'Complaints', path: '/tenant/complaints', icon: MessageSquare },
    { name: 'Wishlist', path: '/tenant/wishlist', icon: Heart },
    { name: 'Property Tours', path: '/tenant/tours', icon: Navigation },
  ];

  const ownerLinks = [
    { name: 'Dashboard', path: '/owner/dashboard', icon: Home },
    { name: 'My Properties', path: '/owner/properties', icon: Building },
    { name: 'List Property', path: '/owner/list-property', icon: PlusCircle },
    { name: 'Booking Requests', path: '/owner/bookings', icon: Calendar },
    { name: 'Payments', path: '/owner/payments', icon: CreditCard },
    { name: 'Invoices', path: '/owner/invoices', icon: Receipt },
    { name: 'Complaints', path: '/owner/complaints', icon: MessageSquare },
    { name: 'Expenses', path: '/owner/expenses', icon: PieChart },
    { name: 'Notices', path: '/owner/notices', icon: FileText },
    { name: 'Property Tours', path: '/owner/tours', icon: Navigation },
  ];

  const adminLinks = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: Home },
    { name: 'Analytics', path: '/admin/analytics', icon: PieChart },
    { name: 'Users', path: '/admin/users', icon: Users },
    { name: 'KYC Verification', path: '/admin/kyc', icon: ShieldCheck },
    { name: 'Assignments', path: '/admin/assignments', icon: ClipboardList },
  ];

  const inspectorLinks = [
    { name: 'Dashboard', path: '/inspector/dashboard', icon: Home },
  ];

  let links = [];
  if (role === 'TENANT') links = tenantLinks;
  else if (role === 'OWNER') links = ownerLinks;
  else if (role === 'SUPER_ADMIN') links = adminLinks;
  else if (role === 'INSPECTOR') links = inspectorLinks;

  return (
    <aside className="w-64 flex-shrink-0 border-r border-gray-200 glass-strong h-[calc(100vh-5rem)] sticky top-20 overflow-y-auto hidden lg:block shadow-sm">
      <div className="p-4 space-y-6 mt-4">
        
        {/* Navigation Links */}
        <div>
          <h3 className="px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Main Menu</h3>
          <ul className="space-y-1">
            {links.map((link) => {
              const isActive = location.pathname === link.path;
              const Icon = link.icon;
              return (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className={`flex items-center px-4 py-2.5 text-sm font-medium rounded-xl transition-all duration-200 ${
                      isActive
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                        : 'text-gray-700 hover:bg-blue-50 hover:text-blue-700'
                    }`}
                  >
                    <Icon className={`w-5 h-5 mr-3 ${isActive ? 'text-white' : 'text-gray-400'}`} />
                    {link.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Global Features */}
        <div>
          <h3 className="px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Platform</h3>
          <ul className="space-y-1">
            <li>
              <Link
                to="/messages"
                className={`flex items-center px-4 py-2.5 text-sm font-medium rounded-xl transition-all duration-200 ${
                  location.pathname === '/messages'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                    : 'text-gray-700 hover:bg-blue-50 hover:text-blue-700'
                }`}
              >
                <Mail className={`w-5 h-5 mr-3 ${location.pathname === '/messages' ? 'text-white' : 'text-gray-400'}`} />
                Messages
              </Link>
            </li>
            <li>
              <Link
                to="/notifications"
                className={`flex items-center px-4 py-2.5 text-sm font-medium rounded-xl transition-all duration-200 ${
                  location.pathname === '/notifications'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                    : 'text-gray-700 hover:bg-blue-50 hover:text-blue-700'
                }`}
              >
                <Bell className={`w-5 h-5 mr-3 ${location.pathname === '/notifications' ? 'text-white' : 'text-gray-400'}`} />
                Notifications
              </Link>
            </li>
          </ul>
        </div>

      </div>
    </aside>
  );
}
