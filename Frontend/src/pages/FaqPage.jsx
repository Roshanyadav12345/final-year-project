import React from 'react';

export default function FaqPage() {
  const faqs = [
    { question: "How do I book a property?", answer: "To book a property, you must register as a Tenant, browse the available properties, and click 'Request to Book' on the property details page." },
    { question: "Is my payment secure?", answer: "Yes, we integrate with secure local payment gateways like eSewa to ensure your transactions are safe." },
    { question: "How long does KYC verification take?", answer: "KYC verification typically takes 24-48 hours. Our admin team will review your submitted documents." },
    { question: "Can I schedule a tour?", answer: "Yes! You can schedule a virtual or physical tour from the property details page." }
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto animate-fade-in-up">
        <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 mb-8 text-center">Frequently Asked Questions</h1>
        <div className="space-y-6">
          {faqs.map((faq, index) => (
            <div key={index} className="glass-card p-6 border-l-4 border-l-blue-500">
              <h3 className="text-xl font-bold text-slate-900 mb-3">{faq.question}</h3>
              <p className="text-slate-600 leading-relaxed">{faq.answer}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
