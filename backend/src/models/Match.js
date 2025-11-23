import mongoose from 'mongoose';

const matchSchema = new mongoose.Schema({
  user1: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  user2: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  matchedAt: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastMessage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  },
  lastMessageAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Create compound index to prevent duplicate matches
matchSchema.index({ user1: 1, user2: 1 }, { unique: true });
matchSchema.index({ user2: 1, user1: 1 }, { unique: true });

// Index for faster queries
matchSchema.index({ matchedAt: -1 });
matchSchema.index({ lastMessageAt: -1 });
matchSchema.index({ isActive: 1 });

const Match = mongoose.model('Match', matchSchema);

export default Match;
