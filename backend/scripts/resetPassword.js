import mongoose from 'mongoose';
import User from '../src/models/User.js';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const resetPassword = async () => {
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
    
    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);
    
    // Update password
    emma.password = hashedPassword;
    await emma.save();
    
    console.log('✅ Password updated successfully for Emma');
    
    // Test the password
    const isMatch = await bcrypt.compare('password123', emma.password);
    console.log(`Password verification: ${isMatch ? 'PASS' : 'FAIL'}`);

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

resetPassword();
