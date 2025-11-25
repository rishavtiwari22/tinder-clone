import express from 'express';
import Message from '../models/Message.js';
import Match from '../models/Match.js';
import Conversation from '../models/Conversation.js';
import { authMiddleware } from '../middleware/auth.js';
import { 
  createOrGetConversation, 
  updateConversationOnMessage,
  markConversationAsRead,
  getUserConversations
} from '../utils/conversation.js';

const router = express.Router();

// Get all conversations for the current user - Enhanced with conversation system
router.get('/conversations', authMiddleware, async (req, res) => {
  try {
    const currentUserId = req.user.userId;
    const { page = 1, limit = 20 } = req.query;

    // First, try the new conversation system
    let conversations = await getUserConversations(currentUserId, { 
      page: parseInt(page), 
      limit: parseInt(limit) 
    });

    // If no conversations found, fall back to creating them from matches
    if (conversations.length === 0) {
      console.log('No conversations found, creating from existing matches...');
      
      // Find all matches for the current user that have messages
      const matches = await Match.find({
        $or: [
          { user1: currentUserId },
          { user2: currentUserId }
        ],
        isActive: true,
        lastMessage: { $exists: true }
      })
      .populate('user1', 'name photos dateOfBirth')
      .populate('user2', 'name photos dateOfBirth')
      .populate('lastMessage')
      .sort({ lastMessageAt: -1 });

      // Create conversations for these matches
      for (const match of matches) {
        try {
          await createOrGetConversation(match._id);
        } catch (error) {
          console.error('Error creating conversation for match', match._id, error);
        }
      }

      // Retry getting conversations
      conversations = await getUserConversations(currentUserId, { 
        page: parseInt(page), 
        limit: parseInt(limit) 
      });
    }

    res.json({
      success: true,
      conversations,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        hasMore: conversations.length === parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get all matches for the current user (including those without messages)
router.get('/matches', authMiddleware, async (req, res) => {
  try {
    const currentUserId = req.user.userId;

    // Find all matches for the current user
    const matches = await Match.find({
      $or: [
        { user1: currentUserId },
        { user2: currentUserId }
      ],
      isActive: true
    })
    .populate('user1', 'name photos dateOfBirth bio')
    .populate('user2', 'name photos dateOfBirth bio')
    .populate('lastMessage')
    .sort({ matchedAt: -1 });

    // Format matches for display
    const formattedMatches = matches.map(match => {
      const matchedUser = match.user1._id.toString() === currentUserId 
        ? match.user2 
        : match.user1;

      return {
        _id: match._id,
        matchId: match._id,
        matchedUser,
        lastMessage: match.lastMessage,
        lastMessageAt: match.lastMessageAt,
        matchedAt: match.matchedAt,
        hasMessages: !!match.lastMessage
      };
    });

    res.json({
      success: true,
      matches: formattedMatches
    });

  } catch (error) {
    console.error('Get matches error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Send a message (general endpoint)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { matchId, content } = req.body;
    const senderId = req.user.userId;

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Message content is required'
      });
    }

    // Verify that the match exists and user is part of it
    const match = await Match.findById(matchId);
    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found'
      });
    }

    if (match.user1.toString() !== senderId && match.user2.toString() !== senderId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to send message to this match'
      });
    }

    // Create message
    const message = await Message.create({
      match: matchId,
      sender: senderId,
      content: content.trim()
    });

    // Update match's last message
    match.lastMessage = message._id;
    match.lastMessageAt = new Date();
    await match.save();

    // Populate sender info
    await message.populate('sender', 'name photos');

    res.status(201).json({
      success: true,
      message
    });

  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Send a message to a specific match (REST-style endpoint)
router.post('/:matchId', authMiddleware, async (req, res) => {
  try {
    const { matchId } = req.params;
    const { content } = req.body;
    const senderId = req.user.userId;

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Message content is required'
      });
    }

    // Verify that the match exists and user is part of it
    const match = await Match.findById(matchId);
    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found'
      });
    }

    if (match.user1.toString() !== senderId && match.user2.toString() !== senderId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to send message to this match'
      });
    }

    // Create message
    const message = await Message.create({
      match: matchId,
      sender: senderId,
      content: content.trim()
    });

    // Update match's last message
    match.lastMessage = message._id;
    match.lastMessageAt = new Date();
    await match.save();

    // Update conversation system
    await updateConversationOnMessage(matchId, message._id, senderId);

    // Populate sender info
    await message.populate('sender', 'name photos');

    res.status(201).json({
      success: true,
      message
    });

  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get messages for a match
router.get('/:matchId', authMiddleware, async (req, res) => {
  try {
    const { matchId } = req.params;
    const currentUserId = req.user.userId;
    const { page = 1, limit = 50 } = req.query;

    // Verify that the match exists and user is part of it
    const match = await Match.findById(matchId);
    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found'
      });
    }

    if (match.user1.toString() !== currentUserId && match.user2.toString() !== currentUserId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view messages for this match'
      });
    }

    // Get messages
    const messages = await Message.find({ match: matchId })
      .populate('sender', 'name photos')
      .sort({ createdAt: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    res.json({
      success: true,
      messages,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        hasMore: messages.length === parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Mark messages as read
router.put('/:matchId/read', authMiddleware, async (req, res) => {
  try {
    const { matchId } = req.params;
    const currentUserId = req.user.userId;

    // Verify that the match exists and user is part of it
    const match = await Match.findById(matchId);
    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found'
      });
    }

    if (match.user1.toString() !== currentUserId && match.user2.toString() !== currentUserId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to mark messages as read for this match'
      });
    }

    // Mark conversation as read using new system
    await markConversationAsRead(matchId, currentUserId);

    // Mark all messages from the other user as read
    await Message.updateMany(
      {
        match: matchId,
        sender: { $ne: currentUserId },
        readAt: null
      },
      {
        readAt: new Date()
      }
    );

    res.json({
      success: true,
      message: 'Messages marked as read'
    });

  } catch (error) {
    console.error('Mark messages as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Delete a message
router.delete('/:messageId', authMiddleware, async (req, res) => {
  try {
    const { messageId } = req.params;
    const currentUserId = req.user.userId;

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    // Only the sender can delete their message
    if (message.sender.toString() !== currentUserId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this message'
      });
    }

    await Message.findByIdAndDelete(messageId);

    res.json({
      success: true,
      message: 'Message deleted successfully'
    });

  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

export default router;