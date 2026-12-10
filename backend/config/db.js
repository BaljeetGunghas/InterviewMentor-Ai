const mongoose = require('mongoose');

let cached = global._mongooseConnection;

const connectDB = async () => {
  if (cached && mongoose.connection.readyState === 1) return;

  try {
    cached = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
    });
    global._mongooseConnection = cached;
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    // Do NOT call process.exit() — it kills Vercel serverless functions
    throw err;
  }
};

module.exports = connectDB;
