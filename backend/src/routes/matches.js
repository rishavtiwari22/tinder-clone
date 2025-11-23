import express from 'express';
import Match from '../models/Match.js';
import User from '../models/User.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Like a user
router.post('/like', authMiddleware, async (req, res) => {
  try {
    const { targetUserId } = req.body;
    const currentUserId = req.user.userId;

    if (targetUserId === currentUserId) {
      return res.status(400).json({
        success: false,
        message: 'Cannot like yourself'
      });
    }

    // Check if target user exists
    const targetUser = await User.findById(targetUserId);
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Add to current user's liked users
    const currentUser = await User.findById(currentUserId);
    if (currentUser.likedUsers.includes(targetUserId)) {
      return res.status(400).json({
        success: false,
        message: 'Already liked this user'
      });
    }

    currentUser.likedUsers.push(targetUserId);
    await currentUser.save();

    // Check if it's a mutual match
    let isMatch = false;
    let match = null;

    if (targetUser.likedUsers.includes(currentUserId)) {
      // It's a match!
      isMatch = true;
      
      // Create match document
      match = await Match.create({
        user1: currentUserId,
        user2: targetUserId,
        matchedAt: new Date()
      });

      // Add to both users' matches
      if (!currentUser.matches) currentUser.matches = [];
      if (!targetUser.matches) targetUser.matches = [];
      
      currentUser.matches.push(match._id);
      targetUser.matches.push(match._id);
      
      await currentUser.save();
      await targetUser.save();
    }

    res.json({
      success: true,
      message: isMatch ? 'It\'s a match!' : 'User liked successfully',
      match: isMatch,
      matchData: match
    });

  } catch (error) {
    console.error('Like user error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Pass (dislike) a user
router.post('/pass', authMiddleware, async (req, res) => {
  try {
    const { targetUserId } = req.body;
    const currentUserId = req.user.userId;

    if (targetUserId === currentUserId) {
      return res.status(400).json({
        success: false,
        message: 'Cannot pass on yourself'
      });
    }

    // Add to current user's disliked users
    const currentUser = await User.findById(currentUserId);
    if (!currentUser.dislikedUsers.includes(targetUserId)) {
      currentUser.dislikedUsers.push(targetUserId);
      await currentUser.save();
    }

    res.json({
      success: true,
      message: 'User passed successfully'
    });

  } catch (error) {
    console.error('Pass user error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get all matches for current user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const currentUserId = req.user.userId;

    const matches = await Match.find({
      $or: [
        { user1: currentUserId },
        { user2: currentUserId }
      ]
    })
    .populate('user1', '-password -email -likedUsers -dislikedUsers')
    .populate('user2', '-password -email -likedUsers -dislikedUsers')
    .sort({ matchedAt: -1 });

    // Format matches with matched user info for frontend convenience
    const formattedMatches = matches.map(match => {
      const matchedUser = match.user1._id.toString() === currentUserId ? match.user2 : match.user1;
      
      return {
        _id: match._id,
        matchedUser,
        createdAt: match.matchedAt || match.createdAt,
        currentUserId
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

// Get users who liked the current user
router.get('/likes-received', authMiddleware, async (req, res) => {
  try {
    const currentUserId = req.user.userId;
    
    // Find users who have liked the current user but haven't been liked back
    const usersWhoLikedMe = await User.find({
      likedUsers: currentUserId,
      _id: { $nin: [currentUserId] }
    })
    .select('-password -email -likedUsers -dislikedUsers')
    .sort({ updatedAt: -1 })
    .limit(50);

    // Filter out users that current user has already liked (to avoid showing matches)
    const currentUser = await User.findById(currentUserId).select('likedUsers');
    const filteredUsers = usersWhoLikedMe.filter(user => 
      !currentUser.likedUsers.includes(user._id.toString())
    );

    const likes = filteredUsers.map(user => ({
      _id: user._id,
      user: user,
      createdAt: user.updatedAt
    }));

    res.json({
      success: true,
      likes
    });

  } catch (error) {
    console.error('Get likes received error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get match by ID
router.get('/:matchId', authMiddleware, async (req, res) => {
  try {
    const { matchId } = req.params;
    const currentUserId = req.user.userId;

    const match = await Match.findById(matchId)
      .populate('user1', '-password -email -likedUsers -dislikedUsers')
      .populate('user2', '-password -email -likedUsers -dislikedUsers');

    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found'
      });
    }

    // Check if current user is part of this match
    if (match.user1._id.toString() !== currentUserId && match.user2._id.toString() !== currentUserId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this match'
      });
    }

    res.json({
      success: true,
      match: {
        ...match.toObject(),
        currentUserId
      }
    });

  } catch (error) {
    console.error('Get match error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

export default router;
