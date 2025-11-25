import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MessageCircle, Heart, Search, Clock, User as UserIcon } from 'lucide-react';
import { toast } from 'react-hot-toast';
import axios from '../../utils/axios';

const MessagesPage = () => {
  const [conversations, setConversations] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('conversations'); // 'conversations' or 'matches'
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      console.log('🔄 Fetching conversations and matches...');
      
      // Fetch both conversations and matches in parallel
      const [conversationsResponse, matchesResponse] = await Promise.all([
        axios.get('/messages/conversations'),
        axios.get('/messages/matches')
      ]);
      
      console.log('📨 Conversations response:', conversationsResponse.data);
      console.log('💕 Matches response:', matchesResponse.data);
      
      setConversations(conversationsResponse.data.conversations || []);
      setMatches(matchesResponse.data.matches || []);
      setLoading(false);
    } catch (error) {
      console.error('❌ Failed to load data:', error);
      console.error('Error details:', error.response?.data);
      toast.error('Failed to load conversations');
      setLoading(false);
    }
  };

  const handleConversationClick = (matchId, matchedUser) => {
    navigate(`/chat/${matchId}`, { state: { matchedUser } });
  };

  const formatLastMessageTime = (timestamp) => {
    if (!timestamp) return '';
    
    const now = new Date();
    const messageDate = new Date(timestamp);
    const diffInHours = Math.floor((now - messageDate) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 48) return 'Yesterday';
    return `${Math.floor(diffInHours / 24)}d ago`;
  };

  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return '??';
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  };

  // Combine conversations and matches for unified search
  const allMatches = [
    // Add conversations (matches with messages)
    ...conversations.map(conv => ({
      ...conv,
      hasMessages: true,
      type: 'conversation'
    })),
    // Add matches without messages
    ...matches.filter(match => !match.hasMessages).map(match => ({
      ...match,
      hasMessages: false,
      type: 'match',
      unreadCount: 0,
      messageCount: 0
    }))
  ];

  // Filter based on search term
  const filteredConversations = conversations.filter(conv =>
    conv.matchedUser?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredMatches = matches.filter(match =>
    match.matchedUser?.name?.toLowerCase().includes(searchTerm.toLowerCase()) &&
    !match.hasMessages
  );

  // For search, show all matches that match the search term
  const searchResults = searchTerm 
    ? allMatches.filter(item =>
        item.matchedUser?.name?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  const currentData = searchTerm 
    ? searchResults 
    : (activeTab === 'conversations' ? filteredConversations : filteredMatches);
  const dataType = searchTerm 
    ? 'search' 
    : (activeTab === 'conversations' ? 'conversations' : 'matches');

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center pb-20">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your conversations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-800 flex items-center">
              <MessageCircle className="w-7 h-7 text-pink-500 mr-2" />
              Messages
            </h1>
            <div className="flex items-center space-x-2">
              <div className="bg-pink-100 px-3 py-1 rounded-full">
                <span className="text-pink-600 font-medium text-sm">
                  {conversations.length} chats
                </span>
              </div>
            </div>
          </div>
          
          {/* Tabs */}
          <div className="flex bg-gray-100 rounded-xl p-1 mb-4">
            <button
              onClick={() => setActiveTab('conversations')}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'conversations'
                  ? 'bg-white text-pink-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Conversations ({conversations.length})
            </button>
            <button
              onClick={() => setActiveTab('matches')}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'matches'
                  ? 'bg-white text-pink-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              New Matches ({matches.filter(m => !m.hasMessages).length})
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search all matches and conversations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            />
            {searchTerm && (
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <button
                  onClick={() => setSearchTerm('')}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  ✕
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Results List */}
      <div className="px-4 py-2">
        {currentData.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageCircle className="w-10 h-10 text-gray-400" />
            </div>
            {searchTerm ? (
              <>
                <h3 className="text-lg font-medium text-gray-800 mb-2">No matches found</h3>
                <p className="text-gray-500">Try searching for a different name</p>
              </>
            ) : dataType === 'conversations' ? (
              <>
                <h3 className="text-lg font-medium text-gray-800 mb-2">No messages yet</h3>
                <p className="text-gray-500 mb-6">Start matching to begin conversations!</p>
                <button
                  onClick={() => navigate('/swipe')}
                  className="bg-gradient-to-r from-pink-500 to-red-500 text-white px-6 py-3 rounded-full font-medium hover:from-pink-600 hover:to-red-600 transition-all duration-200"
                >
                  Start Swiping
                </button>
              </>
            ) : (
              <>
                <h3 className="text-lg font-medium text-gray-800 mb-2">No new matches</h3>
                <p className="text-gray-500 mb-6">Keep swiping to find more matches!</p>
                <button
                  onClick={() => navigate('/swipe')}
                  className="bg-gradient-to-r from-pink-500 to-red-500 text-white px-6 py-3 rounded-full font-medium hover:from-pink-600 hover:to-red-600 transition-all duration-200"
                >
                  Continue Swiping
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {searchTerm && (
              <div className="mb-4 px-2">
                <p className="text-sm text-gray-600">
                  Found {currentData.length} match{currentData.length !== 1 ? 'es' : ''} for "{searchTerm}"
                </p>
              </div>
            )}
            {currentData.map((item, index) => (
              <motion.div
                key={item._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                onClick={() => handleConversationClick(item._id, item.matchedUser)}
                className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200 cursor-pointer"
              >
                <div className="flex items-center space-x-4">
                  {/* Profile Image */}
                  <div className="relative">
                    {item.matchedUser?.photos?.[0] ? (
                      <img
                        src={item.matchedUser.photos[0]}
                        alt={item.matchedUser.name}
                        className="w-14 h-14 rounded-full object-cover border-2 border-gray-200"
                      />
                    ) : (
                      <div className="w-14 h-14 bg-gradient-to-r from-pink-400 to-red-400 rounded-full flex items-center justify-center">
                        <UserIcon className="w-7 h-7 text-white" />
                      </div>
                    )}
                    
                    {/* Status Indicators */}
                    {item.hasMessages ? (
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                    ) : (
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-pink-500 rounded-full border-2 border-white"></div>
                    )}
                  </div>

                  {/* Match/Conversation Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center space-x-2">
                        <h3 className="font-semibold text-gray-800 truncate">
                          {item.matchedUser?.name || 'Unknown User'}
                        </h3>
                        {!item.hasMessages && (
                          <span className="bg-pink-100 text-pink-600 text-xs px-2 py-1 rounded-full">
                            New Match
                          </span>
                        )}
                      </div>
                      {item.lastMessage && (
                        <span className="text-xs text-gray-500 flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          {formatLastMessageTime(item.lastMessage?.createdAt)}
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-600 truncate max-w-[200px]">
                        {item.lastMessage?.content || item.hasMessages ? 'Say hello!' : 'Start a conversation!'}
                      </p>
                      
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-gray-400">
                          {calculateAge(item.matchedUser?.dateOfBirth)} years
                        </span>
                        {item.unreadCount > 0 && (
                          <div className="bg-pink-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                            {item.unreadCount}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      {conversations.length > 0 && (
        <div className="fixed bottom-24 right-6">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate('/matches')}
            className="bg-gradient-to-r from-pink-500 to-red-500 text-white p-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-200"
          >
            <Heart className="w-6 h-6" />
          </motion.button>
        </div>
      )}
    </div>
  );
};

export default MessagesPage;
