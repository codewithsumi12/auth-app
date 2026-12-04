const express = require('express')
const User = require('../models/User')
const auth = require('../middleware/auth')

const router = express.Router()

// Stripe is loaded with the SECRET key, which only exists on the
// server. The secret key must never be sent to the frontend.
function getStripe() {
  return require('stripe')(process.env.STRIPE_SECRET_KEY)
}

const FRONTEND_URL =
  process.env.FRONTEND_URL || 'https://auth-app-amber-six.vercel.app'

// POST /api/payments/create-checkout-session
// Creates a Stripe Checkout Session (test mode) for the Pro plan
// and returns the hosted payment page URL.
router.post('/create-checkout-session', auth, async (req, res) => {
  try {
    const stripe = getStripe()

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: { name: 'Pro Plan' },
            unit_amount: 900, // $9.00
          },
          quantity: 1,
        },
      ],
      success_url:
        FRONTEND_URL + '/payment-success?session_id={CHECKOUT_SESSION_ID}',
      cancel_url: FRONTEND_URL + '/dashboard',
      metadata: { userId: req.userId },
    })

    return res.status(200).json({ url: session.url })
  } catch (error) {
    return res
      .status(500)
      .json({ message: 'Could not start checkout', error: error.message })
  }
})

// POST /api/payments/confirm
// After Stripe redirects back, the frontend sends the session id.
// If the payment is paid, the user's plan is upgraded to Pro.
router.post('/confirm', auth, async (req, res) => {
  try {
    const { sessionId } = req.body
    if (!sessionId) {
      return res.status(400).json({ message: 'Session id is required' })
    }

    const stripe = getStripe()
    const session = await stripe.checkout.sessions.retrieve(sessionId)

    if (session.payment_status !== 'paid') {
      return res.status(400).json({ message: 'Payment is not completed' })
    }

    if (session.metadata.userId !== req.userId) {
      return res
        .status(403)
        .json({ message: 'Forbidden: this payment belongs to another user' })
    }

    const user = await User.findById(req.userId)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    user.plan = 'Pro'
    await user.save()

    return res
      .status(200)
      .json({ message: 'Subscription upgraded to Pro', plan: user.plan })
  } catch (error) {
    return res.status(500).json({ message: 'Could not confirm payment' })
  }
})

module.exports = router
