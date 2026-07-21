import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, User } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuthStore } from '../store/authStore';

export default function MessageOwnerModal({ isOpen, onClose, ownerName, ownerId, propertyId }) {
  const { user } = useAuthStore();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      fetchMessages();
      scrollToBottom();
    }
  }, [isOpen, propertyId]);

  const fetchMessages = async () => {
    try {
      const res = await api.get(`/messages/conversation/${propertyId}/${ownerId}`);
      if (res.data.length === 0) {
        setMessages([
          { id: 1, type: 'owner', text: `Hi there! I'm ${ownerName}. Do you have any questions about the property?` }
        ]);
      } else {
        const formatted = res.data.map(m => ({
          id: m.id,
          type: m.senderId === user.id ? 'tenant' : 'owner',
          text: m.content
        }));
        setMessages(formatted);
      }
    } catch (error) {
      console.error('Failed to fetch messages:', error);
      // Fallback
      setMessages([
        { id: 1, type: 'owner', text: `Hi there! I'm ${ownerName}. Do you have any questions about the property?` }
      ]);
    }
  };

  if (!isOpen) return null;

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const currentInput = input.trim();
    setInput('');
    setIsTyping(true);

    try {
      // 1. Optimistic UI update
      const tempId = Date.now();
      setMessages(prev => [...prev, { id: tempId, type: 'tenant', text: currentInput }]);
      
      // 2. Actual API call
      await api.post('/messages', {
        receiverId: ownerId,
        propertyId: propertyId,
        content: currentInput
      });

      // Mock Owner response to simulate real chat feel (until websockets)
      setTimeout(() => {
        setIsTyping(false);
        setMessages(prev => [...prev, {
          id: Date.now() + 1,
          type: 'owner',
          text: "Thanks for reaching out! I've received your message. I'm currently offline, but I will get back to you with an answer shortly. You can also schedule a tour if you'd like to see it in person!"
        }]);
      }, 2000);

    } catch (error) {
      console.error('Failed to send message:', error);
      setIsTyping(false);
      toast.error('Failed to send message. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full relative animate-fade-in-up overflow-hidden h-[600px] flex flex-col">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-gray-900 to-gray-800 p-4 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold shadow-inner">
              {ownerName?.charAt(0) || 'O'}
            </div>
            <div>
              <h3 className="font-bold text-white text-md">{ownerName}</h3>
              <p className="text-gray-300 text-xs flex items-center gap-1">
                Property Owner
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-white/80 hover:text-white transition-colors bg-white/10 p-2 rounded-full"
          >
            <X size={20} />
          </button>
        </div>

        {/* Messages Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
          <div className="text-center mb-6">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider bg-gray-200 px-3 py-1 rounded-full">Today</span>
          </div>

          {messages.map(msg => (
            <div key={msg.id} className={`flex ${msg.type === 'tenant' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex items-end gap-2 max-w-[85%] ${msg.type === 'tenant' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm ${msg.type === 'tenant' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'}`}>
                  {msg.type === 'tenant' ? <User size={16} /> : ownerName?.charAt(0) || 'O'}
                </div>
                <div className={`p-3 rounded-2xl text-sm ${
                  msg.type === 'tenant' 
                    ? 'bg-blue-600 text-white rounded-br-none shadow-sm' 
                    : 'bg-white border border-gray-100 text-gray-700 rounded-bl-none shadow-sm'
                }`}>
                  {msg.text}
                </div>
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className="flex justify-start">
              <div className="flex items-end gap-2 max-w-[85%]">
                <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-gray-200 text-gray-600 shadow-sm">
                  {ownerName?.charAt(0) || 'O'}
                </div>
                <div className="p-4 rounded-2xl bg-white border border-gray-100 rounded-bl-none shadow-sm">
                  <div className="flex gap-1.5">
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-gray-100">
          <form onSubmit={handleSend} className="relative flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
              className="w-full bg-gray-100 border-none text-sm rounded-full py-3 px-5 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="p-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 shadow-md disabled:opacity-50 disabled:shadow-none transition-all flex-shrink-0"
            >
              <Send size={18} className="ml-0.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
