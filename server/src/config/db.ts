import mongoose from 'mongoose';
import { env } from './env';

export async function connectDB(): Promise<void> {
  console.log('Connecting to MongoDB Atlas...');

  try {
    await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 15000,
    });
    console.log('MongoDB Atlas connected successfully');
  } catch (error) {
    console.error('MongoDB Atlas connection error:', error);
    console.error('\nAtlas checklist:');
    console.error('  1. Set MONGODB_URI in server/.env (mongodb+srv://...)');
    console.error('  2. Replace <password> with your database user password');
    console.error('  3. Atlas → Network Access → allow your IP (or 0.0.0.0/0 for dev)');
    console.error('  4. Database user must have read/write access\n');
    process.exit(1);
  }
}
