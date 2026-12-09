const mongoose = require('mongoose');

const connectionOptions = {
  serverSelectionTimeoutMS: 5000,
  connectTimeoutMS: 5000,
};

let reconnectTimer = null;
let listenersAttached = false;

const scheduleReconnect = () => {
  if (reconnectTimer || mongoose.connection.readyState === 1) return;

  reconnectTimer = setTimeout(async () => {
    reconnectTimer = null;
    await connectDB();
  }, 5000);
};

const attachConnectionListeners = () => {
  if (listenersAttached) return;
  listenersAttached = true;

  mongoose.connection.on('disconnected', () => {
    console.error('MongoDB disconnected. Retrying connection...');
    scheduleReconnect();
  });

  mongoose.connection.on('reconnected', () => {
    console.log('MongoDB reconnected');
  });

  mongoose.connection.on('error', error => {
    console.error(`MongoDB connection error: ${error.message}`);
  });
};

const connectDB = async () => {
  try {
    mongoose.set('bufferTimeoutMS', 5000);
    attachConnectionListeners();

    if (mongoose.connection.readyState === 1) return mongoose.connection;

    const conn = await mongoose.connect(process.env.MONGO_URI, connectionOptions);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn.connection;
  } catch (error) {
    console.error(`DB Connection Error: ${error.message}`);
    scheduleReconnect();
    return null;
  }
};

module.exports = connectDB;
