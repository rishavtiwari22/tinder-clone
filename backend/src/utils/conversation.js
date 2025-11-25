import Conversation from '../models/Conversation.js';
import Match from '../models/Match.js';
import Message from '../models/Message.js';
import User from '../models/User.js';

/**
 * Create or get a conversation for a match
 */
export const createOrGetConversation = async (matchId) => {
  try {
    // Check if conversation already exists
    let conversation = await Conversation.findOne({ match: matchId });
    
    if (conversation) {
      return conversation;
    }

    // Get the match with populated user data
    const match = await Match.findById(matchId)
      .populate('user1', 'name photos')
      .populate('user2', 'name photos')
      .populate('lastMessage');

    if (!match) {
      throw new Error('Match not found');
    }

    // Count existing messages for this match
    const messageCount = await Message.countDocuments({ match: matchId });

    // Create new conversation
    conversation = new Conversation({
      match: matchId,
      participants: [
        {
          user: match.user1._id,
          name: match.user1.name,
          joinedAt: new Date()
        },
        {
          user: match.user2._id,
          name: match.user2.name,
          joinedAt: new Date()
        }
      ],
      lastMessage: match.lastMessage ? match.lastMessage._id : null,
      lastMessageAt: match.lastMessageAt || match.matchedAt || new Date(),
      messageCount: messageCount,
      unreadCounts: [
        { user: match.user1._id, count: 0 },
        { user: match.user2._id, count: 0 }
      ]
    });

    await conversation.save();
    return conversation;

  } catch (error) {
    console.error('Error creating/getting conversation:', error);
    throw error;
  }
};

/**
 * Update conversation when a new message is sent
 */
export const updateConversationOnMessage = async (matchId, messageId, senderId) => {
  try {
    // Ensure conversation exists
    let conversation = await createOrGetConversation(matchId);

    // Update conversation
    conversation.lastMessage = messageId;
    conversation.lastMessageAt = new Date();
    conversation.messageCount += 1;

    // Update unread count for the recipient (not the sender)
    const otherParticipant = conversation.participants.find(
      p => p.user.toString() !== senderId.toString()
    );

    if (otherParticipant) {
      const recipientUnread = conversation.unreadCounts.find(
        uc => uc.user.toString() === otherParticipant.user.toString()
      );

      if (recipientUnread) {
        recipientUnread.count += 1;
      } else {
        conversation.unreadCounts.push({
          user: otherParticipant.user,
          count: 1
        });
      }
    }

    await conversation.save();
    return conversation;

  } catch (error) {
    console.error('Error updating conversation:', error);
    throw error;
  }
};

/**
 * Mark messages as read in a conversation
 */
export const markConversationAsRead = async (matchId, userId) => {
  try {
    const conversation = await Conversation.findOne({ match: matchId });
    
    if (!conversation) {
      return null;
    }

    // Reset unread count for the user
    const userUnread = conversation.unreadCounts.find(
      uc => uc.user.toString() === userId.toString()
    );

    if (userUnread) {
      userUnread.count = 0;
      await conversation.save();
    }

    return conversation;

  } catch (error) {
    console.error('Error marking conversation as read:', error);
    throw error;
  }
};

/**
 * Get user's conversations with proper formatting
 */
export const getUserConversations = async (userId, options = {}) => {
  try {
    const {
      page = 1,
      limit = 20
    } = options;

    const conversations = await Conversation.find({
      'participants.user': userId,
      isActive: true
    })
    .populate({
      path: 'participants.user',
      select: 'name photos dateOfBirth'
    })
    .populate({
      path: 'lastMessage',
      populate: {
        path: 'sender',
        select: 'name photos'
      }
    })
    .sort({ lastMessageAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

    // Format conversations for frontend
    const formattedConversations = conversations.map(conv => {
      const otherParticipant = conv.participants.find(
        p => p.user._id.toString() !== userId.toString()
      );

      const userUnread = conv.unreadCounts.find(
        uc => uc.user.toString() === userId.toString()
      );

      return {
        _id: conv.match,
        matchId: conv.match,
        conversationId: conv._id,
        matchedUser: otherParticipant ? otherParticipant.user : null,
        lastMessage: conv.lastMessage,
        lastMessageAt: conv.lastMessageAt,
        messageCount: conv.messageCount,
        unreadCount: userUnread ? userUnread.count : 0,
        createdAt: conv.createdAt
      };
    });

    return formattedConversations;

  } catch (error) {
    console.error('Error getting user conversations:', error);
    throw error;
  }
};
