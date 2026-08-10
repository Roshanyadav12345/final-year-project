import React, { useState } from 'react';
import { Calendar, Clock, X, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';

export default function TourBookingModal({ isOpen, onClose, propertyTitle, propertyId }) {
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (!isOpen) return null;

  const timeSlots = [
    '10:00 AM', '11:30 AM', '01:00 PM', '02:30 PM', '04:00 PM', '05:30 PM'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedDate || !selectedTime) {
      toast.error('Please select both a date and a time slot.');
      return;
    }
    
    const toastId = toast.loading('Scheduling your tour...');
    try {
      await api.post('/tours', {
        propertyId,
        scheduledDate: selectedDate,
        scheduledTime: selectedTime
      });
      
      setIsSubmitted(true);
      toast.success('Tour scheduled successfully!', { id: toastId });
    } catch (error) {
      console.error('Tour scheduling failed:', error);
      toast.error(error.response?.data?.message || 'Failed to schedule tour.', { id: toastId });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full relative animate-fade-in-up overflow-y-auto max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white text-center relative">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-white/80 hover:text-white transition-colors bg-white/20 p-1.5 rounded-full"
          >
            <X size={20} />
          </button>
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm shadow-inner">
            <Calendar size={32} className="text-white" />
          </div>
          <h2 className="text-2xl font-extrabold mb-1">Schedule a Tour</h2>
          <p className="text-blue-100 text-sm font-medium">{propertyTitle}</p>
        </div>

        {/* Body */}
        <div className="p-8">
          {isSubmitted ? (
            <div className="text-center py-6 animate-fade-in-up">
              <CheckCircle size={64} className="text-green-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">Tour Confirmed!</h3>
              <p className="text-gray-600 mb-6">
                You are scheduled to visit on <br/>
                <span className="font-bold text-gray-900">{selectedDate}</span> at <span className="font-bold text-gray-900">{selectedTime}</span>.
              </p>
              <button
                onClick={onClose}
                className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 transition-colors"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Date Picker */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center">
                  <Calendar size={16} className="mr-2 text-blue-500" /> Select Date
                </label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl py-3 px-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 font-medium text-gray-700 transition-all cursor-pointer"
                />
              </div>

              {/* Time Slots */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center">
                  <Clock size={16} className="mr-2 text-blue-500" /> Available Times
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {timeSlots.map(slot => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedTime(slot)}
                      className={`py-2 px-4 rounded-xl text-sm font-bold border transition-all ${
                        selectedTime === slot 
                          ? 'bg-blue-600 border-blue-600 text-white shadow-md scale-105' 
                          : 'bg-white border-gray-200 text-gray-600 hover:border-blue-300 hover:bg-blue-50'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <button
                  type="submit"
                  disabled={!selectedDate || !selectedTime}
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-extrabold py-4 rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  Confirm Appointment
                </button>
                <p className="text-center text-xs text-gray-400 mt-3 font-medium">The owner will be notified of your request.</p>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
