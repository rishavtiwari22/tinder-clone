export const initializeSocket = (io) => {
  io.on('connection', (socket) => {
    console.log(`🔌 User connected: ${socket.id}`);

    // Join user to their personal room
    socket.on('join-user', (userId) => {
      socket.join(userId);
      console.log(`👤 User ${userId} joined their room via ${socket.id}`);
    });

    // Join a specific match/chat room
    socket.on('join-match', (matchId) => {
      socket.join(matchId);
      console.log(`💬 Socket ${socket.id} joined match room: ${matchId}`);
    });

    // Leave a match room
    socket.on('leave-match', (matchId) => {
      socket.leave(matchId);
      console.log(`🚪 Socket ${socket.id} left match room: ${matchId}`);
    });

    // Handle new message
    socket.on('send-message', (data) => {
      const { matchId, message } = data;
      
      // Broadcast message to all users in the match room except sender
      socket.to(matchId).emit('new-message', {
        message,
        matchId
      });

      // Also send to user's personal rooms for notifications
      const otherUserId = message.sender === message.match?.user1 
        ? message.match?.user2 
        : message.match?.user1;
      
      if (otherUserId) {
        socket.to(otherUserId.toString()).emit('conversation-updated', {
          matchId,
          lastMessage: message,
          timestamp: new Date()
        });
      }
      
      console.log(`📨 Message sent to match ${matchId}`);
    });

    // Handle typing indicators
    socket.on('typing-start', (data) => {
      const { matchId, userId } = data;
      socket.to(matchId).emit('user-typing', { userId, isTyping: true });
    });

    socket.on('typing-stop', (data) => {
      const { matchId, userId } = data;
      socket.to(matchId).emit('user-typing', { userId, isTyping: false });
    });

    // Handle user status updates
    socket.on('user-online', (userId) => {
      socket.broadcast.emit('user-status-change', { userId, status: 'online' });
    });

    socket.on('user-offline', (userId) => {
      socket.broadcast.emit('user-status-change', { userId, status: 'offline' });
    });

    // Handle match notifications
    socket.on('new-match', (data) => {
      const { userId1, userId2, matchData } = data;
      
      // Send match notification to both users
      socket.to(userId1).emit('match-found', { match: matchData, matchedWith: userId2 });
      socket.to(userId2).emit('match-found', { match: matchData, matchedWith: userId1 });
      
      console.log(`💕 New match between ${userId1} and ${userId2}`);
    });

    // Handle like notifications
    socket.on('user-liked', (data) => {
      const { targetUserId, likerUserId } = data;
      socket.to(targetUserId).emit('liked-by-user', { userId: likerUserId });
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`🔌 User disconnected: ${socket.id}`);
    });

    // Handle errors
    socket.on('error', (error) => {
      console.error(`❌ Socket error for ${socket.id}:`, error);
    });
  });
};
