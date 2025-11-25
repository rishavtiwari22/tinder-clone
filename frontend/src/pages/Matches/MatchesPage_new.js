import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, MessageCircle, Clock, User as UserIcon } from 'lucide-react';
import { toast } from 'react-hot-toast';
import axios from '../../utils/axios';

const MatchesPage = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      console.log('🔄 Fetching matches...');
      // Get all matches (conversations) including those without messages
      const response = await axios.get('/messages/conversations');
      console.log('💕 Matches response:', response.data);
      setMatches(response.data.conversations || []);
      setLoading(false);
    } catch (error) {
      console.error('❌ Failed to load matches:', error);
      console.error('Error details:', error.response?.data);
      toast.error('Failed to load matches');
      setLoading(false);
    }
  };

  const handleStartChat = (match) => {
    navigate(`/chat/${match.matchId}`, { 
      state: { matchedUser: match.matchedUser } 
    });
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

  const formatMatchTime = (timestamp) => {
    if (!timestamp) return '';
    
    const now = new Date();
    const matchDate = new Date(timestamp);
    const diffInHours = Math.floor((now - matchDate) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just matched';
    if (diffInHours < 24) return `Matched ${diffInHours}h ago`;
    if (diffInHours < 48) return 'Matched yesterday';
    return `Matched ${Math.floor(diffInHours / 24)}d ago`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center pb-20">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your matches...</p>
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
              <Heart className="w-7 h-7 text-pink-500 mr-2" />
              Your Matches
            </h1>
            <div className="flex items-center space-x-2">
              <div className="bg-pink-100 px-3 py-1 rounded-full">
                <span className="text-pink-600 font-medium text-sm">
                  {matches.length} matches
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Matches Grid */}
      <div className="px-4 py-6">
        {matches.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-800 mb-2">No matches yet</h3>
            <p className="text-gray-500 mb-6">Keep swiping to find your perfect match!</p>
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
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200"
              >
                {/* Profile Image */}
                <div className="relative aspect-square">
                  {match.matchedUser?.photos?.[0] ? (
                    <img
                      src={match.matchedUser.photos[0]}
                      alt={match.matchedUser.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-pink-400 to-red-400 flex items-center justify-center">
                      <UserIcon className="w-16 h-16 text-white" />
                    </div>
                  )}
                  
                  {/* Match Badge */}
                  <div className="absolute top-2 left-2 bg-pink-500 text-white px-2 py-1 rounded-full">
                    <Heart className="w-3 h-3" />
                  </div>

                  {/* Unread Message Badge */}
                  {match.unreadCount > 0 && (
                    <div className="absolute top-2 right-2 bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-bold">
                      {match.unreadCount}
                    </div>
                  )}
                </div>

                {/* Profile Info */}
                <div className="p-4">
                  <div className="mb-3">
                    <h3 className="font-semibold text-gray-800 text-lg truncate">
                      {match.matchedUser?.name || 'Unknown User'}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {calculateAge(match.matchedUser?.dateOfBirth)} years old
                    </p>
                  </div>

                  {/* Match Info */}
                  <div className="mb-4">
                    <div className="flex items-center text-xs text-gray-400 mb-2">
                      <Clock className="w-3 h-3 mr-1" />
                      {formatMatchTime(match.matchedAt)}
                    </div>
                    
                    {match.lastMessage && (
                      <p className="text-sm text-gray-600 truncate">
                        "{match.lastMessage.content}"
                      </p>
                    )}
                  </div>

                  {/* Action Button */}
                  <button
                    onClick={() => handleStartChat(match)}
                    className="w-full bg-gradient-to-r from-pink-500 to-red-500 text-white py-2 px-4 rounded-lg font-medium hover:from-pink-600 hover:to-red-600 transition-all duration-200 flex items-center justify-center"
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    {match.lastMessage ? 'Continue Chat' : 'Start Chat'}
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Action Button */}
      {matches.length > 0 && (
        <div className="fixed bottom-24 right-6">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate('/swipe')}
            className="bg-gradient-to-r from-pink-500 to-red-500 text-white p-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-200"
          >
            <Heart className="w-6 h-6" />
          </motion.button>
        </div>
      )}
    </div>
  );
};

export default MatchesPage;
