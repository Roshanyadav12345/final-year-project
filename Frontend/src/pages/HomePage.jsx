import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Home as HomeIcon, Shield, Star, ChevronRight, TrendingUp, Users, Building } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../api/axios';

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15
    }
  }
};

const fadeUpVariant = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.25, 0.8, 0.25, 1] } }
};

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
    <div className="flex flex-col min-h-screen bg-slate-50">
      {/* Hero Section */}
      <div className="relative bg-slate-900 overflow-hidden">
        <div className="absolute inset-0">
          <motion.img
            initial={{ scale: 1.1, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.5 }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=2075&q=80"
            alt="Luxury home in Nepal"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/90 to-transparent mix-blend-multiply" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-80" />
          {/* Animated Blobs */}
          <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
          <div className="absolute top-0 -right-4 w-72 h-72 bg-yellow-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-20 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 lg:py-48 flex flex-col justify-center min-h-[85vh]">
          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            animate="show"
            className="max-w-3xl"
          >
            <motion.div variants={fadeUpVariant} className="mb-6">
              <span className="inline-flex items-center py-1.5 px-4 rounded-full bg-blue-500/20 text-blue-300 backdrop-blur-md border border-blue-400/30 font-semibold text-sm shadow-[0_0_15px_rgba(59,130,246,0.3)]">
                <Star className="w-4 h-4 mr-2 text-amber-400" />
                Mero Ghar - Property Platform Nepal
              </span>
            </motion.div>
            
            <motion.h1 variants={fadeUpVariant} className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight mb-8 leading-[1.1]">
              Find Your Perfect Home <br className="hidden sm:block"/>
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-emerald-400 animate-gradient-x">Without the Hassle.</span>
            </motion.h1>
            
            <motion.p variants={fadeUpVariant} className="text-xl sm:text-2xl text-slate-300 mb-12 leading-relaxed max-w-2xl font-light">
              Discover verified rentals, sign digital leases, and pay rent automatically. The most trusted real estate platform in Nepal.
            </motion.p>
            
            <motion.div variants={fadeUpVariant} className="flex flex-col sm:flex-row gap-5">
              <Link to="/properties" className="inline-flex items-center justify-center px-8 py-4 text-lg font-bold rounded-full text-white bg-blue-600 shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-all transform hover:-translate-y-1 hover:bg-blue-500 hover:shadow-[0_0_30px_rgba(37,99,235,0.6)]">
                <Search className="w-5 h-5 mr-2" />
                Browse Properties
              </Link>
              <Link to="/register" className="inline-flex items-center justify-center px-8 py-4 text-lg font-bold rounded-full text-white bg-white/10 backdrop-blur-lg border border-white/20 transition-all hover:bg-white/20 hover-lift">
                List Your Property
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Dynamic Stats Section */}
      <div className="relative z-10 -mt-16 mx-4 sm:mx-auto max-w-6xl">
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="glass-strong rounded-3xl overflow-hidden"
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
                  <TrendingUp className="w-8 h-8 text-amber-400 mx-auto mb-4 opacity-80" />
                  <p className="text-4xl sm:text-5xl font-black text-white mb-2">{stats.yearsExperience}+</p>
                  <p className="text-amber-200 font-medium text-xs sm:text-sm uppercase tracking-widest">Years of Trust</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* How It Works */}
      <div className="py-32 relative">
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-20"
          >
            <h2 className="text-sm text-blue-600 font-black tracking-widest uppercase mb-3">Process</h2>
            <p className="mt-2 text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
              How Mero Ghar Works
            </p>
            <p className="mt-6 max-w-2xl text-xl text-slate-500 mx-auto font-light leading-relaxed">
              Everything you need to rent or manage a property, seamlessly integrated into one beautiful platform.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-14">
            {[
              {
                icon: <Search className="w-8 h-8 text-blue-600" />,
                title: "1. Discover",
                desc: "Browse verified properties on our interactive map. Compare options and save your favorites to a wishlist.",
                bg: "glass-vibrant-blue"
              },
              {
                icon: <Shield className="w-8 h-8 text-purple-600" />,
                title: "2. Book Securely",
                desc: "Send booking requests directly to owners. Once approved, generate a legally binding Digital Lease Agreement instantly.",
                bg: "glass-vibrant-purple"
              },
              {
                icon: <HomeIcon className="w-8 h-8 text-emerald-600" />,
                title: "3. Move In & Manage",
                desc: "Pay rent automatically via Khalti. Report maintenance issues directly through our dedicated complaint system.",
                bg: "glass-vibrant-emerald"
              }
            ].map((step, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.2 }}
                className={`p-10 text-center group hover-lift relative overflow-hidden rounded-3xl ${step.bg}`}
              >
                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white/40 rounded-full blur-2xl"></div>
                <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-8 bg-white shadow-sm transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3">
                  {step.icon}
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-4">{step.title}</h3>
                <p className="text-slate-800 leading-relaxed font-medium">{step.desc}</p>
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
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white mb-6">
              Ready to move in? <br/>
              <span className="text-gradient-primary">Join thousands of happy tenants.</span>
            </h2>
            <p className="text-xl text-slate-300 mb-10 max-w-2xl mx-auto font-light">
              Experience the future of real estate in Nepal. Secure, transparent, and completely digital.
            </p>
            <Link to="/register" className="inline-flex items-center justify-center px-10 py-5 border border-transparent text-lg font-bold rounded-full text-slate-900 bg-white hover:bg-slate-50 shadow-[0_0_30px_rgba(255,255,255,0.3)] transition-all hover-lift group">
              Get Started Now
              <ChevronRight className="ml-2 w-6 h-6 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </div>

    </div>
  );
}
