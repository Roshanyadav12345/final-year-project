import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, User } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuthStore } from '../store/authStore';

export default function MessageOwnerModal({ isOpen, onClose, ownerName, ownerId, propertyId }) {
  const { user } = useAuthStore();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [error, setError] = useState(false);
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
      setError(false);
      setMessages(res.data.map(m => ({
        id: m.id,
        type: m.senderId === user.id ? 'tenant' : 'owner',
        text: m.content,
        createdAt: m.createdAt
      })));
    } catch (err) {
      console.error('Failed to fetch messages:', err);
      setError(true);
      setMessages([]);
    }
  };

  if (!isOpen) return null;

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const currentInput = input.trim();
    const tempId = `temp-${Date.now()}`;
    setInput('');

    // Show it immediately, then reconcile with the saved message - or take it
    // back off the screen if the send actually failed.
    setMessages(prev => [...prev, { id: tempId, type: 'tenant', text: currentInput, pending: true }]);

    try {
      const res = await api.post('/messages', {
        receiverId: ownerId,
        propertyId: propertyId,
        content: currentInput
      });

      setMessages(prev => prev.map(m => m.id === tempId
        ? { id: res.data.id, type: 'tenant', text: res.data.content, createdAt: res.data.createdAt }
        : m));
    } catch (err) {
      console.error('Failed to send message:', err);
      setMessages(prev => prev.filter(m => m.id !== tempId));
      setInput(currentInput);
      toast.error('Failed to send message. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full relative animate-fade-in-up overflow-hidden h-[600px] max-h-[90vh] flex flex-col">
        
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
          {error && (
            <div className="text-center text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg py-3 px-4">
              Could not load this conversation. Please try again.
            </div>
          )}

          {!error && messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 px-6">
              <MessageSquare className="w-10 h-10 mb-3 text-gray-300" />
              <p className="text-sm">No messages yet. Ask {ownerName} about the property.</p>
            </div>
          )}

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
                } ${msg.pending ? 'opacity-60' : ''}`}>
                  {msg.text}
                </div>
              </div>
            </div>
          ))}
          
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
