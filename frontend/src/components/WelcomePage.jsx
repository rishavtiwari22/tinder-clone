import { motion } from 'framer-motion';
import { Heart, Sparkles, Users, MessageHeart } from 'lucide-react';

const WelcomePage = ({ onGetStarted }) => {
  const features = [
    {
      icon: Heart,
      title: 'Find Your Match',
      description: 'Discover people who share your interests and values'
    },
    {
      icon: Sparkles,
      title: 'Smart Matching',
      description: 'Our algorithm helps you find meaningful connections'
    },
    {
      icon: Users,
      title: 'Safe Community',
      description: 'Connect with verified profiles in a secure environment'
    },
    {
      icon: MessageHeart,
      title: 'Start Conversations',
      description: 'Break the ice with matched users and build relationships'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-400 via-red-500 to-orange-400 flex items-center justify-center p-4">
      <div className="max-w-4xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          {/* Logo */}
          <div className="mb-8">
            <motion.div
              animate={{ 
                rotate: [0, 5, -5, 0],
                scale: [1, 1.05, 1] 
              }}
              transition={{ 
                repeat: Infinity, 
                duration: 3,
                ease: "easeInOut"
              }}
              className="inline-flex items-center justify-center w-24 h-24 bg-white rounded-full shadow-2xl mb-6"
            >
              <Heart className="w-12 h-12 text-pink-500 fill-current" />
            </motion.div>
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-4">
              Tinder
            </h1>
            <p className="text-xl md:text-2xl text-white/90 mb-8">
              Where Hearts Meet ❤️
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.2 + 0.3 }}
                  className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center"
                >
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-white/80 text-sm">
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </div>

          {/* CTA Button */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onGetStarted}
            className="bg-white text-pink-600 px-12 py-4 rounded-full text-xl font-bold shadow-2xl hover:shadow-3xl transition-all duration-300 hover:bg-gray-50"
          >
            Get Started
          </motion.button>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="mt-16 grid grid-cols-3 gap-8 max-w-lg mx-auto"
          >
            <div className="text-center">
              <div className="text-3xl font-bold text-white">1M+</div>
              <div className="text-white/80">Active Users</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-white">50K+</div>
              <div className="text-white/80">Matches Daily</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-white">95%</div>
              <div className="text-white/80">Success Rate</div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default WelcomePage;
