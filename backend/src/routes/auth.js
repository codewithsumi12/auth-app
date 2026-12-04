const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const User = require('../models/User')
const auth = require('../middleware/auth')

const router = express.Router()

// POST /api/auth/register - create a new account
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please fill in all fields' })
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() })
    if (existingUser) {
      return res
        .status(400)
        .json({ message: 'An account with this email already exists' })
    }

    // hash the password before saving it
    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)

    const user = new User({ name, email, password: hashedPassword })
    await user.save()

    return res.status(201).json({
      message: 'User registered successfully',
      user: { id: user._id, name: user.name, email: user.email },
    })
  } catch (error) {
    return res.status(500).json({ message: 'Server error' })
  }
})

// POST /api/auth/login - verify the password and return a JWT token
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    const user = await User.findOne({ email: (email || '').toLowerCase() })
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password' })
    }

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' })
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: '7d',
    })

    return res.status(200).json({
      message: 'Login successful',
      token,
      user: { id: user._id, name: user.name, email: user.email },
    })
  } catch (error) {
    return res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/auth/me - return the logged-in user's details (protected)
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }
    return res.status(200).json({
      id: user._id,
      name: user.name,
      email: user.email,
      plan: user.plan || 'Free',
      createdAt: user.createdAt,
    })
  } catch (error) {
    return res.status(500).json({ message: 'Server error' })
  }
})

// PUT /api/auth/profile - update the logged-in user's name (protected)
router.put('/profile', auth, async (req, res) => {
  try {
    const { name } = req.body
    if (!name || name.trim() === '') {
      return res.status(400).json({ message: 'Name cannot be empty' })
    }

    const user = await User.findById(req.userId)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    user.name = name
    await user.save()

    return res.status(200).json({
      message: 'Profile updated successfully',
      user: { id: user._id, name: user.name, email: user.email },
    })
  } catch (error) {
    return res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
