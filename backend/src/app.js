const express = require('express')
const cors = require('cors')
require('dotenv').config()
const connectDB = require('./db')
const authRoutes = require('./routes/auth')
const taskRoutes = require('./routes/tasks')
const paymentRoutes = require('./routes/payments')
const aiRoutes = require('./routes/ai')

const app = express()

// CORS is hardened for production: only the live frontend
// is allowed to call this API. Localhost is not allowed.
const FRONTEND_URL =
  process.env.FRONTEND_URL || 'https://auth-app-amber-six.vercel.app'
app.use(cors({ origin: FRONTEND_URL }))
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
app.use('/api/tasks', taskRoutes)
app.use('/api/payments', paymentRoutes)
app.use('/api/ai', aiRoutes)

// any other API path gets a structured JSON 404 response
app.use('/api', (req, res) => {
  res.status(404).json({ message: 'Route not found' })
})

// error handler - always reply with structured JSON, never an HTML error page
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON in request body' })
  }
  return res.status(500).json({ message: 'Server error' })
})

module.exports = app
