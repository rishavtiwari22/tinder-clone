import mongoose from 'mongoose';
import User from '../src/models/User.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const resetPasswordCorrectly = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Find Emma user
    const emma = await User.findOne({ email: 'emma@example.com' });
    
    if (!emma) {
      console.log('Emma user not found');
      return;
    }

    console.log(`Found Emma: ${emma.name}`);
    
    // Set the password directly (the pre-save middleware will hash it)
    emma.password = 'password123';
    await emma.save();
    
    console.log('✅ Password updated successfully for Emma');
    
    // Test the password using the model's matchPassword method
    const isMatch = await emma.matchPassword('password123');
    console.log(`Password verification: ${isMatch ? 'PASS' : 'FAIL'}`);

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

resetPasswordCorrectly();
