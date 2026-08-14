import React, { useState, useEffect } from 'react';
import { X, Search, Home, User } from 'lucide-react';
import api from '../api/axios';

export default function StartChatModal({ isOpen, onClose, onSelectConversation }) {
  const [properties, setProperties] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchProperties();
    }
  }, [isOpen]);

  const fetchProperties = async () => {
    setLoading(true);
    try {
      // Fetch all properties so the tenant can select which one they want to chat about
      const res = await api.get('/properties?size=100'); // Fetch more to ensure we have a good list
      if (res.data.success) {
        setProperties(res.data.data.content || []);
      }
    } catch (error) {
      console.error('Failed to fetch properties:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const filteredProperties = properties.filter(p => 
    p.title.toLowerCase().includes(search.toLowerCase()) || 
    p.owner?.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full relative overflow-hidden flex flex-col max-h-[80vh]">
        
        {/* Header */}
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Start a Conversation</h2>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-gray-100 bg-gray-50">
          <div className="relative">
            <Search className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search properties or owners..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-2">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : filteredProperties.length > 0 ? (
            <div className="space-y-2">
              {filteredProperties.map(property => (
                <div 
                  key={property.id}
                  onClick={() => {
                    if (property.owner) {
                      onSelectConversation(property.id, property.owner.id);
                    }
                  }}
                  className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 cursor-pointer border border-transparent hover:border-gray-200 transition-all"
                >
                  <div className="w-12 h-12 rounded-lg bg-gray-200 overflow-hidden flex-shrink-0">
                    {property.images && property.images.length > 0 ? (
                      <img src={property.images[0].imageUrl} alt="Property" className="w-full h-full object-cover" />
                    ) : (
                      <Home className="w-6 h-6 m-3 text-gray-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-900 truncate">{property.title}</h3>
                    <div className="flex items-center text-sm text-gray-500 mt-1">
                      <User className="w-3.5 h-3.5 mr-1" />
                      <span className="truncate">{property.owner?.name || 'Unknown Owner'}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              No properties found matching your search.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
