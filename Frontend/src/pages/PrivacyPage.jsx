import React from 'react';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto glass-card p-8 sm:p-12 animate-fade-in-up">
        <h1 className="text-4xl font-extrabold text-slate-900 mb-8 text-center">Privacy Policy</h1>
        
        <div className="prose prose-blue max-w-none text-slate-600">
          <p className="lead text-lg mb-6">At Mero Ghar, we take your privacy seriously. This Privacy Policy explains how we collect, use, disclose, and safeguard your information.</p>
          
          <h2 className="text-2xl font-bold text-slate-800 mt-8 mb-4">1. Information We Collect</h2>
          <p>We collect information that you provide directly to us when you register for an account, update your profile, submit KYC documents, or communicate with us. This includes your name, email address, phone number, and physical address.</p>

          <h2 className="text-2xl font-bold text-slate-800 mt-8 mb-4">2. How We Use Your Information</h2>
          <p>We use the information we collect to provide, maintain, and improve our services, process transactions, send you technical notices and support messages, and respond to your comments and questions.</p>

          <h2 className="text-2xl font-bold text-slate-800 mt-8 mb-4">3. Data Security</h2>
          <p>We have implemented measures designed to secure your personal information from accidental loss and from unauthorized access, use, alteration, and disclosure. All information you provide to us is stored on secure servers behind firewalls.</p>

          <h2 className="text-2xl font-bold text-slate-800 mt-8 mb-4">4. Sharing of Information</h2>
          <p>We may share your information with property owners if you are a tenant requesting a booking, or with tenants if you are a property owner. We do not sell your personal information to third parties.</p>
        </div>
      </div>
    </div>
  );
}
