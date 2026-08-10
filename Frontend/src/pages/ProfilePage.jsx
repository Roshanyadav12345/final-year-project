import React from 'react';
import { useAuthStore } from '../store/authStore';
import { User, Mail, Phone, Shield, CheckCircle, Clock, Award, Key, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ProfilePage() {
  const { user } = useAuthStore();

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'TENANT': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'OWNER': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'INSPECTOR': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'SUPER_ADMIN': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-10 px-4 sm:px-6 lg:px-8 min-h-screen">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
        
        {/* Header Background */}
        <div className="h-48 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 relative">
          <div className="absolute inset-0 bg-black/10 mix-blend-multiply"></div>
          <div className="absolute -bottom-16 left-10">
            <div className="w-32 h-32 bg-white rounded-full p-2 shadow-2xl flex items-center justify-center border border-gray-100">
              {user?.avatar ? (
                <img src={user.avatar} alt={user?.name} className="w-full h-full rounded-full object-cover" />
              ) : (
                <div className="w-full h-full bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                  <User className="w-12 h-12" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Profile Content */}
        <div className="pt-20 px-10 pb-10">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8">
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900 flex items-center">
                {user?.name || 'Loading...'}
                {user?.verified && (
                  <CheckCircle className="w-6 h-6 text-green-500 ml-2" title="Verified User" />
                )}
              </h1>
              <div className="flex items-center mt-2 space-x-3">
                <span className={`px-3 py-1 text-xs font-bold rounded-full border ${getRoleBadgeColor(user?.role)}`}>
                  {user?.role}
                </span>
                <span className="text-sm text-slate-500 flex items-center font-medium">
                  <MapPin className="w-4 h-4 mr-1 text-slate-400" />
                  Nepal
                </span>
              </div>
            </div>
            <button className="mt-4 sm:mt-0 px-6 py-2.5 bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold rounded-xl transition-colors border border-blue-200 shadow-sm flex items-center">
              Edit Profile
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Details */}
            <div className="lg:col-span-2 space-y-6">
              
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                  <User className="w-5 h-5 mr-2 text-blue-500" />
                  Personal Information
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Full Name</label>
                    <p className="mt-1 text-slate-900 font-medium">{user?.name}</p>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
                    <div className="mt-1 flex items-center text-slate-900 font-medium">
                      <Mail className="w-4 h-4 mr-2 text-slate-400" />
                      {user?.email}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Phone Number</label>
                    <div className="mt-1 flex items-center text-slate-900 font-medium">
                      <Phone className="w-4 h-4 mr-2 text-slate-400" />
                      {user?.phone || '+977 - Not provided'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                  <Key className="w-5 h-5 mr-2 text-purple-500" />
                  Security Settings
                </h3>
                <div className="flex items-center justify-between p-4 bg-white rounded-xl border border-slate-200">
                  <div>
                    <p className="font-bold text-slate-900">Password</p>
                    <p className="text-sm text-slate-500 mt-1">Last changed 3 months ago</p>
                  </div>
                  <button className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors">
                    Update
                  </button>
                </div>
              </div>

            </div>

            {/* Right Column: Status & Activity */}
            <div className="space-y-6">
              
              <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100 relative overflow-hidden">
                <Shield className="absolute -bottom-4 -right-4 w-32 h-32 text-blue-200 opacity-30 transform rotate-12" />
                <h3 className="text-lg font-bold text-blue-900 mb-4 flex items-center relative z-10">
                  <Award className="w-5 h-5 mr-2 text-blue-600" />
                  Verification Status
                </h3>
                
                {user?.verified ? (
                  <div className="relative z-10">
                    <div className="flex items-center text-green-700 font-bold bg-green-100/50 p-3 rounded-xl border border-green-200 mb-3">
                      <CheckCircle className="w-5 h-5 mr-2" />
                      KYC Verified
                    </div>
                    <p className="text-sm text-blue-800/80 leading-relaxed font-medium">
                      Your identity has been verified. You have full access to all features on Mero Ghar.
                    </p>
                  </div>
                ) : (
                  <div className="relative z-10">
                    <div className="flex items-center text-amber-700 font-bold bg-amber-100/50 p-3 rounded-xl border border-amber-200 mb-3">
                      <Clock className="w-5 h-5 mr-2" />
                      Pending Verification
                    </div>
                    <p className="text-sm text-blue-800/80 leading-relaxed font-medium">
                      Please submit your KYC documents to gain full access to the platform.
                    </p>
                    <button className="mt-4 w-full px-4 py-2 bg-blue-600 text-white font-bold rounded-xl shadow-sm hover:bg-blue-700 transition-colors">
                      Submit KYC Now
                    </button>
                  </div>
                )}
              </div>

            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
