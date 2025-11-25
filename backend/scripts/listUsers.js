import mongoose from 'mongoose';
import User from '../src/models/User.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const listUsers = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Find all users
    const users = await User.find({}).select('name email gender interestedIn createdAt');
    
    console.log(`\nFound ${users.length} users:`);
    console.log('=====================================');
    
    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.name}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Gender: ${user.gender}`);
      console.log(`   Interested in: ${user.interestedIn}`);
      console.log(`   Created: ${user.createdAt.toDateString()}`);
      console.log('   ---');
    });

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

listUsers();
