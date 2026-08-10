import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { Search, MapPin, Home as HomeIcon, Shield, Star, ChevronRight, TrendingUp, Users, Building, Bed, Bath, Square } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../api/axios';

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.15 }
  }
};

const fadeUpVariant = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.25, 0.8, 0.25, 1] } }
};

export default function HomePage() {
  const [stats, setStats] = useState({ properties: 120, tenants: 450, cities: 5, yearsExperience: 3 });
  const [featuredProperties, setFeaturedProperties] = useState([]);
  
  // Search State
  const [searchLocation, setSearchLocation] = useState('');
  const [searchType, setSearchType] = useState('');
  const [searchPrice, setSearchPrice] = useState('');

  const { isAuthenticated, user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && user) {
      switch (user.role) {
        case 'TENANT': navigate('/tenant/dashboard'); break;
        case 'OWNER': navigate('/owner/dashboard'); break;
        case 'INSPECTOR': navigate('/inspector/dashboard'); break;
        case 'SUPER_ADMIN': navigate('/admin/dashboard'); break;
        default: navigate('/properties');
      }
    }
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [statsRes, propsRes] = await Promise.all([
          api.get('/analytics/public-stats').catch(() => ({ data: { success: false }})),
          api.get('/properties').catch(() => ({ data: { success: false }}))
        ]);

        if (statsRes.data?.success) setStats(statsRes.data.data);
        if (propsRes.data?.success) {
          // Take top 3 verified properties
          const verified = propsRes.data.data.filter(p => p.status === 'VERIFIED');
          setFeaturedProperties(verified.slice(0, 3));
        }
      } catch (error) {
        console.error("Failed to load home page data");
      }
    };
    fetchInitialData();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchLocation) params.append('location', searchLocation);
    if (searchType) params.append('type', searchType);
    if (searchPrice) {
      if (searchPrice === 'low') params.append('maxPrice', '10000');
      if (searchPrice === 'mid') { params.append('minPrice', '10000'); params.append('maxPrice', '30000'); }
      if (searchPrice === 'high') params.append('minPrice', '30000');
    }
    navigate(`/properties?${params.toString()}`);
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      {/* Hero Section */}
      <div className="relative bg-slate-900 overflow-hidden min-h-[90vh] flex flex-col justify-center">
        <div className="absolute inset-0">
          <motion.img
            initial={{ scale: 1.1, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.6 }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            src="https://images.unsplash.com/photo-1544735716-392fe2489ffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=2074&q=80"
            alt="Beautiful homes in Nepal"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-900/80 via-slate-900/60 to-slate-900" />
          
          {/* Animated Blobs - Using Project Colors (Blue, Purple, Emerald) */}
          <div className="absolute top-0 -left-4 w-96 h-96 bg-blue-600 rounded-full mix-blend-multiply filter blur-[100px] opacity-40 animate-blob"></div>
          <div className="absolute top-0 -right-4 w-96 h-96 bg-purple-600 rounded-full mix-blend-multiply filter blur-[100px] opacity-40 animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-20 w-96 h-96 bg-emerald-500 rounded-full mix-blend-multiply filter blur-[100px] opacity-40 animate-blob animation-delay-4000"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20 z-10 w-full text-center">
          <motion.div variants={staggerContainer} initial="hidden" animate="show" className="max-w-4xl mx-auto">
            <motion.div variants={fadeUpVariant} className="mb-6 flex justify-center">
              <span className="inline-flex items-center py-1.5 px-5 rounded-full bg-blue-500/20 text-blue-200 backdrop-blur-md border border-blue-400/30 font-semibold text-sm shadow-[0_0_15px_rgba(59,130,246,0.3)]">
                <Star className="w-4 h-4 mr-2 text-blue-400" />
                Mero Ghar 🇳🇵 Premium Real Estate Platform
              </span>
            </motion.div>
            
            <motion.h1 variants={fadeUpVariant} className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight mb-8 leading-[1.1]">
              Find Your Perfect Home <br className="hidden sm:block"/>
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 animate-gradient-x">Without the Hassle.</span>
            </motion.h1>
            
            <motion.p variants={fadeUpVariant} className="text-xl sm:text-2xl text-slate-300 mb-12 leading-relaxed max-w-2xl mx-auto font-light">
              Discover verified rentals, sign digital leases, and pay rent automatically. The most trusted real estate platform in Nepal.
            </motion.p>
          </motion.div>

          {/* Floating Search Bar */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="max-w-5xl mx-auto mt-8 bg-white/10 backdrop-blur-2xl border border-white/20 p-3 sm:p-4 rounded-3xl shadow-2xl"
          >
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 bg-white p-2 rounded-2xl">
              <div className="flex-1 flex items-center px-4 py-3 sm:py-0 border-b sm:border-b-0 sm:border-r border-gray-100">
                <MapPin className="w-5 h-5 text-gray-400 mr-3" />
                <input 
                  type="text" 
                  placeholder="Where do you want to live?" 
                  className="w-full bg-transparent border-none focus:ring-0 text-gray-900 font-medium placeholder-gray-400 outline-none"
                  value={searchLocation}
                  onChange={(e) => setSearchLocation(e.target.value)}
                />
              </div>
              <div className="flex-1 flex items-center px-4 py-3 sm:py-0 border-b sm:border-b-0 sm:border-r border-gray-100">
                <HomeIcon className="w-5 h-5 text-gray-400 mr-3" />
                <select 
                  className="w-full bg-transparent border-none focus:ring-0 text-gray-900 font-medium text-sm outline-none appearance-none cursor-pointer"
                  value={searchType}
                  onChange={(e) => setSearchType(e.target.value)}
                >
                  <option value="">Property Type</option>
                  <option value="APARTMENT">Apartment</option>
                  <option value="HOUSE">House</option>
                  <option value="ROOM">Room</option>
                  <option value="COMMERCIAL">Commercial</option>
                </select>
              </div>
              <div className="flex-1 flex items-center px-4 py-3 sm:py-0">
                <span className="text-gray-400 font-bold mr-3">Rs.</span>
                <select 
                  className="w-full bg-transparent border-none focus:ring-0 text-gray-900 font-medium text-sm outline-none appearance-none cursor-pointer"
                  value={searchPrice}
                  onChange={(e) => setSearchPrice(e.target.value)}
                >
                  <option value="">Price Range</option>
                  <option value="low">Under Rs. 10,000</option>
                  <option value="mid">Rs. 10,000 - 30,000</option>
                  <option value="high">Above Rs. 30,000</option>
                </select>
              </div>
              <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white p-4 sm:px-8 rounded-xl font-bold flex items-center justify-center transition-colors shadow-md group">
                <Search className="w-5 h-5 sm:mr-2 group-hover:scale-110 transition-transform" />
                <span className="hidden sm:inline">Search</span>
              </button>
            </form>
          </motion.div>
        </div>
      </div>

      {/* Dynamic Stats Section */}
      <div className="relative z-10 -mt-10 mx-4 sm:mx-auto max-w-6xl">
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="glass-strong rounded-3xl overflow-hidden shadow-2xl"
        >
          <div className="bg-gradient-to-br from-blue-600/90 to-indigo-700/90 backdrop-blur-xl p-1">
            <div className="bg-slate-900/40 rounded-[1.4rem] p-8 sm:p-12">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-white/10">
                <div className="px-4">
                  <Building className="w-8 h-8 text-blue-400 mx-auto mb-4 opacity-80" />
                  <p className="text-4xl sm:text-5xl font-black text-white mb-2">{stats.properties}+</p>
                  <p className="text-blue-200 font-medium text-xs sm:text-sm uppercase tracking-widest">Verified Listings</p>
                </div>
                <div className="px-4">
                  <Users className="w-8 h-8 text-indigo-400 mx-auto mb-4 opacity-80" />
                  <p className="text-4xl sm:text-5xl font-black text-white mb-2">{stats.tenants}+</p>
                  <p className="text-indigo-200 font-medium text-xs sm:text-sm uppercase tracking-widest">Happy Tenants</p>
                </div>
                <div className="px-4">
                  <MapPin className="w-8 h-8 text-purple-400 mx-auto mb-4 opacity-80" />
                  <p className="text-4xl sm:text-5xl font-black text-white mb-2">{stats.cities}+</p>
                  <p className="text-purple-200 font-medium text-xs sm:text-sm uppercase tracking-widest">Cities Covered</p>
                </div>
                <div className="px-4">
                  <TrendingUp className="w-8 h-8 text-emerald-400 mx-auto mb-4 opacity-80" />
                  <p className="text-4xl sm:text-5xl font-black text-white mb-2">{stats.yearsExperience}+</p>
                  <p className="text-emerald-200 font-medium text-xs sm:text-sm uppercase tracking-widest">Years of Trust</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Featured Properties */}
      {featuredProperties.length > 0 && (
        <div className="py-24 bg-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-50 rounded-full blur-3xl opacity-50 -mr-20 -mt-20"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-50 rounded-full blur-3xl opacity-50 -ml-20 -mb-20"></div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="flex justify-between items-end mb-12">
              <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
                <h2 className="text-sm text-blue-600 font-black tracking-widest uppercase mb-3">Premium Selection</h2>
                <p className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900">Featured Properties</p>
              </motion.div>
              <Link to="/properties" className="hidden sm:flex items-center text-blue-600 font-bold hover:text-blue-700 transition-colors group">
                View All <ChevronRight className="w-5 h-5 ml-1 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredProperties.map((property, idx) => (
                <motion.div 
                  key={property.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-white rounded-3xl overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 hover:shadow-xl transition-all hover:-translate-y-1 group cursor-pointer flex flex-col"
                  onClick={() => navigate(`/properties/${property.id}`)}
                >
                  <div className="relative h-64 overflow-hidden">
                    <img 
                      src={property.images?.[0] || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80'} 
                      alt={property.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-slate-800 shadow-sm">
                      {property.type}
                    </div>
                    <div className="absolute bottom-4 right-4 bg-blue-600 px-4 py-2 rounded-xl text-white font-black shadow-lg">
                      Rs. {property.price.toLocaleString()}
                      <span className="text-xs font-medium text-blue-200 ml-1">/mo</span>
                    </div>
                  </div>
                  
                  <div className="p-6 flex-grow flex flex-col">
                    <h3 className="text-xl font-bold text-slate-900 mb-2 line-clamp-1">{property.title}</h3>
                    <p className="text-slate-500 flex items-center text-sm mb-6">
                      <MapPin className="w-4 h-4 mr-1 text-blue-500" /> {property.address}, {property.city}
                    </p>
                    
                    <div className="mt-auto grid grid-cols-3 gap-4 pt-6 border-t border-slate-100">
                      <div className="flex flex-col items-center">
                        <Bed className="w-5 h-5 text-slate-400 mb-1" />
                        <span className="text-sm font-semibold text-slate-700">{property.bedrooms} Beds</span>
                      </div>
                      <div className="flex flex-col items-center border-l border-slate-100">
                        <Bath className="w-5 h-5 text-slate-400 mb-1" />
                        <span className="text-sm font-semibold text-slate-700">{property.bathrooms} Baths</span>
                      </div>
                      <div className="flex flex-col items-center border-l border-slate-100">
                        <Square className="w-5 h-5 text-slate-400 mb-1" />
                        <span className="text-sm font-semibold text-slate-700">{property.areaSqFt} sqft</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
            
            <div className="mt-10 text-center sm:hidden">
              <Link to="/properties" className="inline-flex items-center text-blue-600 font-bold hover:text-blue-700 transition-colors">
                View All Properties <ChevronRight className="w-5 h-5 ml-1" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Why Choose Us */}
      <div className="py-24 relative bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-20">
            <h2 className="text-sm text-indigo-600 font-black tracking-widest uppercase mb-3">The Mero Ghar Advantage</h2>
            <p className="mt-2 text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
              Why We Are Different
            </p>
            <p className="mt-6 max-w-2xl text-xl text-slate-500 mx-auto font-light leading-relaxed">
              Everything you need to rent or manage a property, seamlessly integrated into one beautiful, secure platform.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {[
              {
                icon: <Search className="w-8 h-8 text-blue-600" />,
                title: "Smart Discovery",
                desc: "Find verified properties on an interactive map. Our advanced filters ensure you only see homes that match your exact needs.",
                bg: "glass-vibrant-blue"
              },
              {
                icon: <Shield className="w-8 h-8 text-indigo-600" />,
                title: "100% Secure Process",
                desc: "Every listing and user is verified. Sign legally binding digital leases and handle everything without messy paperwork.",
                bg: "glass-vibrant-purple"
              },
              {
                icon: <HomeIcon className="w-8 h-8 text-emerald-600" />,
                title: "Seamless Management",
                desc: "Pay rent automatically via Khalti. Report maintenance issues directly to your landlord through our dedicated dashboard.",
                bg: "glass-vibrant-emerald"
              }
            ].map((step, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.2 }}
                className={`p-10 text-center group hover-lift relative overflow-hidden rounded-3xl ${step.bg} border border-white/50 shadow-sm`}
              >
                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white/40 rounded-full blur-2xl"></div>
                <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-8 bg-white shadow-sm transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3">
                  {step.icon}
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-4">{step.title}</h3>
                <p className="text-slate-700 leading-relaxed font-medium">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="relative overflow-hidden py-24 lg:py-32">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-purple-900 to-blue-900 animate-gradient-x"></div>
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80')] opacity-10 bg-cover bg-center mix-blend-overlay"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}>
            <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white mb-6">
              Ready to find your happy place? <br/>
              <span className="text-gradient-primary">Join thousands of happy users.</span>
            </h2>
            <p className="text-xl text-indigo-200 mb-10 max-w-2xl mx-auto font-light">
              Experience the future of real estate in Nepal. Secure, transparent, and completely digital.
            </p>
            <Link to="/register" className="inline-flex items-center justify-center px-10 py-5 border border-transparent text-lg font-bold rounded-full text-indigo-900 bg-white hover:bg-slate-50 shadow-[0_0_30px_rgba(255,255,255,0.3)] transition-all hover-lift group">
              Get Started Now
              <ChevronRight className="ml-2 w-6 h-6 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </div>

    </div>
  );
}
