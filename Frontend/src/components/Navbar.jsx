import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { LogOut, Bell, User, Menu, MessageSquare } from 'lucide-react';
import { Client } from '@stomp/stompjs';
import toast from 'react-hot-toast';
import api from '../api/axios';
import ThemeToggle from './ThemeToggle';
import { getNavigationLinks } from '../utils/navigationLinks';

export default function Navbar() {
  const { isAuthenticated, user, logout, token } = useAuthStore();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!isAuthenticated || !token) return;

    // Initial fetch of unread count
    api.get('/notifications')
      .then(res => {
        const count = res.data.filter(n => !n.isRead).length;
        setUnreadCount(count);
      })
      .catch(err => console.error(err));

    // WebSocket setup
    const client = new Client({
      brokerURL: 'ws://localhost:8080/ws-chat',
      connectHeaders: { Authorization: `Bearer ${token}` },
      reconnectDelay: 5000,
    });

    client.onConnect = () => {
      client.subscribe('/user/queue/notifications', (message) => {
        const notification = JSON.parse(message.body);
        setUnreadCount(prev => prev + 1);
        toast(
          (t) => (
            <div>
              <p className="font-bold">{notification.title}</p>
              <p className="text-sm">{notification.message}</p>
            </div>
          ),
          { icon: '🔔', duration: 4000 }
        );
      });
    };

    client.activate();

    return () => {
      client.deactivate();
    };
  }, [isAuthenticated, token]);

  const getDashboardLink = () => {
    if (user?.role === 'OWNER') return '/owner/dashboard';
    if (user?.role === 'SUPER_ADMIN') return '/admin/dashboard';
    if (user?.role === 'INSPECTOR') return '/inspector/dashboard';
    return '/tenant/dashboard';
  };

  return (
    <nav className="sticky top-0 z-50 glass-strong transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              <Link to="/" className="flex items-center hover-lift group gap-3">
                <img src="/logo.png" alt="Mero Ghar Logo" className="h-16 w-16 object-cover mix-blend-multiply group-hover:opacity-90 transition-opacity rounded-xl" />
                <span className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 tracking-tight hidden sm:block">Mero Ghar</span>
              </Link>
            </div>
            <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
              <Link to="/properties" className="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">
                Browse Properties
              </Link>
              <Link to="/about" className="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">
                About Us
              </Link>
              <Link to="/contact" className="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">
                Contact
              </Link>
            </div>
          </div>
          <div className="hidden sm:ml-6 sm:flex sm:items-center space-x-4">
            <ThemeToggle />
            {isAuthenticated ? (
              <>
                <Link to="/messages" className="relative p-2 rounded-full text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-all duration-300">
                  <MessageSquare className="h-5 w-5" />
                </Link>
                <Link to="/notifications" className="relative p-2 rounded-full text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-all duration-300">
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-red-500 rounded-full">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </Link>
                <div className="relative pl-2 border-l border-slate-200">
                  <div className="flex items-center space-x-4">
                    <Link to="/profile" className="flex items-center text-sm font-bold text-slate-700 hover:text-blue-600 transition-colors hidden md:flex">
                      <User className="h-5 w-5 mr-1" />
                      {user?.name.split(' ')[0]}
                    </Link>
                    <button onClick={logout} className="text-sm font-medium px-4 py-2 rounded-full text-red-600 hover:text-white hover:bg-red-500 flex items-center transition-all duration-300 shadow-sm border border-transparent hover:border-red-600 hover-lift">
                      <LogOut className="h-4 w-4 mr-1.5" />
                      Logout
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <Link to="/login" className="text-slate-600 hover:text-blue-600 px-4 py-2 rounded-full text-sm font-semibold transition-all">
                  Log in
                </Link>
                <Link to="/register" className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 px-6 py-2.5 rounded-full text-sm font-semibold shadow-lg hover:shadow-blue-500/30 transition-all hover-lift">
                  Sign up
                </Link>
              </div>
            )}
          </div>
          <div className="-mr-2 flex items-center sm:hidden">
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100">
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="sm:hidden border-t border-gray-200 pt-4 pb-3">
          <div className="px-2 pt-2 pb-3 space-y-1">
            <Link to="/properties" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50">Browse Properties</Link>
            <Link to="/about" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50">About Us</Link>
            <Link to="/contact" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50">Contact</Link>
          </div>
          {isAuthenticated ? (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex items-center px-4">
                <div className="flex-shrink-0">
                  <User className="h-10 w-10 text-gray-400" />
                </div>
                <div className="ml-3">
                  <div className="text-base font-medium text-gray-800">{user?.name}</div>
                  <div className="text-sm font-medium text-gray-500">{user?.email}</div>
                </div>
              </div>
              <div className="mt-3 space-y-1 px-2 max-h-[50vh] overflow-y-auto">
                {getNavigationLinks(user?.role).map((link) => {
                  const Icon = link.icon;
                  return (
                    <Link 
                      key={link.path}
                      to={link.path} 
                      onClick={() => setIsMenuOpen(false)} 
                      className="flex items-center px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50"
                    >
                      <Icon className="w-5 h-5 mr-3 text-gray-400" />
                      {link.name}
                    </Link>
                  );
                })}
                <Link to="/messages" onClick={() => setIsMenuOpen(false)} className="flex items-center px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50">
                  <MessageSquare className="w-5 h-5 mr-3 text-gray-400" />
                  Messages
                </Link>
                <Link to="/profile" onClick={() => setIsMenuOpen(false)} className="flex items-center px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50">
                  <User className="w-5 h-5 mr-3 text-gray-400" />
                  Profile
                </Link>
                <button onClick={() => { logout(); setIsMenuOpen(false); }} className="flex items-center w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-600 hover:text-red-700 hover:bg-red-50">
                  <LogOut className="w-5 h-5 mr-3 text-red-400" />
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-4 pt-4 border-t border-gray-200 px-2 space-y-1">
              <Link to="/login" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50">Log in</Link>
              <Link to="/register" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50">Sign up</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
