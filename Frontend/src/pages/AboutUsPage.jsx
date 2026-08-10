import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Users, Building, Heart, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AboutUsPage() {
  const stats = [
    { label: 'Active Users', value: '10K+', icon: <Users className="w-6 h-6 text-blue-500" /> },
    { label: 'Properties Listed', value: '5,000+', icon: <Building className="w-6 h-6 text-indigo-500" /> },
    { label: 'Secure Transactions', value: '100%', icon: <Shield className="w-6 h-6 text-emerald-500" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pt-20 pb-16">
      
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-3xl mx-auto mb-20"
        >
          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight mb-6">
            Revolutionizing Real Estate in <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Nepal</span>
          </h1>
          <p className="text-xl text-slate-600 leading-relaxed font-light">
            Mero Ghar is Nepal's first fully digital, community-driven real estate platform. We believe finding a home should be transparent, secure, and stress-free.
          </p>
        </motion.div>

        {/* Story Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center mb-24">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-3xl transform -rotate-3 scale-[1.02] opacity-20 blur-lg"></div>
            <img 
              src="https://images.unsplash.com/photo-1518182170546-076616fd46bc?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
              alt="Kathmandu Valley" 
              className="relative rounded-3xl shadow-2xl object-cover h-[500px] w-full"
            />
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            <div>
              <h2 className="text-3xl font-bold text-slate-900 mb-4">Our Mission</h2>
              <p className="text-lg text-slate-600 leading-relaxed">
                For decades, renting a home or managing a property in Nepal meant dealing with messy paperwork, untrustworthy middlemen, and cash payments. 
                <br/><br/>
                We built Mero Ghar to change that. By combining rigorous KYC verification, legally binding digital leases, and seamless Khalti/eSewa integrations, we've created a platform where tenants and landlords can interact with 100% trust.
              </p>
            </div>

            <div className="space-y-4">
              {[
                'Zero hidden broker fees.',
                '100% verified properties and users.',
                'Automated digital rent payments.',
                '24/7 dedicated support team.'
              ].map((item, i) => (
                <div key={i} className="flex items-center text-slate-700 font-medium">
                  <CheckCircle className="w-5 h-5 text-emerald-500 mr-3 flex-shrink-0" />
                  {item}
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Stats Section */}
        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-12 mb-24">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-slate-100">
            {stats.map((stat, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="pt-8 md:pt-0 first:pt-0"
              >
                <div className="flex justify-center mb-4">{stat.icon}</div>
                <div className="text-4xl font-black text-slate-900 mb-2">{stat.value}</div>
                <div className="text-slate-500 font-medium uppercase tracking-wider text-sm">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center bg-gradient-to-br from-blue-900 to-indigo-900 rounded-3xl p-12 sm:p-16 shadow-2xl relative overflow-hidden"
        >
          <Heart className="absolute top-10 right-10 w-64 h-64 text-white opacity-5 transform rotate-12" />
          <div className="relative z-10">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">Ready to join the community?</h2>
            <p className="text-blue-100 text-lg mb-10 max-w-2xl mx-auto">
              Whether you are looking for your next dream home, or you want to rent out your property hassle-free, Mero Ghar is here for you.
            </p>
            <div className="flex justify-center gap-4">
              <Link to="/register" className="px-8 py-4 bg-white text-blue-900 font-bold rounded-xl hover:bg-slate-50 transition-colors shadow-lg">
                Create an Account
              </Link>
              <Link to="/properties" className="px-8 py-4 bg-blue-800 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors border border-blue-700">
                Browse Properties
              </Link>
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
