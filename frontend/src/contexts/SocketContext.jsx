import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      // Initialize socket connection
      const newSocket = io('http://localhost:5000', {
        auth: {
          userId: user._id
        }
      });

      // Join user's personal room
      newSocket.emit('join-user', user._id);

      // Listen for user status changes
      newSocket.on('user-status-change', ({ userId, status }) => {
        setOnlineUsers(prev => {
          const newSet = new Set(prev);
          if (status === 'online') {
            newSet.add(userId);
          } else {
            newSet.delete(userId);
          }
          return newSet;
        });
      });

      // Handle connection events
      newSocket.on('connect', () => {
        console.log('🔌 Connected to socket server');
        newSocket.emit('user-online', user._id);
      });

      newSocket.on('disconnect', () => {
        console.log('🔌 Disconnected from socket server');
      });

      setSocket(newSocket);

      // Cleanup on unmount
      return () => {
        newSocket.emit('user-offline', user._id);
        newSocket.disconnect();
      };
    }
  }, [user]);

  const joinMatch = (matchId) => {
    if (socket) {
      socket.emit('join-match', matchId);
    }
  };

  const leaveMatch = (matchId) => {
    if (socket) {
      socket.emit('leave-match', matchId);
    }
  };

  const sendMessage = (matchId, message) => {
    if (socket) {
      socket.emit('send-message', { matchId, message });
    }
  };

  const startTyping = (matchId) => {
    if (socket && user) {
      socket.emit('typing-start', { matchId, userId: user._id });
    }
  };

  const stopTyping = (matchId) => {
    if (socket && user) {
      socket.emit('typing-stop', { matchId, userId: user._id });
    }
  };

  const value = {
    socket,
    onlineUsers,
    joinMatch,
    leaveMatch,
    sendMessage,
    startTyping,
    stopTyping
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};
