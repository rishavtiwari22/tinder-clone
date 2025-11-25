import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from '../src/models/User.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const seedUsers = [
  {
    name: 'Emma Johnson',
    email: 'emma@example.com',
    dateOfBirth: new Date('1998-03-15'),
    gender: 'female',
    interestedIn: 'male',
    bio: 'Love hiking and outdoor adventures! 🏔️',
    photos: [
      'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=400',
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400'
    ],
    interests: ['hiking', 'photography', 'travel'],
    location: {
      type: 'Point',
      coordinates: [-122.4194, 37.7749], // San Francisco
      city: 'San Francisco',
      state: 'CA'
    }
  },
  {
    name: 'Alex Chen',
    email: 'alex@example.com',
    dateOfBirth: new Date('1995-07-22'),
    gender: 'male',
    interestedIn: 'female',
    bio: 'Software engineer who loves cooking and gaming 🎮',
    photos: [
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400'
    ],
    interests: ['coding', 'gaming', 'cooking'],
    location: {
      type: 'Point',
      coordinates: [-122.4194, 37.7749],
      city: 'San Francisco',
      state: 'CA'
    }
  },
  {
    name: 'Sarah Williams',
    email: 'sarah@example.com',
    dateOfBirth: new Date('1997-11-08'),
    gender: 'female',
    interestedIn: 'everyone',
    bio: 'Artist and yoga instructor. Seeking mindful connections ✨',
    photos: [
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400',
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400'
    ],
    interests: ['yoga', 'art', 'meditation'],
    location: {
      type: 'Point',
      coordinates: [-122.4194, 37.7749],
      city: 'San Francisco',
      state: 'CA'
    }
  },
  {
    name: 'Michael Davis',
    email: 'michael@example.com',
    dateOfBirth: new Date('1993-05-12'),
    gender: 'male',
    interestedIn: 'female',
    bio: 'Marketing professional with a passion for music and concerts 🎵',
    photos: [
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400',
      'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=400'
    ],
    interests: ['music', 'concerts', 'marketing'],
    location: {
      type: 'Point',
      coordinates: [-122.4194, 37.7749],
      city: 'San Francisco',
      state: 'CA'
    }
  },
  {
    name: 'Jessica Liu',
    email: 'jessica@example.com',
    dateOfBirth: new Date('1999-12-03'),
    gender: 'female',
    interestedIn: 'male',
    bio: 'Medical student who loves reading and coffee ☕',
    photos: [
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400',
      'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=400'
    ],
    interests: ['medicine', 'reading', 'coffee'],
    location: {
      type: 'Point',
      coordinates: [-122.4194, 37.7749],
      city: 'San Francisco',
      state: 'CA'
    }
  }
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('🍃 Connected to MongoDB');

    // Clear existing users
    await User.deleteMany({});
    console.log('🗑️ Cleared existing users');

    // Create users with hashed passwords
    for (const userData of seedUsers) {
      const hashedPassword = await bcrypt.hash('password123', 12);
      const user = new User({
        ...userData,
        password: hashedPassword
      });
      await user.save();
      console.log(`✅ Created user: ${userData.name}`);
    }

    console.log('🌱 Database seeded successfully!');
    console.log('📝 Test credentials: Use any email above with password "password123"');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
