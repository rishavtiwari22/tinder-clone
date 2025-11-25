import { useState, useEffect, useRef } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Send, MoreVertical, User, Heart, Smile, Image, Camera } from 'lucide-react';
import axios from '../../utils/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';
import { useSocket } from '../../contexts/SocketContext';

const ChatPage = () => {
  const { matchId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket, joinMatch, leaveMatch, startTyping, stopTyping } = useSocket();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [typing, setTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const matchedUser = location.state?.matchedUser;

  useEffect(() => {
    if (matchId) {
      fetchMessages();
      // Join the match room for real-time updates
      if (socket) {
        joinMatch(matchId);
      }
    }

    // Cleanup when leaving the chat
    return () => {
      if (matchId && socket) {
        leaveMatch(matchId);
      }
    };
  }, [matchId, socket]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Socket event listeners
  useEffect(() => {
    if (socket) {
      // Listen for new messages
      const handleNewMessage = ({ message, matchId: receivedMatchId }) => {
        if (receivedMatchId === matchId) {
          setMessages(prev => [...prev, message]);
        }
      };

      // Listen for typing indicators
      const handleUserTyping = ({ userId, isTyping }) => {
        if (userId !== user._id) {
          setTyping(isTyping);
        }
      };

      socket.on('new-message', handleNewMessage);
      socket.on('user-typing', handleUserTyping);

      // Cleanup listeners
      return () => {
        socket.off('new-message', handleNewMessage);
        socket.off('user-typing', handleUserTyping);
      };
    }
  }, [socket, matchId, user._id]);

  const fetchMessages = async () => {
    try {
      const response = await axios.get(`/messages/${matchId}`);
      setMessages(response.data.messages || []);
      setLoading(false);
    } catch (error) {
      console.error('Failed to load messages:', error);
      toast.error('Failed to load messages');
      setLoading(false);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;

    setSending(true);
    const messageText = newMessage.trim();
    setNewMessage('');

    // Stop typing indicator
    if (socket) {
      stopTyping(matchId);
    }

    // Clear typing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }

    // Optimistically add message to UI
    const tempMessage = {
      _id: Date.now().toString(),
      sender: user._id || user.id, // Handle both _id and id
      content: messageText,
      createdAt: new Date().toISOString(),
      isTemp: true
    };
    setMessages(prev => [...prev, tempMessage]);

    try {
      const response = await axios.post(`/messages/${matchId}`, {
        content: messageText
      });

      const savedMessage = response.data.message;

      // Replace temp message with real message
      setMessages(prev => 
        prev.map(msg => 
          msg._id === tempMessage._id ? savedMessage : msg
        )
      );

      // Emit real-time message to other users in the match
      if (socket) {
        socket.emit('send-message', {
          matchId,
          message: savedMessage
        });
      }

    } catch (error) {
      console.error('Failed to send message:', error);
      toast.error('Failed to send message');
      // Remove temp message on error
      setMessages(prev => prev.filter(msg => msg._id !== tempMessage._id));
      setNewMessage(messageText); // Restore message in input
    } finally {
      setSending(false);
    }
  };

  const handleInputChange = (e) => {
    setNewMessage(e.target.value);
    
    // Handle typing indicator
    if (socket && e.target.value.trim()) {
      startTyping(matchId);
      
      // Clear existing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      
      // Set new timeout to stop typing indicator
      typingTimeoutRef.current = setTimeout(() => {
        stopTyping(matchId);
      }, 2000);
    } else if (socket) {
      stopTyping(matchId);
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
      }
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
      });
    }
  };

  const groupMessagesByDate = (messages) => {
    const groups = [];
    let currentGroup = null;

    messages.forEach(message => {
      const messageDate = new Date(message.createdAt).toDateString();
      
      if (!currentGroup || currentGroup.date !== messageDate) {
        currentGroup = {
          date: messageDate,
          messages: [message]
        };
        groups.push(currentGroup);
      } else {
        currentGroup.messages.push(message);
      }
    });

    return groups;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading conversation...</p>
        </div>
      </div>
    );
  }

  if (!matchedUser) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Chat not found</p>
          <button
            onClick={() => navigate('/messages')}
            className="mt-4 text-pink-500 hover:text-pink-600"
          >
            Back to Messages
          </button>
        </div>
      </div>
    );
  }

  const messageGroups = groupMessagesByDate(messages);

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-10 flex-shrink-0">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center">
            <button
              onClick={() => navigate('/messages')}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors mr-3"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            
            <div className="flex items-center">
              <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200 mr-3">
                {matchedUser.photos && matchedUser.photos.length > 0 ? (
                  <img
                    src={matchedUser.photos[0]}
                    alt={matchedUser.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <User className="w-6 h-6 text-gray-400" />
                  </div>
                )}
              </div>
              
              <div>
                <h2 className="font-semibold text-gray-800">{matchedUser.name}</h2>
                {typing && (
                  <p className="text-xs text-gray-500">typing...</p>
                )}
              </div>
            </div>
          </div>
          
          <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <MoreVertical className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 max-w-4xl mx-auto w-full flex flex-col">
        {/* Messages Area - Takes all available space and scrolls */}
        <div className="flex-1 overflow-y-auto px-4 py-4 min-h-0">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center min-h-full text-center py-16">
              <div className="w-20 h-20 bg-gradient-to-r from-pink-500 to-red-500 rounded-full flex items-center justify-center mb-6">
                <Heart className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">You matched with {matchedUser.name}!</h3>
              <p className="text-gray-600 mb-6">Start the conversation and get to know each other.</p>
              <div className="flex space-x-2">
                <button
                  onClick={() => inputRef.current?.focus()}
                  className="bg-pink-500 text-white px-4 py-2 rounded-full text-sm hover:bg-pink-600 transition-colors"
                >
                  Say Hello! 👋
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {messageGroups.map((group, groupIndex) => (
                <div key={groupIndex}>
                  {/* Date separator */}
                  <div className="flex justify-center mb-4">
                    <span className="bg-gray-200 text-gray-600 text-xs px-3 py-1 rounded-full">
                      {formatDate(group.date)}
                    </span>
                  </div>
                  
                  {/* Messages for this date */}
                  <div className="space-y-2">
                    {group.messages.map((message, index) => {
                      // Handle different sender formats (ObjectId, populated object, or string)
                      let senderId;
                      if (typeof message.sender === 'object' && message.sender !== null) {
                        // If sender is populated object, get the _id
                        senderId = message.sender._id || message.sender.id;
                      } else {
                        // If sender is just an ID string/ObjectId
                        senderId = message.sender;
                      }
                      
                      // Ensure both IDs are strings for comparison
                      const currentUserId = user._id?.toString() || user.id?.toString();
                      const messageSenderId = senderId?.toString();
                      
                      const isOwnMessage = messageSenderId === currentUserId;
                      
                      // Handle avatar display logic with same sender comparison
                      let prevSenderId;
                      if (index > 0) {
                        const prevMessage = group.messages[index - 1];
                        if (typeof prevMessage.sender === 'object' && prevMessage.sender !== null) {
                          prevSenderId = prevMessage.sender._id || prevMessage.sender.id;
                        } else {
                          prevSenderId = prevMessage.sender;
                        }
                        prevSenderId = prevSenderId?.toString();
                      }
                      
                      const showAvatar = !isOwnMessage && 
                        (index === 0 || prevSenderId !== messageSenderId);
                      
                      return (
                        <motion.div
                          key={message._id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.2 }}
                          className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} items-end space-x-2`}
                        >
                          {!isOwnMessage && (
                            <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-200 flex-shrink-0">
                              {showAvatar ? (
                                matchedUser.photos && matchedUser.photos.length > 0 ? (
                                  <img
                                    src={matchedUser.photos[0]}
                                    alt={matchedUser.name}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center">
                                    <User className="w-4 h-4 text-gray-400" />
                                  </div>
                                )
                              ) : (
                                <div className="w-full h-full"></div>
                              )}
                            </div>
                          )}
                          
                          <div className={`max-w-xs lg:max-w-md ${isOwnMessage ? 'order-1' : ''}`}>
                            <div
                              className={`px-4 py-2 rounded-2xl ${
                                isOwnMessage
                                  ? 'bg-gradient-to-r from-pink-500 to-red-500 text-white'
                                  : 'bg-white text-gray-800 border border-gray-200'
                              } ${message.isTemp ? 'opacity-70' : ''}`}
                            >
                              <p className="text-sm">{message.content}</p>
                            </div>
                            
                            <p className={`text-xs text-gray-500 mt-1 ${isOwnMessage ? 'text-right' : 'text-left'}`}>
                              {formatTime(message.createdAt)}
                            </p>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input - Fixed at bottom */}
        <div className="flex-shrink-0 p-4 bg-white border-t">
          <form onSubmit={sendMessage} className="flex items-end space-x-3">
            <div className="flex-1 relative">
              <input
                ref={inputRef}
                type="text"
                value={newMessage}
                onChange={handleInputChange}
                placeholder={`Message ${matchedUser.name}...`}
                className="w-full px-4 py-3 pr-12 border border-gray-200 rounded-full focus:ring-2 focus:ring-pink-500 focus:border-transparent resize-none"
                disabled={sending}
              />
              
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
                <button
                  type="button"
                  className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <Smile className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="submit"
              disabled={!newMessage.trim() || sending}
              className="w-12 h-12 bg-gradient-to-r from-pink-500 to-red-500 text-white rounded-full flex items-center justify-center hover:from-pink-600 hover:to-red-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {sending ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <Send className="w-5 h-5" />
              )}
            </motion.button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
