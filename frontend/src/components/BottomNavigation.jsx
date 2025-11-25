import { Link, useLocation } from 'react-router-dom';
import { Heart, MessageCircle, User, Flame } from 'lucide-react';
import { motion } from 'framer-motion';

const BottomNavigation = () => {
  const location = useLocation();

  const navItems = [
    { path: '/swipe', icon: Flame, label: 'Discover', key: 'discover' },
    { path: '/matches', icon: Heart, label: 'Matches', key: 'matches' },
    { path: '/messages', icon: MessageCircle, label: 'Messages', key: 'messages' },
    { path: '/profile', icon: User, label: 'Profile', key: 'profile' },
  ];

  // Don't show navigation on auth page or chat pages
  if (location.pathname === '/auth' || location.pathname.startsWith('/chat/')) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
      <div className="flex items-center justify-around py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          let isActive = false;
          let linkTo = item.path;

          // Handle different navigation logic
          if (item.key === 'messages') {
            isActive = location.pathname.startsWith('/messages') || location.pathname.startsWith('/chat');
            linkTo = '/messages'; // Go to messages page
          } else {
            isActive = location.pathname === item.path;
          }

          return (
            <Link key={item.key} to={linkTo}>
              <motion.div
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className={`flex flex-col items-center py-2 px-4 rounded-lg transition-all duration-200 ${
                  isActive 
                    ? 'text-pink-500' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <Icon 
                  className={`w-6 h-6 mb-1 ${
                    isActive ? 'fill-current' : ''
                  }`} 
                />
                <span className="text-xs font-medium">{item.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-1/2 w-1 h-1 bg-pink-500 rounded-full transform -translate-x-1/2"
                  />
                )}
              </motion.div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default BottomNavigation;
