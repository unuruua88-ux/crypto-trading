import Stripe from 'stripe'

let client: Stripe | null = null

// Created on first use so the app still builds before the key is configured
export function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error('STRIPE_SECRET_KEY not configured')
  client ??= new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2025-12-15.clover' })
  return client
}
