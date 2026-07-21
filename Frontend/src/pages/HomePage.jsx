import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Home as HomeIcon, Shield, Star, ChevronRight } from 'lucide-react';
import api from '../api/axios';

export default function HomePage() {
  const [stats, setStats] = useState({
    properties: 120,
    tenants: 450,
    cities: 5,
    yearsExperience: 3
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/analytics/public-stats');
        if (res.data.success) {
          setStats(res.data.data);
        }
      } catch (error) {
        console.error("Failed to load public stats");
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <div className="relative bg-gray-900 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=2075&q=80"
            alt="Luxury home in Nepal"
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-gray-900 via-gray-900/80 to-transparent mix-blend-multiply" />
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32 flex flex-col justify-center min-h-[80vh]">
          <div className="max-w-2xl animate-fade-in-up">
            <span className="inline-block py-1 px-3 rounded-full bg-blue-500/20 text-blue-300 backdrop-blur-sm border border-blue-400/30 font-semibold text-sm mb-6">
              Mero Ghar - Property Platform Nepal
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight mb-6 leading-tight">
              Find Your Perfect Home <br className="hidden sm:block"/>
              <span className="text-blue-400">Without the Hassle.</span>
            </h1>
            <p className="text-xl text-gray-300 mb-10 leading-relaxed">
              Discover verified rentals, sign digital leases, and pay rent automatically. The most trusted real estate platform in Nepal.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/properties" className="inline-flex items-center justify-center px-8 py-4 text-base font-bold rounded-xl text-white bg-blue-600 hover:bg-blue-700 shadow-lg hover:shadow-blue-500/30 transition-all transform hover:-translate-y-1">
                <Search className="w-5 h-5 mr-2" />
                Browse Properties
              </Link>
              <Link to="/register" className="inline-flex items-center justify-center px-8 py-4 text-base font-bold rounded-xl text-white bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 transition-all">
                List Your Property
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Stats Section */}
      <div className="bg-blue-600 py-12 relative z-10 -mt-8 mx-4 sm:mx-auto max-w-6xl rounded-2xl shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-blue-500/30">
            <div className="px-4">
              <p className="text-4xl font-black text-white mb-2">{stats.properties}+</p>
              <p className="text-blue-200 font-medium text-sm uppercase tracking-wide">Verified Listings</p>
            </div>
            <div className="px-4">
              <p className="text-4xl font-black text-white mb-2">{stats.tenants}+</p>
              <p className="text-blue-200 font-medium text-sm uppercase tracking-wide">Happy Tenants</p>
            </div>
            <div className="px-4">
              <p className="text-4xl font-black text-white mb-2">{stats.cities}+</p>
              <p className="text-blue-200 font-medium text-sm uppercase tracking-wide">Cities Covered</p>
            </div>
            <div className="px-4">
              <p className="text-4xl font-black text-white mb-2">{stats.yearsExperience}+</p>
              <p className="text-blue-200 font-medium text-sm uppercase tracking-wide">Years of Trust</p>
            </div>
          </div>
        </div>
      </div>

      {/* How It Works */}
      <div className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-base text-blue-600 font-bold tracking-wide uppercase">Process</h2>
            <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              How Mero Ghar Works
            </p>
            <p className="mt-4 max-w-2xl text-xl text-gray-500 mx-auto">
              Everything you need to rent or manage a property, seamlessly integrated into one platform.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-lg transition-shadow text-center group">
              <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                <Search className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">1. Discover</h3>
              <p className="text-gray-600 leading-relaxed">Browse verified properties on our interactive map. Compare options and save your favorites to a wishlist.</p>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-lg transition-shadow text-center group">
              <div className="w-16 h-16 bg-purple-50 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                <Shield className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">2. Book Securely</h3>
              <p className="text-gray-600 leading-relaxed">Send booking requests directly to owners. Once approved, generate a legally binding Digital Lease Agreement instantly.</p>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-lg transition-shadow text-center group">
              <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                <HomeIcon className="w-8 h-8 text-emerald-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">3. Move In & Manage</h3>
              <p className="text-gray-600 leading-relaxed">Pay rent automatically via Khalti. Report maintenance issues directly through our dedicated complaint system.</p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gray-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-blue-600 opacity-10 blur-3xl transform -skew-y-12"></div>
        <div className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:py-24 lg:px-8 lg:flex lg:items-center lg:justify-between relative z-10">
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            <span className="block mb-2">Ready to move in?</span>
            <span className="block text-blue-400">Join thousands of happy tenants.</span>
          </h2>
          <div className="mt-8 flex lg:mt-0 lg:flex-shrink-0">
            <div className="inline-flex rounded-md shadow">
              <Link to="/register" className="inline-flex items-center justify-center px-8 py-4 border border-transparent text-base font-bold rounded-xl text-gray-900 bg-white hover:bg-gray-50 transition-colors">
                Get started
                <ChevronRight className="ml-2 w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
