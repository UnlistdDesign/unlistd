import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? 'sk_test_placeholder', {
  apiVersion: '2025-02-24.acacia',
})

export const EARNEST_DEPOSIT_AMOUNT = 5000 // $5,000 in dollars
export const EARNEST_DEPOSIT_CENTS = EARNEST_DEPOSIT_AMOUNT * 100
