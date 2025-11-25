import connectDB from '../src/config/database.js';
import Conversation from '../src/models/Conversation.js';

const clearConversations = async () => {
  try {
    await connectDB();
    
    const result = await Conversation.deleteMany({});
    console.log(`Cleared ${result.deletedCount} conversations`);
    
    process.exit(0);
  } catch (error) {
    console.error('Error clearing conversations:', error);
    process.exit(1);
  }
};

clearConversations();
