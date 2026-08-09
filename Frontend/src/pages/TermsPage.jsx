import React from 'react';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto glass-card p-8 sm:p-12 animate-fade-in-up">
        <h1 className="text-4xl font-extrabold text-slate-900 mb-8 text-center">Terms of Service</h1>
        
        <div className="prose prose-blue max-w-none text-slate-600">
          <p className="lead text-lg mb-6">Welcome to Mero Ghar. By accessing or using our platform, you agree to be bound by these Terms of Service.</p>
          
          <h2 className="text-2xl font-bold text-slate-800 mt-8 mb-4">1. Acceptance of Terms</h2>
          <p>By registering for and/or using the Services in any manner, including but not limited to visiting or browsing the Site, you agree to these Terms of Service and all other operating rules, policies and procedures that may be published from time to time on the Site by us, each of which is incorporated by reference and each of which may be updated from time to time without notice to you.</p>

          <h2 className="text-2xl font-bold text-slate-800 mt-8 mb-4">2. Description of Service</h2>
          <p>Mero Ghar provides a platform for property owners to list their properties and for tenants to discover, book, and manage their rentals. We are not a real estate agency and do not own any of the properties listed.</p>

          <h2 className="text-2xl font-bold text-slate-800 mt-8 mb-4">3. User Conduct</h2>
          <p>You agree not to use the Services for any purpose that is prohibited by these Terms of Service. You are responsible for all of your activity in connection with the Services.</p>

          <h2 className="text-2xl font-bold text-slate-800 mt-8 mb-4">4. Payment Terms</h2>
          <p>All payments made through our integrated gateways (eSewa, Khalti) are subject to their respective terms and conditions. Mero Ghar acts as an intermediary to facilitate the booking process.</p>
        </div>
      </div>
    </div>
  );
}
