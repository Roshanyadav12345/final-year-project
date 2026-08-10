import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:py-16 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="bg-white p-1 rounded-xl">
                <img src="/logo.png" alt="Mero Ghar Logo" className="h-8 w-8 object-cover rounded-lg" />
              </div>
              <span className="text-2xl font-bold tracking-tight text-white">Mero Ghar</span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              Nepal's most trusted, community-driven real estate platform. We make finding a home, signing leases, and paying rent seamless, secure, and deeply human.
            </p>
          </div>
          
          <div>
            <h4 className="text-sm font-semibold tracking-wider uppercase mb-4 text-gray-300">Quick Links</h4>
            <ul className="space-y-2">
              <li><Link to="/" className="text-base text-gray-400 hover:text-orange-400 transition-colors">Home</Link></li>
              <li><Link to="/about" className="text-base text-gray-400 hover:text-orange-400 transition-colors">About Us</Link></li>
              <li><Link to="/properties" className="text-base text-gray-400 hover:text-orange-400 transition-colors">Find a Property</Link></li>
              <li><Link to="/contact" className="text-base text-gray-400 hover:text-orange-400 transition-colors">Contact Us</Link></li>
              <li><Link to="/register" className="text-base text-gray-400 hover:text-orange-400 transition-colors">List Your Property</Link></li>
              <li><Link to="/login" className="text-base text-gray-400 hover:text-orange-400 transition-colors">Sign In</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold tracking-wider uppercase mb-4 text-gray-300">Support</h4>
            <ul className="space-y-2">
              <li><Link to="/faq" className="text-base text-gray-400 hover:text-orange-400 transition-colors">FAQ & Help Center</Link></li>
              <li><Link to="/terms" className="text-base text-gray-400 hover:text-orange-400 transition-colors">Terms of Service</Link></li>
              <li><Link to="/privacy" className="text-base text-gray-400 hover:text-orange-400 transition-colors">Privacy Policy</Link></li>
              <li><span className="text-base text-gray-500 flex items-center mt-4 text-xs font-semibold uppercase tracking-wider">Accepted Payments</span></li>
              <li className="flex gap-3 mt-2">
                <span className="px-2 py-1 bg-green-500/10 text-green-400 border border-green-500/20 rounded text-xs font-bold">eSewa</span>
                <span className="px-2 py-1 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded text-xs font-bold">Khalti</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold tracking-wider uppercase mb-4 text-gray-300">Contact Us</h4>
            <ul className="space-y-4">
              <li className="flex items-start">
                <MapPin className="flex-shrink-0 h-5 w-5 text-gray-400 mr-2" />
                <span className="text-base text-gray-400">Patan, Lalitpur, Nepal</span>
              </li>
              <li className="flex items-center">
                <Phone className="flex-shrink-0 h-5 w-5 text-gray-400 mr-2" />
                <span className="text-base text-gray-400">+977-9841234567</span>
              </li>
              <li className="flex items-center">
                <Mail className="flex-shrink-0 h-5 w-5 text-gray-400 mr-2" />
                <span className="text-base text-gray-400">support@meroghar.com</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-12 border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-base text-gray-400">
            &copy; {new Date().getFullYear()} Mero Ghar. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
