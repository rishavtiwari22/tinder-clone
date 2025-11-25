import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, X, RotateCcw, MessageCircle, Info, User, MapPin, Sparkles, Star } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { quickLogin, checkAuthStatus } from '../../utils/quickAuth.js';

const SwipePage = () => {
  const [profiles, setProfiles] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [swiping, setSwiping] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const constraintsRef = useRef(null);

  // Remove duplicate auth functions - using imports from quickAuth.js

  useEffect(() => {
    const initAuth = async () => {
      // Check if user is authenticated
      const isAuth = checkAuthStatus();
      
      if (!isAuth) {
        console.log('🔐 No authentication found. Attempting quick login...');
        const loginSuccess = await quickLogin();
        if (!loginSuccess) {
          toast.error('Please log in to use the app');
          return;
        }
      }
      
      fetchProfiles();
    };
    
    initAuth();
  }, []);

  const fetchProfiles = async (isRefresh = false) => {
    try {
      const endpoint = isRefresh ? '/users/discover/refresh' : '/users/discover';
      const response = await axios.get(endpoint);
      setProfiles(response.data.users || []);
      setLoading(false);
    } catch (error) {
      console.error('Failed to load profiles:', error);
      toast.error('Failed to load profiles');
      setLoading(false);
    }
  };

  const handleSwipe = async (direction) => {
    if (swiping || currentIndex >= profiles.length) return;
    
    setSwiping(true);
    const currentProfile = profiles[currentIndex];

    try {
      if (direction === 'right') {
        // Like the user
        const response = await axios.post('/users/swipe/like', {
          targetUserId: currentProfile._id
        });

        if (response.data.match) {
          toast.success("It's a match! 🎉", {
            duration: 3000,
            icon: '❤️'
          });
        } else {
          toast.success('Liked!', { icon: '👍' });
        }
      } else {
        // Pass on the user
        await axios.post('/users/swipe/pass', {
          targetUserId: currentProfile._id
        });
      }

      setTimeout(() => {
        setCurrentIndex(prev => prev + 1);
        setSwiping(false);
        setShowDetails(false);
      }, 300);

    } catch (error) {
      console.error('Swipe error:', error);
      console.error('Error details:', error.response?.data);
      console.error('Current profile:', currentProfile);
      console.error('Target user ID:', currentProfile?._id);
      
      if (error.response?.status === 401) {
        toast.error('Please log in to continue');
      } else if (error.response?.status === 400) {
        const message = error.response?.data?.message || 'Invalid request';
        toast.error(message);
      } else {
        toast.error('Something went wrong');
      }
      setSwiping(false);
    }
  };

  const handleUndo = async () => {
    if (swiping) return;
    
    setSwiping(true);
    
    try {
      const response = await axios.post('/users/swipe/undo');
      
      if (response.data.success && response.data.undoneUser) {
        // Check if the undone user is already in the profiles array
        const userExists = profiles.some(profile => profile._id === response.data.undoneUser._id);
        
        if (!userExists) {
          // Add the undone user back to the beginning of the profiles array
          setProfiles(prev => [response.data.undoneUser, ...prev]);
        }
        
        // Reset current index to show the undone user
        setCurrentIndex(0);
        setShowDetails(false);
        
        toast.success(`Undo successful! ${response.data.undoneUser.name} is back in your stack.`, {
          icon: '↩️',
          duration: 2000
        });
      } else {
        toast.error('No swipes to undo');
      }
    } catch (error) {
      console.error('Undo error:', error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error('Failed to undo last swipe');
      }
    } finally {
      setSwiping(false);
    }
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

  const handleDragEnd = (event, info) => {
    const threshold = 100;
    const velocity = info.velocity.x;
    const offset = info.offset.x;

    if (Math.abs(velocity) >= 500 || Math.abs(offset) >= threshold) {
      if (offset > 0 || velocity > 0) {
        handleSwipe('right');
      } else {
        handleSwipe('left');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Finding amazing people for you...</p>
        </div>
      </div>
    );
  }

  if (currentIndex >= profiles.length) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-red-50 flex items-center justify-center p-4 pb-20">
        <div className="text-center">
          <div className="w-24 h-24 bg-gradient-to-r from-pink-500 to-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <Heart className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">No More Profiles</h2>
          <p className="text-gray-600 mb-6">You've seen everyone in your area! Check back later for new profiles.</p>
          <button
            onClick={() => {
              setCurrentIndex(0);
              setLoading(true);
              fetchProfiles(true); // Pass true to indicate this is a refresh
              toast.success('Profiles refreshed! All users are back in your stack.', { 
                icon: '🎉',
                duration: 2000 
              });
            }}
            className="bg-gradient-to-r from-pink-500 to-red-500 text-white px-6 py-3 rounded-full font-medium hover:from-pink-600 hover:to-red-600 transition-all duration-200"
          >
            Refresh
          </button>
        </div>
      </div>
    );
  }

  const currentProfile = profiles[currentIndex];

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-red-50 pb-20">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center">
            <Sparkles className="w-6 h-6 text-pink-500 mr-2" />
            <h1 className="text-xl font-bold text-gray-800">Discover</h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setCurrentIndex(0);
                setLoading(true);
                fetchProfiles(true);
                toast.success('All profiles refreshed!', { 
                  icon: '🔄',
                  duration: 2000 
                });
              }}
              className="p-2 rounded-full bg-pink-100 hover:bg-pink-200 transition-colors"
              title="Refresh all profiles"
            >
              <RotateCcw className="w-5 h-5 text-pink-600" />
            </button>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  console.log('🔐 Current auth status:');
                  checkAuthStatus();
                  console.log('👤 Current profile:', currentProfile);
                }}
                className="px-2 py-1 text-xs bg-blue-100 text-blue-600 rounded hover:bg-blue-200"
                title="Debug Info"
              >
                Debug
              </button>
              <div className="text-sm text-gray-600">
                {currentIndex + 1} / {profiles.length}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Card Stack */}
      <div className="max-w-md mx-auto p-4 pt-8" ref={constraintsRef}>
        <div className="relative h-[600px]">
          <AnimatePresence>
            {/* Background cards for depth */}
            {profiles.slice(currentIndex + 1, currentIndex + 3).map((profile, index) => (
              <motion.div
                key={profile._id}
                className="absolute inset-0 bg-white rounded-2xl shadow-lg overflow-hidden"
                style={{
                  zIndex: -index - 1,
                  scale: 1 - (index + 1) * 0.05,
                  y: (index + 1) * 10,
                }}
                initial={{ scale: 1 - (index + 2) * 0.05, y: (index + 2) * 10 }}
                animate={{ scale: 1 - (index + 1) * 0.05, y: (index + 1) * 10 }}
                transition={{ duration: 0.3 }}
              >
                <div className="h-full bg-gray-200"></div>
              </motion.div>
            ))}

            {/* Current card */}
            {currentProfile && (
              <motion.div
                key={currentProfile._id}
                className="absolute inset-0 bg-white rounded-2xl shadow-xl overflow-hidden cursor-grab active:cursor-grabbing"
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.7}
                onDragEnd={handleDragEnd}
                whileDrag={{ scale: 1.05, rotate: 0 }}
                animate={{
                  x: 0,
                  rotate: 0,
                  scale: 1,
                }}
                exit={{
                  x: swiping ? (Math.random() > 0.5 ? 300 : -300) : 0,
                  rotate: swiping ? (Math.random() > 0.5 ? 30 : -30) : 0,
                  opacity: 0,
                  transition: { duration: 0.3 }
                }}
              >
                {/* Profile Image */}
                <div className="relative h-3/5">
                  {currentProfile.photos && currentProfile.photos.length > 0 ? (
                    <img
                      src={currentProfile.photos[0]}
                      alt={currentProfile.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                      <User className="w-24 h-24 text-gray-400" />
                    </div>
                  )}
                  
                  {/* Photo indicators */}
                  {currentProfile.photos && currentProfile.photos.length > 1 && (
                    <div className="absolute top-4 left-4 right-4 flex space-x-1">
                      {currentProfile.photos.map((_, photoIndex) => (
                        <div
                          key={photoIndex}
                          className={`flex-1 h-1 rounded-full ${
                            photoIndex === 0 ? 'bg-white' : 'bg-white/30'
                          }`}
                        />
                      ))}
                    </div>
                  )}

                  {/* Info button */}
                  <button
                    onClick={() => setShowDetails(!showDetails)}
                    className="absolute top-4 right-4 w-10 h-10 bg-black/20 rounded-full flex items-center justify-center text-white hover:bg-black/30 transition-colors"
                  >
                    <Info className="w-5 h-5" />
                  </button>

                  {/* Gradient overlay */}
                  <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-black/60 to-transparent" />
                </div>

                {/* Profile Info */}
                <div className="p-6 h-2/5 flex flex-col">
                  {/* Basic Info */}
                  <div className="mb-4">
                    <h2 className="text-2xl font-bold text-gray-800 mb-1">
                      {currentProfile.name}, {calculateAge(currentProfile.dateOfBirth)}
                    </h2>
                    {currentProfile.location && typeof currentProfile.location === 'string' && (
                      <div className="flex items-center text-gray-600 mb-2">
                        <MapPin className="w-4 h-4 mr-1" />
                        <span className="text-sm">{currentProfile.location}</span>
                      </div>
                    )}
                  </div>

                  {/* Bio or Interests Preview */}
                  <div className="flex-1 overflow-hidden">
                    {!showDetails ? (
                      <p className="text-gray-700 line-clamp-3">
                        {currentProfile.bio || "Hey there! I'm new here 👋"}
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {currentProfile.bio && (
                          <div>
                            <h4 className="font-semibold text-gray-800 mb-1">About</h4>
                            <p className="text-sm text-gray-700">{currentProfile.bio}</p>
                          </div>
                        )}
                        {currentProfile.interests && currentProfile.interests.length > 0 && (
                          <div>
                            <h4 className="font-semibold text-gray-800 mb-2">Interests</h4>
                            <div className="flex flex-wrap gap-1">
                              {currentProfile.interests.slice(0, 6).map((interest, index) => (
                                <span
                                  key={index}
                                  className="px-2 py-1 bg-pink-100 text-pink-700 rounded-full text-xs"
                                >
                                  {interest}
                                </span>
                              ))}
                              {currentProfile.interests.length > 6 && (
                                <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                                  +{currentProfile.interests.length - 6} more
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-center items-center space-x-6 mt-8">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => handleSwipe('left')}
            disabled={swiping}
            aria-label="Pass"
            className="w-14 h-14 bg-white rounded-full shadow-lg flex items-center justify-center text-gray-600 hover:text-red-500 transition-colors disabled:opacity-50"
          >
            <X className="w-6 h-6" />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleUndo}
            disabled={swiping}
            aria-label="Undo"
            className="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center text-gray-600 hover:text-blue-500 transition-colors disabled:opacity-50"
          >
            <RotateCcw className="w-5 h-5" />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => handleSwipe('right')}
            disabled={swiping}
            aria-label="Like"
            className="w-14 h-14 bg-gradient-to-r from-pink-500 to-red-500 rounded-full shadow-lg flex items-center justify-center text-white hover:from-pink-600 hover:to-red-600 transition-all disabled:opacity-50"
          >
            <Heart className="w-6 h-6" />
          </motion.button>
        </div>

        {/* Swipe hints */}
        <div className="flex justify-between items-center mt-6 px-8">
          <div className="flex items-center text-gray-400">
            <X className="w-4 h-4 mr-1" />
            <span className="text-xs">Swipe left to pass</span>
          </div>
          <div className="flex items-center text-gray-400">
            <span className="text-xs">Swipe right to like</span>
            <Heart className="w-4 h-4 ml-1" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SwipePage;
