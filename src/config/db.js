const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const connectDB = async () => {
  try {
    let mongoUri = process.env.MONGO_URI;

    if (process.env.USE_MEMORY_DB === 'true') {
        console.log('Starting MongoDB Memory Server...');
        const mongod = await MongoMemoryServer.create();
        mongoUri = mongod.getUri();
        console.log('MongoDB Memory Server started at', mongoUri);
    }

    await mongoose.connect(mongoUri);
    console.log('MongoDB Connected...');
  } catch (err) {
    console.error(err.message);
    // Exit process with failure
    process.exit(1);
  }
};

module.exports = connectDB;
