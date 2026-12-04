const mongoose = require('mongoose')

// Connects to MongoDB. The connection is cached so serverless
// functions reuse it instead of opening a new one on every request.
let isConnected = false

async function connectDB() {
  if (isConnected) {
    return
  }
  if (mongoose.connection.readyState === 1) {
    isConnected = true
    return
  }
  await mongoose.connect(process.env.MONGODB_URI)
  isConnected = true
  console.log('Connected to MongoDB')
}

module.exports = connectDB
