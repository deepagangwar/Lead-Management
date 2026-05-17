import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

function requireEnv(key: string): string {
  const value = process.env[key]?.trim();
  if (!value) {
    throw new Error(
      `Missing ${key} in server/.env — copy server/.env.example and add your MongoDB Atlas connection string.`
    );
  }
  return value;
}

const mongoUri = requireEnv('MONGODB_URI');

if (!mongoUri.startsWith('mongodb+srv://')) {
  throw new Error(
    'MONGODB_URI must be a MongoDB Atlas connection string (mongodb+srv://...). Local MongoDB is not supported.'
  );
}

if (mongoUri.includes('localhost') || mongoUri.includes('127.0.0.1')) {
  throw new Error('Local MongoDB is not supported. Use your MongoDB Atlas connection string in server/.env');
}

export const env = {
  port: parseInt(process.env.PORT || '5001', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri,
  jwtSecret: requireEnv('JWT_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
};
