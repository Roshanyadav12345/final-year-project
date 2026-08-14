import { Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { 
  Bell,
  Mail,
} from 'lucide-react';
import { getNavigationLinks } from '../utils/navigationLinks';

export default function Sidebar() {
  const { user } = useAuthStore();
  const location = useLocation();

  if (!user) return null;

  const role = user.role;

  const links = getNavigationLinks(role);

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
