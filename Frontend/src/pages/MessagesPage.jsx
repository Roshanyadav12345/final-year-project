import React, { useState, useEffect, useRef } from 'react';
import { useAuthStore } from '../store/authStore';
import api from '../api/axios';
import { MessageSquare, Send, User, Search, Clock, Home, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { Client } from '@stomp/stompjs';

// The socket lives on the same host as the REST API, so derive it rather than
// hardcoding a port that only exists on a developer machine.
function socketUrl() {
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
  return apiUrl.replace(/^http/, 'ws').replace(/\/api\/?$/, '') + '/ws-chat';
}

// Time alone is ambiguous once a message is older than today.
function formatTimestamp(value) {
  if (!value) return '';
  const date = new Date(value);
  const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const isToday = date.toDateString() === new Date().toDateString();
  return isToday ? time : `${date.toLocaleDateString([], { day: 'numeric', month: 'short' })}, ${time}`;
}

export default function MessagesPage() {
  const { user, accessToken } = useAuthStore();
  const [conversations, setConversations] = useState([]);
  const [activePropertyId, setActivePropertyId] = useState(null);
  const [activeOtherUserId, setActiveOtherUserId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);
  const stompClientRef = useRef(null);

  // Initialize WebSockets
  useEffect(() => {
    if (!accessToken) return;

    const client = new Client({
      brokerURL: socketUrl(),
      connectHeaders: {
        Authorization: `Bearer ${accessToken}`
      },
      debug: function (str) {
        // console.log(str);
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    client.onConnect = function (frame) {
      console.log('Connected to WebSockets');
      // Subscribe to private queue
      client.subscribe('/user/queue/messages', (message) => {
        const receivedMsg = JSON.parse(message.body);
        
        // Check if the received message belongs to the active conversation
        if (receivedMsg.propertyId === activePropertyIdRef.current && (receivedMsg.senderId === activeOtherUserIdRef.current || receivedMsg.receiverId === activeOtherUserIdRef.current)) {
          setMessages(prev => {
            // Check if we already optimistically added it (sender side)
            // Stomp will echo back the saved message
            const exists = prev.some(m => m.id === receivedMsg.id);
            if (exists) return prev;

            const formatted = {
              id: receivedMsg.id,
              type: receivedMsg.senderId === user.id ? 'me' : 'other',
              text: receivedMsg.content,
              senderName: receivedMsg.senderName,
              createdAt: receivedMsg.createdAt
            };
            return [...prev, formatted];
          });
          setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
        }
        
        // Refresh conversations list to update unread counts and last message
        fetchConversations(false);
      });
    };

    client.onStompError = function (frame) {
      console.error('Broker reported error: ' + frame.headers['message']);
      console.error('Additional details: ' + frame.body);
    };

    client.activate();
    stompClientRef.current = client;

    return () => {
      client.deactivate();
    };
  }, [accessToken, user?.id]);

  // Use refs for activePropertyId so the WebSocket closure can access the latest state
  const activePropertyIdRef = useRef(activePropertyId);
  const activeOtherUserIdRef = useRef(activeOtherUserId);
  useEffect(() => {
    activePropertyIdRef.current = activePropertyId;
    activeOtherUserIdRef.current = activeOtherUserId;
    if (activePropertyId && activeOtherUserId) {
      fetchMessages(activePropertyId, activeOtherUserId, true);
    }
  }, [activePropertyId, activeOtherUserId]);

  useEffect(() => {
    fetchConversations();
  }, []);

  const fetchConversations = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const res = await api.get('/messages/conversations');
      setConversations(res.data);
      if (res.data.length > 0 && !activePropertyIdRef.current) {
        setActivePropertyId(res.data[0].propertyId);
        setActiveOtherUserId(res.data[0].otherUserId);
      }
    } catch (error) {
      console.error('Failed to load conversations', error);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  const fetchMessages = async (propertyId, otherUserId, scrollToBot = true) => {
    try {
      const res = await api.get(`/messages/conversation/${propertyId}/${otherUserId}`);
      
      const formatted = res.data.map(m => ({
        id: m.id,
        type: m.senderId === user.id ? 'me' : 'other',
        text: m.content,
        senderName: m.senderName,
        createdAt: m.createdAt
      }));
      setMessages(formatted);
      if (scrollToBot) {
        setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
      }
    } catch (error) {
      console.error('Failed to load messages', error);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || !activePropertyId || !activeOtherUserId) return;

    const currentInput = input.trim();
    setInput('');

    const currentConv = conversations.find(c => c.propertyId === activePropertyId && c.otherUserId === activeOtherUserId);
    if (!currentConv) return;

    // Use WebSockets to send if connected
    if (stompClientRef.current && stompClientRef.current.connected) {
      stompClientRef.current.publish({
        destination: '/app/chat.send',
        body: JSON.stringify({
          receiverId: currentConv.otherUserId,
          propertyId: activePropertyId,
          content: currentInput
        })
      });
    } else {
      // Fallback to REST if WS is down
      try {
        await api.post('/messages', {
          receiverId: currentConv.otherUserId,
          propertyId: activePropertyId,
          content: currentInput
        });
        fetchConversations(false);
        fetchMessages(activePropertyId, activeOtherUserId, true);
      } catch (error) {
        toast.error('Failed to send message via fallback');
      }
    }
  };

  const term = search.trim().toLowerCase();
  const visibleConversations = term
    ? conversations.filter(c =>
        c.otherUserName?.toLowerCase().includes(term) ||
        c.propertyTitle?.toLowerCase().includes(term) ||
        c.lastMessage?.toLowerCase().includes(term))
    : conversations;

  const activeConversation = conversations.find(c => c.propertyId === activePropertyId && c.otherUserId === activeOtherUserId);

  return (
    <div className="max-w-6xl mx-auto px-4 py-4 sm:py-8 h-[calc(100vh-64px)] sm:h-[calc(100vh-80px)]">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 flex h-full overflow-hidden">
        
        {/* Left Sidebar - Conversations */}
        <div className={`w-full md:w-1/3 border-r border-gray-100 flex-col bg-gray-50 ${activeConversation ? 'hidden md:flex' : 'flex'}`}>
          <div className="p-4 sm:p-6 bg-white border-b border-gray-100">
            <h2 className="text-2xl font-extrabold text-gray-900 flex items-center">
              <MessageSquare className="w-6 h-6 mr-2 text-blue-600" />
              Messages
            </h2>
            <div className="mt-4 relative">
              <input 
                type="text" 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search conversations..." 
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <Search className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {loading && conversations.length === 0 ? (
              <div className="flex justify-center items-center h-full">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : visibleConversations.length > 0 ? (
              visibleConversations.map((conv) => (
                <div 
                  key={`${conv.propertyId}-${conv.otherUserId}`}
                  onClick={() => {
                    setActivePropertyId(conv.propertyId);
                    setActiveOtherUserId(conv.otherUserId);
                  }}
                  className={`p-4 rounded-xl cursor-pointer transition-all duration-200 border ${activePropertyId === conv.propertyId && activeOtherUserId === conv.otherUserId ? 'bg-blue-50 border-blue-200 shadow-sm' : 'bg-white border-transparent hover:border-gray-200 hover:shadow-sm'}`}
                >
                  <div className="flex items-center space-x-4">
                    <div className="relative">
                      {conv.propertyImage ? (
                        <img src={conv.propertyImage} alt="Property" className="w-14 h-14 rounded-xl object-cover shadow-sm" />
                      ) : (
                        <div className="w-14 h-14 bg-gray-200 rounded-xl flex items-center justify-center">
                          <Home className="w-6 h-6 text-gray-400" />
                        </div>
                      )}
                      {conv.unreadCount > 0 && (
                        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="text-sm font-bold text-gray-900 truncate pr-2">{conv.otherUserName}</h4>
                        <span className="text-xs font-medium text-gray-400 whitespace-nowrap">
                          {formatTimestamp(conv.lastMessageTime)}
                        </span>
                      </div>
                      <p className="text-xs text-blue-600 font-semibold mb-1 truncate">{conv.propertyTitle}</p>
                      <p className={`text-sm truncate ${conv.unreadCount > 0 ? 'text-gray-900 font-bold' : 'text-gray-500'}`}>
                        {conv.lastMessage}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-gray-500 mt-10">
                <MessageSquare className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                <p>No conversations yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Area - Chat Window */}
        <div className={`flex-1 flex-col bg-white ${activeConversation ? 'flex' : 'hidden md:flex'}`}>
          {activeConversation ? (
            <>
              {/* Chat Header */}
              <div className="p-4 sm:p-6 border-b border-gray-100 flex items-center justify-between bg-white shadow-sm z-10">
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => { setActivePropertyId(null); setActiveOtherUserId(null); }}
                    className="md:hidden p-2 -ml-2 text-gray-500 hover:text-gray-900"
                    aria-label="Back to conversations"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{activeConversation.otherUserName}</h3>
                    <p className="text-sm text-gray-500 font-medium">Re: {activeConversation.propertyTitle}</p>
                  </div>
                </div>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50" style={{ backgroundImage: 'radial-gradient(#e5e7eb 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
                {messages.length > 0 ? messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.type === 'me' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] rounded-2xl px-6 py-3 shadow-sm ${msg.type === 'me' ? 'bg-blue-600 text-white rounded-br-sm' : 'bg-white text-gray-800 border border-gray-100 rounded-bl-sm'}`}>
                      <p className="text-[15px] leading-relaxed">{msg.text}</p>
                      <div className={`text-xs mt-2 font-medium flex items-center ${msg.type === 'me' ? 'text-blue-100' : 'text-gray-400'}`}>
                        <Clock className="w-3 h-3 mr-1" />
                        {formatTimestamp(msg.createdAt)}
                      </div>
                    </div>
                  </div>
                )) : (
                  <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4">
                    <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center">
                      <MessageSquare className="w-12 h-12 text-gray-300" />
                    </div>
                    <p className="font-medium">Send a message to start the conversation</p>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input */}
              <div className="p-4 sm:p-6 bg-white border-t border-gray-100">
                <form onSubmit={handleSend} className="flex space-x-3">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type your message here..."
                    className="flex-1 bg-gray-50 border border-gray-200 rounded-full px-5 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-[15px]"
                  />
                  <button
                    type="submit"
                    disabled={!input.trim()}
                    className="bg-blue-600 text-white rounded-full w-12 h-12 flex-shrink-0 flex items-center justify-center hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send className="w-6 h-6 ml-1" />
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 bg-gray-50">
              <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center shadow-sm mb-6 border border-gray-100">
                <MessageSquare className="w-16 h-16 text-gray-300" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Your Messages</h3>
              <p>Select a conversation from the left to start chatting</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
