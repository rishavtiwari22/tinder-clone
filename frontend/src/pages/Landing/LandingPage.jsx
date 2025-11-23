import { motion } from 'framer-motion';
import { Heart, Users, MessageCircle, User as UserIcon, Sparkles } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const LandingPage = () => {
  const { user } = useAuth();

  const calculateAge = (dateOfBirth) => {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    return today.getFullYear() - birthDate.getFullYear();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-400 via-red-500 to-orange-400 relative overflow-hidden">
      {/* Background Animation */}
      <div className="absolute inset-0">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute bg-white/10 rounded-full"
            style={{
              width: Math.random() * 200 + 50,
              height: Math.random() * 200 + 50,
              left: Math.random() * 100 + '%',
              top: Math.random() * 100 + '%',
            }}
            animate={{
              y: [0, -30, 0],
              x: [0, 30, 0],
              scale: [1, 1.1, 1],
            }}
            transition={{
              duration: Math.random() * 3 + 4,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-4">
        {/* Welcome Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <motion.div
            animate={{ 
              rotate: [0, 10, -10, 0],
              scale: [1, 1.1, 1]
            }}
            transition={{ 
              duration: 2,
              repeat: Infinity,
              repeatDelay: 3
            }}
            className="inline-flex items-center justify-center w-24 h-24 bg-white rounded-full mb-6 shadow-2xl"
          >
            <Heart className="w-12 h-12 text-pink-500 fill-current" />
          </motion.div>
          
          <h1 className="text-5xl font-bold text-white mb-4">
            Welcome to Tinder!
          </h1>
          
          <p className="text-xl text-white/90 mb-2">
            Hey {user?.name}! 👋
          </p>
          
          <p className="text-lg text-white/80">
            You're all set to find your perfect match
          </p>
        </motion.div>

        {/* User Info Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="bg-white/95 backdrop-blur-sm rounded-3xl p-8 max-w-md w-full mb-8 shadow-2xl"
        >
          <div className="text-center">
            <div className="w-20 h-20 bg-gradient-to-r from-pink-500 to-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <UserIcon className="w-10 h-10 text-white" />
            </div>
            
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              {user?.name}
            </h2>
            
            <div className="space-y-2 text-gray-600">
              <p>📍 {user?.location ? 
                (typeof user.location === 'string' ? 
                  user.location : 
                  user.location?.coordinates ? 
                    `${user.location.coordinates[1]}, ${user.location.coordinates[0]}` : 
                    'Location not set'
                ) : 
                'Location not set'
              }</p>
              <p>🎂 {user?.dateOfBirth ? calculateAge(user.dateOfBirth) : '??'} years old</p>
              <p>💝 Interested in: {user?.interestedIn || 'Not specified'}</p>
            </div>
          </div>
        </motion.div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 max-w-4xl w-full">
          {[
            {
              icon: Users,
              title: 'Discover',
              description: 'Find amazing people near you',
              color: 'from-purple-500 to-pink-500'
            },
            {
              icon: Heart,
              title: 'Match',
              description: 'Like each other and make connections',
              color: 'from-pink-500 to-red-500'
            },
            {
              icon: MessageCircle,
              title: 'Chat',
              description: 'Start meaningful conversations',
              color: 'from-red-500 to-orange-500'
            }
          ].map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 + index * 0.1 }}
              className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 text-center shadow-xl"
            >
              <div className={`w-12 h-12 bg-gradient-to-r ${feature.color} rounded-full flex items-center justify-center mx-auto mb-4`}>
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600 text-sm">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Call to Action */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="text-center"
        >
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="inline-flex items-center px-8 py-4 bg-white text-pink-600 rounded-full font-bold text-lg shadow-2xl cursor-pointer hover:shadow-3xl transition-all duration-300"
          >
            <Sparkles className="w-6 h-6 mr-2" />
            Start Swiping!
          </motion.div>
          
          <p className="text-white/80 mt-4 text-sm">
            Tap anywhere or use the navigation below to get started
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default LandingPage;
