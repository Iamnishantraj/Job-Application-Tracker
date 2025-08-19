import mongoose from 'mongoose';

export async function connectToDatabase() {
  // Fallback to local MongoDB if MONGODB_URI is not provided
  const defaultLocalUri = 'mongodb://127.0.0.1:27017';
  const mongoUri = process.env.MONGODB_URI || defaultLocalUri;
  const dbName = process.env.MONGODB_DB || 'job-tracker';

  mongoose.set('strictQuery', true);
  await mongoose.connect(mongoUri, { dbName });
  console.log(`Connected to MongoDB (${mongoUri.includes('127.0.0.1') ? 'local' : 'remote'}) db="${dbName}"`);
}


