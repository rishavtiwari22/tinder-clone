import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Heart, User, Sparkles, Clock, Star, MapPin } from 'lucide-react';
import axios from '../../utils/axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const MatchesPage = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('matches'); // 'matches' or 'likes'
  const [recentLikes, setRecentLikes] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchMatches();
    fetchRecentLikes();
  }, []);

  const fetchMatches = async () => {
    try {
      const response = await axios.get('/matches');
      setMatches(response.data.matches || []);
      setLoading(false);
    } catch (error) {
      console.error('Failed to load matches:', error);
      toast.error('Failed to load matches');
      setLoading(false);
    }
  };

  const fetchRecentLikes = async () => {
    try {
      const response = await axios.get('/matches/likes-received');
      setRecentLikes(response.data.likes || []);
    } catch (error) {
      console.error('Failed to load recent likes:', error);
    }
  };

  const handleStartChat = (matchId, matchedUser) => {
    navigate(`/chat/${matchId}`, { state: { matchedUser } });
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

  const formatTimeAgo = (date) => {
    const now = new Date();
    const matchDate = new Date(date);
    const diffInHours = Math.floor((now - matchDate) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 48) return 'Yesterday';
    return `${Math.floor(diffInHours / 24)}d ago`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your matches...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-red-50 pb-20">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <h1 className="text-xl font-bold text-gray-800 flex items-center mb-4">
            <Heart className="w-6 h-6 text-pink-500 mr-2" />
            Matches
          </h1>
          
          {/* Tab Navigation */}
          <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setActiveTab('matches')}
              className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                activeTab === 'matches'
                  ? 'bg-white text-pink-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Matches ({matches.length})
            </button>
            <button
              onClick={() => setActiveTab('likes')}
              className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                activeTab === 'likes'
                  ? 'bg-white text-pink-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Likes ({recentLikes.length})
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4">
        <AnimatePresence mode="wait">
          {activeTab === 'matches' ? (
            <motion.div
              key="matches"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              {matches.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-24 h-24 bg-gradient-to-r from-gray-200 to-gray-300 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Heart className="w-12 h-12 text-gray-400" />
                  </div>
                  <h2 className="text-xl font-semibold text-gray-800 mb-2">No matches yet</h2>
                  <p className="text-gray-600 mb-6">Start swiping to find your perfect match!</p>
                  <button
                    onClick={() => navigate('/swipe')}
                    className="bg-gradient-to-r from-pink-500 to-red-500 text-white px-6 py-3 rounded-full font-medium hover:from-pink-600 hover:to-red-600 transition-all duration-200"
                  >
                    Start Swiping
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  {matches.map((match, index) => (
                    <motion.div
                      key={match._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer"
                      onClick={() => handleStartChat(match._id, match.users.find(u => u._id !== match.currentUserId))}
                    >
                      <div className="relative">
                        {match.matchedUser?.photos && match.matchedUser.photos.length > 0 ? (
                          <img
                            src={match.matchedUser.photos[0]}
                            alt={match.matchedUser.name}
                            className="w-full h-48 object-cover"
                          />
                        ) : (
                          <div className="w-full h-48 bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                            <User className="w-16 h-16 text-gray-400" />
                          </div>
                        )}
                        
                        {/* Match badge */}
                        <div className="absolute top-3 left-3 bg-pink-500 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center">
                          <Sparkles className="w-3 h-3 mr-1" />
                          Match!
                        </div>

                        {/* Time ago */}
                        <div className="absolute top-3 right-3 bg-black/20 text-white px-2 py-1 rounded-full text-xs backdrop-blur-sm">
                          {formatTimeAgo(match.createdAt)}
                        </div>

                        {/* Gradient overlay */}
                        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/60 to-transparent" />
                      </div>

                      <div className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold text-gray-800">
                            {match.matchedUser?.name}, {calculateAge(match.matchedUser?.dateOfBirth)}
                          </h3>
                          <MessageCircle className="w-5 h-5 text-pink-500" />
                        </div>
                        
                        {match.matchedUser?.location && typeof match.matchedUser.location === 'string' && (
                          <div className="flex items-center text-gray-600 text-sm mb-2">
                            <MapPin className="w-3 h-3 mr-1" />
                            {match.matchedUser.location}
                          </div>
                        )}

                        <p className="text-gray-600 text-sm line-clamp-2">
                          {match.matchedUser?.bio || "Hey there! Let's chat 👋"}
                        </p>

                        {/* Last message preview if available */}
                        {match.lastMessage && (
                          <div className="mt-3 pt-3 border-t border-gray-100">
                            <p className="text-gray-500 text-xs line-clamp-1">
                              {match.lastMessage.content}
                            </p>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="likes"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {recentLikes.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-24 h-24 bg-gradient-to-r from-gray-200 to-gray-300 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Star className="w-12 h-12 text-gray-400" />
                  </div>
                  <h2 className="text-xl font-semibold text-gray-800 mb-2">No recent likes</h2>
                  <p className="text-gray-600">People who like you will appear here</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="text-center mb-6">
                    <p className="text-pink-600 font-medium">
                      {recentLikes.length} people liked you recently!
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    {recentLikes.map((like, index) => (
                      <motion.div
                        key={like._id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300"
                      >
                        <div className="relative">
                          {like.user?.photos && like.user.photos.length > 0 ? (
                            <img
                              src={like.user.photos[0]}
                              alt={like.user.name}
                              className="w-full h-48 object-cover"
                            />
                          ) : (
                            <div className="w-full h-48 bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                              <User className="w-16 h-16 text-gray-400" />
                            </div>
                          )}
                          
                          {/* Like badge */}
                          <div className="absolute top-3 left-3 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center">
                            <Heart className="w-3 h-3 mr-1" />
                            Liked You
                          </div>

                          {/* Time ago */}
                          <div className="absolute top-3 right-3 bg-black/20 text-white px-2 py-1 rounded-full text-xs backdrop-blur-sm">
                            {formatTimeAgo(like.createdAt)}
                          </div>
                        </div>

                        <div className="p-4">
                          <h3 className="font-semibold text-gray-800 mb-1">
                            {like.user?.name}, {calculateAge(like.user?.dateOfBirth)}
                          </h3>
                          
                          {like.user?.location && typeof like.user.location === 'string' && (
                            <div className="flex items-center text-gray-600 text-sm mb-2">
                              <MapPin className="w-3 h-3 mr-1" />
                              {like.user.location}
                            </div>
                          )}

                          <p className="text-gray-600 text-sm line-clamp-2 mb-3">
                            {like.user?.bio || "Interested in getting to know you!"}
                          </p>

                          <button
                            onClick={() => navigate('/swipe')}
                            className="w-full bg-gradient-to-r from-pink-500 to-red-500 text-white py-2 rounded-lg font-medium hover:from-pink-600 hover:to-red-600 transition-all duration-200 text-sm"
                          >
                            See in Discover
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default MatchesPage;
