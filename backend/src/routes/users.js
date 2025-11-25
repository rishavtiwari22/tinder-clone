import express from 'express';
import User from '../models/User.js';
import { authMiddleware } from '../middleware/auth.js';
import { uploadMiddleware } from '../middleware/upload.js';
import Match from '../models/Match.js';

const router = express.Router();

// Get user profile
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Update user profile
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { name, bio, location, interests } = req.body;
    
    const updateData = {};
    if (name) updateData.name = name.trim();
    if (bio) updateData.bio = bio.trim();
    if (location) updateData.location = location.trim();
    if (interests && Array.isArray(interests)) updateData.interests = interests;

    const user = await User.findByIdAndUpdate(
      req.user.userId,
      updateData,
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Upload profile photos
router.post('/photos', authMiddleware, uploadMiddleware.array('photos', 6), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No photos uploaded'
      });
    }

    const photoUrls = req.files.map(file => file.path);
    
    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { $push: { photos: { $each: photoUrls } } },
      { new: true }
    );

    res.json({
      success: true,
      message: 'Photos uploaded successfully',
      photos: photoUrls,
      user
    });
  } catch (error) {
    console.error('Upload photos error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Delete profile photo
router.delete('/photos/:photoIndex', authMiddleware, async (req, res) => {
  try {
    const { photoIndex } = req.params;
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!user.photos || user.photos.length <= photoIndex) {
      return res.status(400).json({
        success: false,
        message: 'Photo not found'
      });
    }

    user.photos.splice(photoIndex, 1);
    await user.save();

    res.json({
      success: true,
      message: 'Photo deleted successfully',
      user
    });
  } catch (error) {
    console.error('Delete photo error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get discover profiles (for swiping)
router.get('/discover', authMiddleware, async (req, res) => {
  try {
    const currentUser = await User.findById(req.user.userId);
    if (!currentUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const { page = 1, limit = 10 } = req.query;
    
    // Get users that haven't been liked or disliked by current user
    const excludedUserIds = [
      ...currentUser.likedUsers,
      ...currentUser.dislikedUsers,
      currentUser._id
    ];

    // Build filter for potential matches
    const filter = {
      _id: { $nin: excludedUserIds },
      // Add age and location filters if needed
    };

    // Filter by interested gender if specified
    if (currentUser.interestedIn && currentUser.interestedIn !== 'everyone') {
      filter.gender = currentUser.interestedIn;
    }

    const users = await User.find(filter)
      .select('-password -email -likedUsers -dislikedUsers -matches')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ lastActive: -1 });

    res.json({
      success: true,
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        hasMore: users.length === parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Discover users error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get all profiles for refresh (including previously swiped users)
router.get('/discover/refresh', authMiddleware, async (req, res) => {
  try {
    const currentUser = await User.findById(req.user.userId);
    if (!currentUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const { page = 1, limit = 10 } = req.query;
    
    // Only exclude the current user from results
    const filter = {
      _id: { $ne: currentUser._id }
    };

    // Filter by interested gender if specified
    if (currentUser.interestedIn && currentUser.interestedIn !== 'everyone') {
      filter.gender = currentUser.interestedIn;
    }

    const users = await User.find(filter)
      .select('-password -email -likedUsers -dislikedUsers -matches')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ lastActive: -1 });

    res.json({
      success: true,
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        hasMore: users.length === parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Refresh discover users error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get user stats
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;
    
    // For now, return mock stats since we don't have match tracking yet
    // In a real app, you'd query the matches and interactions collections
    const stats = {
      matches: 0,
      likes: 0,
      views: 0
    };

    res.json({
      success: true,
      ...stats
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Swipe right (like) a user
router.post('/swipe/like', authMiddleware, async (req, res) => {
  try {
    const { targetUserId } = req.body;
    const currentUserId = req.user.userId;

    if (!targetUserId) {
      return res.status(400).json({
        success: false,
        message: 'Target user ID is required'
      });
    }

    if (targetUserId === currentUserId) {
      return res.status(400).json({
        success: false,
        message: 'Cannot swipe on yourself'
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

    const currentUser = await User.findById(currentUserId);
    if (!currentUser) {
      return res.status(404).json({
        success: false,
        message: 'Current user not found'
      });
    }

    // Check if already swiped on this user
    if (currentUser.likedUsers.includes(targetUserId) || currentUser.dislikedUsers.includes(targetUserId)) {
      return res.status(400).json({
        success: false,
        message: 'Already swiped on this user'
      });
    }

    // Add to liked users
    currentUser.likedUsers.push(targetUserId);
    currentUser.swipedUsers.push({
      user: targetUserId,
      action: 'like',
      swipedAt: new Date()
    });

    await currentUser.save();

    // Check if it's a match (if the target user has also liked the current user)
    const isMatch = targetUser.likedUsers.includes(currentUserId);
    let matchData = null;

    if (isMatch) {
      // Create a match
      const match = new Match({
        user1: currentUserId,
        user2: targetUserId,
        matchedAt: new Date()
      });

      await match.save();

      // Add match to both users
      currentUser.matches.push(match._id);
      targetUser.matches.push(match._id);

      await Promise.all([
        currentUser.save(),
        targetUser.save()
      ]);

      matchData = {
        id: match._id,
        user: {
          id: targetUser._id,
          name: targetUser.name,
          photos: targetUser.photos
        },
        matchedAt: match.matchedAt
      };
    }

    res.json({
      success: true,
      message: isMatch ? 'It\'s a match!' : 'User liked successfully',
      match: isMatch,
      matchData
    });

  } catch (error) {
    console.error('Like user error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Swipe left (pass) on a user
router.post('/swipe/pass', authMiddleware, async (req, res) => {
  try {
    const { targetUserId } = req.body;
    const currentUserId = req.user.userId;

    if (!targetUserId) {
      return res.status(400).json({
        success: false,
        message: 'Target user ID is required'
      });
    }

    if (targetUserId === currentUserId) {
      return res.status(400).json({
        success: false,
        message: 'Cannot swipe on yourself'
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

    const currentUser = await User.findById(currentUserId);
    if (!currentUser) {
      return res.status(404).json({
        success: false,
        message: 'Current user not found'
      });
    }

    // Check if already swiped on this user
    if (currentUser.likedUsers.includes(targetUserId) || currentUser.dislikedUsers.includes(targetUserId)) {
      return res.status(400).json({
        success: false,
        message: 'Already swiped on this user'
      });
    }

    // Add to disliked users
    currentUser.dislikedUsers.push(targetUserId);
    currentUser.swipedUsers.push({
      user: targetUserId,
      action: 'pass',
      swipedAt: new Date()
    });

    await currentUser.save();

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

// Undo last swipe
router.post('/swipe/undo', authMiddleware, async (req, res) => {
  try {
    const currentUserId = req.user.userId;
    const currentUser = await User.findById(currentUserId);

    if (!currentUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get the last swipe
    if (currentUser.swipedUsers.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No swipes to undo'
      });
    }

    const lastSwipe = currentUser.swipedUsers[currentUser.swipedUsers.length - 1];
    const targetUserId = lastSwipe.user;

    // Remove the last swipe from swipedUsers array
    currentUser.swipedUsers.pop();

    // Remove from liked or disliked arrays
    if (lastSwipe.action === 'like') {
      currentUser.likedUsers = currentUser.likedUsers.filter(id => !id.equals(targetUserId));
      
      // Check if there was a match and remove it
      const match = await Match.findOne({
        $or: [
          { user1: currentUserId, user2: targetUserId },
          { user1: targetUserId, user2: currentUserId }
        ]
      });

      if (match) {
        // Remove match from both users
        const targetUser = await User.findById(targetUserId);
        if (targetUser) {
          currentUser.matches = currentUser.matches.filter(id => !id.equals(match._id));
          targetUser.matches = targetUser.matches.filter(id => !id.equals(match._id));
          await targetUser.save();
        }
        
        // Delete the match
        await Match.findByIdAndDelete(match._id);
      }
    } else {
      currentUser.dislikedUsers = currentUser.dislikedUsers.filter(id => !id.equals(targetUserId));
    }

    await currentUser.save();

    // Get the target user info to return
    const targetUser = await User.findById(targetUserId)
      .select('-password -email -likedUsers -dislikedUsers -matches');

    res.json({
      success: true,
      message: 'Last swipe undone successfully',
      undoneUser: targetUser,
      undoneAction: lastSwipe.action
    });

  } catch (error) {
    console.error('Undo swipe error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get user by ID (public profile) - MOVED TO END
router.get('/:userId', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.params.userId)
      .select('-password -email -likedUsers -dislikedUsers -matches');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

export default router;
