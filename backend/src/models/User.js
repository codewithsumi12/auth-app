const mongoose = require('mongoose')

// User model - name, email and the hashed password are stored here
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    // subscription plan - "Free" by default, becomes "Pro"
    // after a successful Stripe payment
    plan: {
      type: String,
      default: 'Free',
    },
  },
  { timestamps: true }
)

module.exports = mongoose.models.User || mongoose.model('User', userSchema)
