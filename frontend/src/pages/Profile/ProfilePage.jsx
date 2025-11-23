import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  Camera, User as UserIcon, Edit3, Save, MapPin, Calendar, Heart, 
  LogOut, Plus, X, Eye, ThumbsUp
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import axios from '../../utils/axios';
import toast from 'react-hot-toast';

const ProfilePage = () => {
  const { user, logout } = useAuth();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileInputRef = useRef(null);
  const [newInterest, setNewInterest] = useState('');
  const [profileData, setProfileData] = useState({
    name: '',
    bio: '',
    location: '',
    interests: [],
    photos: []
  });
  const [stats, setStats] = useState({
    matches: 0,
    likes: 0,
    views: 0
  });

  useEffect(() => {
    if (user) {
      // Handle location properly - ensure it's always a string
      let locationString = '';
      if (typeof user.location === 'string') {
        locationString = user.location;
      } else if (user.location && typeof user.location === 'object') {
        if (user.location.coordinates && Array.isArray(user.location.coordinates)) {
          locationString = `${user.location.coordinates[1]}, ${user.location.coordinates[0]}`;
        } else if (user.location.type) {
          locationString = 'Location set';
        }
      }

      setProfileData({
        name: user.name || '',
        bio: user.bio || '',
        location: locationString,
        interests: user.interests || [],
        photos: user.photos || []
      });
    }
    fetchStats();
  }, [user]);

  const fetchStats = async () => {
    try {
      const response = await axios.get('/users/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const handleInputChange = (e) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value
    });
  };

  const handleSaveProfile = async () => {
    setLoading(true);
    try {
      const response = await axios.put('/users/profile', profileData);
      toast.success('Profile updated successfully!');
      setEditing(false);
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB');
      return;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    setUploadingPhoto(true);
    const formData = new FormData();
    formData.append('photos', file);

    try {
      const response = await axios.post('/users/photos', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      setProfileData(prev => ({
        ...prev,
        photos: [...prev.photos, ...response.data.photos]
      }));
      
      toast.success('Photo uploaded successfully!');
    } catch (error) {
      toast.error('Failed to upload photo');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleDeletePhoto = async (photoIndex) => {
    try {
      await axios.delete(`/users/photos/${photoIndex}`);
      setProfileData(prev => ({
        ...prev,
        photos: prev.photos.filter((_, index) => index !== photoIndex)
      }));
      toast.success('Photo deleted successfully!');
    } catch (error) {
      toast.error('Failed to delete photo');
    }
  };

  const addInterest = () => {
    if (newInterest.trim() && !profileData.interests.includes(newInterest.trim())) {
      setProfileData(prev => ({
        ...prev,
        interests: [...prev.interests, newInterest.trim()]
      }));
      setNewInterest('');
    }
  };

  const removeInterest = (interest) => {
    setProfileData(prev => ({
      ...prev,
      interests: prev.interests.filter(i => i !== interest)
    }));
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

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully!');
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-800 flex items-center">
            <UserIcon className="w-6 h-6 text-pink-500 mr-2" />
            Profile
          </h1>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setEditing(!editing)}
              className={`p-2 rounded-full transition-colors ${
                editing ? 'bg-pink-500 text-white' : 'text-gray-600 hover:text-pink-500'
              }`}
            >
              {editing ? <Save className="w-5 h-5" /> : <Edit3 className="w-5 h-5" />}
            </button>
            <button
              onClick={handleLogout}
              className="p-2 text-gray-600 hover:text-red-500 transition-colors"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4 space-y-6">
        {/* Profile Header Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-lg overflow-hidden"
        >
          {/* Cover Photo */}
          <div className="relative h-48 bg-gradient-to-br from-pink-400 via-red-500 to-orange-400">
            <div className="absolute inset-0 bg-black/20"></div>
            
            {/* Profile Photo */}
            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2">
              <div className="relative">
                <div className="w-32 h-32 rounded-full border-4 border-white overflow-hidden bg-white shadow-lg">
                  {profileData.photos && profileData.photos.length > 0 ? (
                    <img
                      src={profileData.photos[0]}
                      alt={user?.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                      <UserIcon className="w-16 h-16 text-gray-400" />
                    </div>
                  )}
                </div>
                
                {editing && (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingPhoto}
                    className="absolute bottom-2 right-2 w-8 h-8 bg-pink-500 rounded-full flex items-center justify-center text-white hover:bg-pink-600 transition-colors disabled:opacity-50"
                  >
                    {uploadingPhoto ? (
                      <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                    ) : (
                      <Camera className="w-4 h-4" />
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Profile Content */}
          <div className="pt-20 p-8">
            <div className="text-center mb-8">
              {editing ? (
                <input
                  type="text"
                  name="name"
                  value={profileData.name}
                  onChange={handleInputChange}
                  className="text-2xl font-bold text-gray-800 text-center bg-transparent border-b-2 border-gray-300 focus:border-pink-500 outline-none"
                />
              ) : (
                <h2 className="text-2xl font-bold text-gray-800">
                  {user?.name}, {user?.dateOfBirth ? calculateAge(user.dateOfBirth) : '??'}
                </h2>
              )}
              
              <div className="flex items-center justify-center mt-2 text-gray-600">
                <MapPin className="w-4 h-4 mr-1" />
                {editing ? (
                  <input
                    type="text"
                    name="location"
                    value={profileData.location}
                    onChange={handleInputChange}
                    className="bg-transparent border-b border-gray-300 focus:border-pink-500 outline-none"
                    placeholder="Enter your location"
                  />
                ) : (
                  <span>{profileData.location || 'Location not set'}</span>
                )}
              </div>

              <div className="flex items-center justify-center mt-2 text-gray-600">
                <Calendar className="w-4 h-4 mr-1" />
                <span>Joined {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Recently'}</span>
              </div>
            </div>

            {/* Stats Section */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="text-center p-4 bg-gradient-to-br from-pink-50 to-red-50 rounded-lg border border-pink-100">
                <Heart className="w-6 h-6 text-pink-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-800">{stats.matches}</div>
                <div className="text-sm text-gray-600">Matches</div>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
                <Eye className="w-6 h-6 text-blue-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-800">{stats.views}</div>
                <div className="text-sm text-gray-600">Profile Views</div>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border border-green-100">
                <ThumbsUp className="w-6 h-6 text-green-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-800">{stats.likes}</div>
                <div className="text-sm text-gray-600">Likes Received</div>
              </div>
            </div>

            {/* Bio Section */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">About Me</h3>
              {editing ? (
                <textarea
                  name="bio"
                  value={profileData.bio}
                  onChange={handleInputChange}
                  rows={4}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent resize-none"
                  placeholder="Tell others about yourself..."
                />
              ) : (
                <p className="text-gray-700 leading-relaxed">
                  {profileData.bio || 'No bio added yet. Add one to let others know more about you!'}
                </p>
              )}
            </div>

            {/* Photos Section */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Photos</h3>
              <div className="grid grid-cols-3 gap-4">
                {[...Array(6)].map((_, index) => (
                  <div
                    key={index}
                    className="aspect-square bg-gray-200 rounded-lg overflow-hidden flex items-center justify-center hover:bg-gray-300 transition-colors cursor-pointer relative group"
                    onClick={() => editing && !profileData.photos[index] && fileInputRef.current?.click()}
                  >
                    {profileData.photos && profileData.photos[index] ? (
                      <>
                        <img
                          src={profileData.photos[index]}
                          alt={`Photo ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                        {editing && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeletePhoto(index);
                            }}
                            className="absolute top-2 right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </>
                    ) : (
                      <div className="flex flex-col items-center text-gray-400">
                        <Camera className="w-8 h-8 mb-1" />
                        {editing && <span className="text-xs">Add Photo</span>}
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </div>

            {/* Interests Section */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Interests</h3>
              <div className="flex flex-wrap gap-2 mb-4">
                {profileData.interests && profileData.interests.length > 0 ? (
                  profileData.interests.map((interest, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-gradient-to-r from-pink-100 to-red-100 text-pink-700 rounded-full text-sm flex items-center border border-pink-200"
                    >
                      {interest}
                      {editing && (
                        <button
                          onClick={() => removeInterest(interest)}
                          className="ml-2 text-pink-500 hover:text-pink-700 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </span>
                  ))
                ) : (
                  <p className="text-gray-500 italic">No interests added yet. Add some to help others find you!</p>
                )}
              </div>
              {editing && (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newInterest}
                    onChange={(e) => setNewInterest(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addInterest()}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                    placeholder="Add an interest..."
                    maxLength={20}
                  />
                  <button
                    onClick={addInterest}
                    disabled={!newInterest.trim()}
                    className="px-4 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-4">
              {editing ? (
                <>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleSaveProfile}
                    disabled={loading}
                    className="flex-1 bg-gradient-to-r from-pink-500 to-red-500 text-white py-3 rounded-lg font-medium hover:from-pink-600 hover:to-red-600 transition-all duration-200 disabled:opacity-50 flex items-center justify-center"
                  >
                    {loading ? (
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    ) : (
                      <Save className="w-5 h-5 mr-2" />
                    )}
                    Save Changes
                  </motion.button>
                  <button
                    onClick={() => {
                      setEditing(false);
                      setNewInterest('');
                    }}
                    className="px-6 py-3 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-all duration-200"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setEditing(true)}
                  className="flex-1 bg-gradient-to-r from-pink-500 to-red-500 text-white py-3 rounded-lg font-medium hover:from-pink-600 hover:to-red-600 transition-all duration-200 flex items-center justify-center"
                >
                  <Edit3 className="w-5 h-5 mr-2" />
                  Edit Profile
                </motion.button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ProfilePage;
