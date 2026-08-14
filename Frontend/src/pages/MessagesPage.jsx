import React, { useState, useEffect, useRef } from 'react';
import { useAuthStore } from '../store/authStore';
import api from '../api/axios';
import { MessageSquare, Send, User, Search, Clock, Home } from 'lucide-react';
import toast from 'react-hot-toast';
import { Client } from '@stomp/stompjs';
import StartChatModal from '../components/StartChatModal';
import { Plus } from 'lucide-react';

export default function MessagesPage() {
  const { user, token } = useAuthStore();
  const [conversations, setConversations] = useState([]);
  const [activePropertyId, setActivePropertyId] = useState(null);
  const [activeOtherUserId, setActiveOtherUserId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);
  const stompClientRef = useRef(null);
  const [showStartChat, setShowStartChat] = useState(false);

  // Initialize WebSockets
  useEffect(() => {
    if (!token) return;

    const client = new Client({
      brokerURL: 'ws://localhost:8080/ws-chat',
      connectHeaders: {
        Authorization: `Bearer ${token}`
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
  }, [token, user?.id]);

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

  const activeConversation = conversations.find(c => c.propertyId === activePropertyId && c.otherUserId === activeOtherUserId);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 h-[calc(100vh-80px)]">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 flex h-full overflow-hidden">
        
        {/* Left Sidebar - Conversations */}
        <div className={`border-r border-gray-100 flex-col bg-gray-50 w-full md:w-1/3 md:flex ${activeConversation ? 'hidden' : 'flex'}`}>
          <div className="p-6 bg-white border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-extrabold text-gray-900 flex items-center">
                <MessageSquare className="w-6 h-6 mr-2 text-blue-600" />
                Messages
              </h2>
              {user?.role === 'TENANT' && (
                <button
                  onClick={() => setShowStartChat(true)}
                  className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-full transition-colors"
                  title="Start New Chat"
                >
                  <Plus className="w-5 h-5" />
                </button>
              )}
            </div>
            <div className="mt-4 relative">
              <input 
                type="text" 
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
            ) : conversations.length > 0 ? (
              conversations.map((conv) => (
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
                          {new Date(conv.lastMessageTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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
        <div className={`flex-col bg-white w-full md:w-2/3 md:flex-1 md:flex ${!activeConversation ? 'hidden' : 'flex'}`}>
          {activeConversation ? (
            <>
              {/* Chat Header */}
              <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-white shadow-sm z-10">
                <div className="flex items-center space-x-4">
                  <button 
                    onClick={() => { setActivePropertyId(null); setActiveOtherUserId(null); }}
                    className="md:hidden mr-1 p-2 -ml-3 hover:bg-gray-100 rounded-full text-gray-500 transition-colors"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path>
                    </svg>
                  </button>
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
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
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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
              <div className="p-6 bg-white border-t border-gray-100">
                <form onSubmit={handleSend} className="flex space-x-4">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type your message here..."
                    className="flex-1 bg-gray-50 border border-gray-200 rounded-full px-6 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-[15px]"
                  />
                  <button
                    type="submit"
                    disabled={!input.trim()}
                    className="bg-blue-600 text-white rounded-full w-14 h-14 flex items-center justify-center hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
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
      
      <StartChatModal 
        isOpen={showStartChat} 
        onClose={() => setShowStartChat(false)} 
        onSelectConversation={(propertyId, ownerId) => {
          setShowStartChat(false);
          setActivePropertyId(propertyId);
          setActiveOtherUserId(ownerId);
          // Optimistically add to conversations if not exists
          setConversations(prev => {
            const exists = prev.find(c => c.propertyId === propertyId && c.otherUserId === ownerId);
            if (exists) return prev;
            return [{
              propertyId,
              otherUserId: ownerId,
              otherUserName: 'Selected Owner',
              lastMessage: 'Start chatting...',
              lastMessageTime: new Date().toISOString(),
              unreadCount: 0
            }, ...prev];
          });
        }} 
      />
    </div>
  );
}
