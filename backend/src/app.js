const express = require('express')
const cors = require('cors')
require('dotenv').config()
const connectDB = require('./db')
const authRoutes = require('./routes/auth')

const app = express()

app.use(cors())
app.use(express.json())

// make sure the database is connected before handling any request
app.use(async (req, res, next) => {
  try {
    await connectDB()
    next()
  } catch (error) {
    return res.status(500).json({ message: 'Database connection failed' })
  }
})

app.get('/', (req, res) => {
  res.json({ message: 'Auth API is running' })
})

app.use('/api/auth', authRoutes)

module.exports = app
