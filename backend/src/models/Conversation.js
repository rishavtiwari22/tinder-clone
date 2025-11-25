import mongoose from 'mongoose';

const conversationSchema = new mongoose.Schema({
  // Reference to the match that created this conversation
  match: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Match',
    required: true,
    unique: true
  },
  // Pair of users in this conversation
  participants: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    name: {
      type: String,
      required: true
    },
    joinedAt: {
      type: Date,
      default: Date.now
    }
  }],
  // Conversation metadata
  conversationName: {
    type: String, // Optional custom name for the conversation
    default: null
  },
  lastMessage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message',
    default: null
  },
  lastMessageAt: {
    type: Date,
    default: Date.now
  },
  // Conversation status
  isActive: {
    type: Boolean,
    default: true
  },
  // Message count for quick reference
  messageCount: {
    type: Number,
    default: 0
  },
  // Unread message counts per user
  unreadCounts: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    count: {
      type: Number,
      default: 0
    }
  }]
}, {
  timestamps: true
});

// Indexes for faster queries
conversationSchema.index({ match: 1 });
conversationSchema.index({ 'participants.user': 1 });
conversationSchema.index({ lastMessageAt: -1 });
conversationSchema.index({ isActive: 1 });
conversationSchema.index({ 'participants.user': 1, isActive: 1 });

// Instance methods
conversationSchema.methods.addMessage = function(messageId) {
  this.lastMessage = messageId;
  this.lastMessageAt = new Date();
  this.messageCount += 1;
  return this.save();
};

conversationSchema.methods.updateUnreadCount = function(userId, increment = true) {
  const userUnread = this.unreadCounts.find(uc => uc.user.toString() === userId.toString());
  
  if (userUnread) {
    if (increment) {
      userUnread.count += 1;
    } else {
      userUnread.count = 0;
    }
  } else if (increment) {
    this.unreadCounts.push({ user: userId, count: 1 });
  }
  
  return this.save();
};

conversationSchema.methods.getOtherParticipant = function(currentUserId) {
  return this.participants.find(p => p.user.toString() !== currentUserId.toString());
};

// Static methods
conversationSchema.statics.findByUsers = function(userId1, userId2) {
  return this.findOne({
    'participants.user': { $all: [userId1, userId2] },
    isActive: true
  });
};

conversationSchema.statics.getUserConversations = function(userId, options = {}) {
  const {
    page = 1,
    limit = 20,
    sortBy = 'lastMessageAt',
    sortOrder = -1
  } = options;

  return this.find({
    'participants.user': userId,
    isActive: true
  })
  .populate('participants.user', 'name photos dateOfBirth')
  .populate('lastMessage')
  .sort({ [sortBy]: sortOrder })
  .limit(limit * 1)
  .skip((page - 1) * limit);
};

const Conversation = mongoose.model('Conversation', conversationSchema);

export default Conversation;
