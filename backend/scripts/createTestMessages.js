import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../src/models/User.js';
import Match from '../src/models/Match.js';
import Message from '../src/models/Message.js';

dotenv.config();

const createTestMatchesAndMessages = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('🍃 Connected to MongoDB');

    // Get all users
    const users = await User.find({}).limit(5);
    console.log(`📍 Found ${users.length} users`);

    if (users.length < 2) {
      console.log('❌ Need at least 2 users to create matches');
      process.exit(1);
    }

    // Clear existing matches and messages
    await Match.deleteMany({});
    await Message.deleteMany({});
    console.log('🗑️ Cleared existing matches and messages');

    // Create test matches
    const testMatches = [
      {
        user1: users[0]._id, // Emma
        user2: users[1]._id, // Alex
        matchedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) // 2 days ago
      },
      {
        user1: users[0]._id, // Emma
        user2: users[2]._id, // Sarah
        matchedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) // 1 day ago
      },
      {
        user1: users[0]._id, // Emma
        user2: users[3]._id, // Michael
        matchedAt: new Date(Date.now() - 3 * 60 * 60 * 1000) // 3 hours ago
      }
    ];

    const createdMatches = await Match.insertMany(testMatches);
    console.log(`✅ Created ${createdMatches.length} test matches`);

    // Create test messages for each match
    const testMessages = [
      // Match 1: Emma & Alex
      {
        match: createdMatches[0]._id,
        sender: users[1]._id, // Alex
        content: "Hey Emma! Great profile, I love your hiking photos! 🏔️",
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000)
      },
      {
        match: createdMatches[0]._id,
        sender: users[0]._id, // Emma
        content: "Thanks Alex! I saw you're into cooking, any favorite recipes? 🍳",
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000)
      },
      {
        match: createdMatches[0]._id,
        sender: users[1]._id, // Alex
        content: "I make a mean pasta carbonara! Maybe I can cook for you sometime? 😊",
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
      },
      
      // Match 2: Emma & Sarah
      {
        match: createdMatches[1]._id,
        sender: users[2]._id, // Sarah
        content: "Hi Emma! Fellow adventure lover here! ✨",
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000 + 30 * 60 * 1000)
      },
      {
        match: createdMatches[1]._id,
        sender: users[0]._id, // Emma
        content: "Hey Sarah! Love your yoga posts, any good studios you'd recommend?",
        createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000)
      },
      
      // Match 3: Emma & Michael
      {
        match: createdMatches[2]._id,
        sender: users[3]._id, // Michael
        content: "Hey Emma! Just matched, excited to chat! 🎵",
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000)
      }
    ];

    const createdMessages = await Message.insertMany(testMessages);
    console.log(`✅ Created ${createdMessages.length} test messages`);

    // Update matches with last message info
    for (let i = 0; i < createdMatches.length; i++) {
      const matchMessages = createdMessages.filter(msg => 
        msg.match.toString() === createdMatches[i]._id.toString()
      );
      
      if (matchMessages.length > 0) {
        const lastMessage = matchMessages[matchMessages.length - 1];
        await Match.findByIdAndUpdate(createdMatches[i]._id, {
          lastMessage: lastMessage._id,
          lastMessageAt: lastMessage.createdAt
        });
      }
    }

    console.log('🎉 Test matches and messages created successfully!');
    console.log('💬 You can now test the messaging functionality with:');
    console.log(`   - Email: emma@example.com`);
    console.log(`   - Password: password123`);
    console.log('');
    console.log('📱 Emma should have 3 conversations with Alex, Sarah, and Michael');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating test data:', error);
    process.exit(1);
  }
};

createTestMatchesAndMessages();
