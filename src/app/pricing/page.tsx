'use client'

import { useState, useEffect, Suspense } from 'react'
import { useAuth } from '@/components/providers/AuthProvider'
import { useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { loadStripe } from '@stripe/stripe-js'
import { Check, X, Zap, Crown, Loader2, CheckCircle, XCircle } from 'lucide-react'

// Only load Stripe if key is configured
const stripePromise = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
  ? loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)
  : null

interface PlanFeature {
  name: string
  free: boolean | string
  pro: boolean | string
}

const features: PlanFeature[] = [
  { name: 'Real-time price data', free: true, pro: true },
  { name: 'TradingView charts', free: true, pro: true },
  { name: 'Market overview', free: true, pro: true },
  { name: 'MetaMask integration', free: true, pro: true },
  { name: 'AI chart analysis', free: '3/day', pro: 'Unlimited' },
  { name: 'Trading alerts (Email)', free: false, pro: true },
  { name: 'Advanced indicators', free: false, pro: true },
  { name: 'Portfolio tracking', free: false, pro: true },
  { name: 'Export reports', free: false, pro: true },
  { name: 'Priority support', free: false, pro: true },
  { name: 'API access', free: false, pro: true },
]

// Wrap the main content in a separate component for Suspense
export default function PricingPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-accent-blue" /></div>}>
      <PricingContent />
    </Suspense>
  )
}

function PricingContent() {
  const { user } = useAuth()
  const searchParams = useSearchParams()
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly')
  const [loading, setLoading] = useState<string | null>(null)
  const [showSuccess, setShowSuccess] = useState(false)
  const [showCanceled, setShowCanceled] = useState(false)
  const [isPro, setIsPro] = useState(false)
  const userId = user?.id
  const justPaid = searchParams.get('success') === 'true'

  useEffect(() => {
    setIsPro(false)
    if (!userId) return

    let stopped = false
    const checkPlan = async (triesLeft: number) => {
      const { data } = await createClient()
        .from('subscriptions').select('plan, status').eq('user_id', userId).maybeSingle()
      if (stopped) return
      if (data?.plan === 'pro' && data.status === 'active') {
        setIsPro(true)
      } else if (triesLeft > 0) {
        // Stripe's confirmation can arrive a few seconds after the redirect
        setTimeout(() => { if (!stopped) checkPlan(triesLeft - 1) }, 2000)
      }
    }
    checkPlan(justPaid ? 5 : 0)

    return () => { stopped = true }
  }, [userId, justPaid])

  useEffect(() => {
    if (searchParams.get('success') === 'true') {
      setShowSuccess(true)
      setTimeout(() => setShowSuccess(false), 5000)
    }
    if (searchParams.get('canceled') === 'true') {
      setShowCanceled(true)
      setTimeout(() => setShowCanceled(false), 5000)
    }
  }, [searchParams])

  const handleSubscribe = async (plan: 'pro') => {
    // Check if Stripe is configured
    if (!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) {
      alert('Stripe is not configured. Please set up Stripe API keys.')
      return
    }

    if (!user) {
      alert('Please sign in with Google first.')
      return
    }

    setLoading(plan)

    try {
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: billingPeriod }),
      })

      const data = await response.json()

      if (data.url) {
        window.location.href = data.url
      } else if (data.error) {
        throw new Error(data.error)
      }
    } catch (error) {
      console.error('Subscription error:', error)
      alert(error instanceof Error ? error.message : 'Failed to start checkout. Please try again.')
    } finally {
      setLoading(null)
    }
  }

  const monthlyPrice = 29
  const yearlyPrice = 290
  const yearlyDiscount = Math.round((1 - yearlyPrice / (monthlyPrice * 12)) * 100)

  return (
    <div className="space-y-8 animate-slide-up max-w-6xl mx-auto">
      {/* Success/Cancel Messages */}
      {showSuccess && (
        <div className="fixed top-20 right-6 bg-accent-green/20 border border-accent-green text-accent-green px-6 py-4 rounded-xl flex items-center gap-3 animate-slide-up z-50">
          <CheckCircle className="w-6 h-6" />
          <div>
            <p className="font-semibold">Payment successful!</p>
            <p className="text-sm opacity-80">Welcome to Pro membership</p>
          </div>
        </div>
      )}

      {showCanceled && (
        <div className="fixed top-20 right-6 bg-accent-red/20 border border-accent-red text-accent-red px-6 py-4 rounded-xl flex items-center gap-3 animate-slide-up z-50">
          <XCircle className="w-6 h-6" />
          <div>
            <p className="font-semibold">Payment canceled</p>
            <p className="text-sm opacity-80">No charges were made</p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold gradient-text mb-4">Choose Your Plan</h1>
        <p className="text-dark-400 text-lg">Unlock the full potential of AI-powered trading</p>
      </div>

      {/* Billing Toggle */}
      <div className="flex items-center justify-center gap-4">
        <span className={`text-sm font-medium ${billingPeriod === 'monthly' ? 'text-white' : 'text-dark-400'}`}>
          Monthly
        </span>
        <button
          onClick={() => setBillingPeriod(billingPeriod === 'monthly' ? 'yearly' : 'monthly')}
          className="relative w-14 h-7 bg-dark-700 rounded-full transition-colors"
        >
          <div
            className={`absolute top-1 w-5 h-5 bg-accent-blue rounded-full transition-all ${
              billingPeriod === 'yearly' ? 'left-8' : 'left-1'
            }`}
          />
        </button>
        <span className={`text-sm font-medium ${billingPeriod === 'yearly' ? 'text-white' : 'text-dark-400'}`}>
          Yearly
        </span>
        {billingPeriod === 'yearly' && (
          <span className="bg-accent-green/20 text-accent-green text-xs font-semibold px-2 py-1 rounded-full">
            Save {yearlyDiscount}%
          </span>
        )}
      </div>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {/* Free Plan */}
        <div className="card border border-dark-600 relative">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-dark-700 rounded-lg">
              <Zap className="w-6 h-6 text-dark-400" />
            </div>
            <div>
              <h3 className="text-xl font-bold">Free</h3>
              <p className="text-dark-400 text-sm">For getting started</p>
            </div>
          </div>

          <div className="mb-6">
            <span className="text-4xl font-bold">$0</span>
            <span className="text-dark-400">/month</span>
          </div>

          <button
            disabled
            className="w-full py-3 px-4 bg-dark-700 text-dark-400 rounded-xl font-semibold mb-6 cursor-not-allowed"
          >
            {isPro ? 'Included in Pro' : 'Current Plan'}
          </button>

          <div className="space-y-3">
            {features.map((feature) => (
              <div key={feature.name} className="flex items-center gap-3">
                {feature.free ? (
                  <Check className="w-5 h-5 text-accent-green flex-shrink-0" />
                ) : (
                  <X className="w-5 h-5 text-dark-500 flex-shrink-0" />
                )}
                <span className={feature.free ? 'text-dark-200' : 'text-dark-500'}>
                  {feature.name}
                  {typeof feature.free === 'string' && (
                    <span className="text-dark-400 text-sm ml-1">({feature.free})</span>
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Pro Plan */}
        <div className="card border-2 border-accent-blue relative overflow-hidden">
          {/* Popular Badge */}
          <div className="absolute top-0 right-0 bg-accent-blue text-white text-xs font-bold px-4 py-1 rounded-bl-xl">
            POPULAR
          </div>

          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-accent-blue/20 rounded-lg">
              <Crown className="w-6 h-6 text-accent-blue" />
            </div>
            <div>
              <h3 className="text-xl font-bold">Pro</h3>
              <p className="text-dark-400 text-sm">For serious traders</p>
            </div>
          </div>

          <div className="mb-6">
            <span className="text-4xl font-bold">
              ${billingPeriod === 'monthly' ? monthlyPrice : Math.round(yearlyPrice / 12)}
            </span>
            <span className="text-dark-400">/month</span>
            {billingPeriod === 'yearly' && (
              <p className="text-dark-400 text-sm mt-1">
                Billed ${yearlyPrice}/year
              </p>
            )}
          </div>

          <button
            onClick={() => handleSubscribe('pro')}
            disabled={isPro || loading === 'pro'}
            className={`w-full py-3 px-4 rounded-xl font-semibold mb-6 flex items-center justify-center gap-2 ${
              isPro
                ? 'bg-accent-green/20 text-accent-green cursor-default'
                : 'bg-gradient-to-r from-accent-blue to-accent-purple text-white hover:opacity-90 transition-opacity'
            }`}
          >
            {isPro ? (
              <>
                <CheckCircle className="w-5 h-5" />
                Current Plan
              </>
            ) : loading === 'pro' ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Crown className="w-5 h-5" />
                Upgrade to Pro
              </>
            )}
          </button>

          <div className="space-y-3">
            {features.map((feature) => (
              <div key={feature.name} className="flex items-center gap-3">
                <Check className="w-5 h-5 text-accent-green flex-shrink-0" />
                <span className="text-dark-200">
                  {feature.name}
                  {typeof feature.pro === 'string' && (
                    <span className="text-accent-blue text-sm ml-1">({feature.pro})</span>
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="card max-w-3xl mx-auto">
        <h2 className="text-2xl font-bold mb-6 text-center">Frequently Asked Questions</h2>
        <div className="space-y-4">
          <div className="p-4 bg-dark-700 rounded-xl">
            <h3 className="font-semibold mb-2">Can I cancel anytime?</h3>
            <p className="text-dark-400 text-sm">
              Yes, you can cancel your subscription at any time. You'll continue to have access until the end of your billing period.
            </p>
          </div>
          <div className="p-4 bg-dark-700 rounded-xl">
            <h3 className="font-semibold mb-2">What payment methods do you accept?</h3>
            <p className="text-dark-400 text-sm">
              We accept all major credit cards (Visa, Mastercard, American Express) through Stripe secure payment.
            </p>
          </div>
          <div className="p-4 bg-dark-700 rounded-xl">
            <h3 className="font-semibold mb-2">Is there a free trial?</h3>
            <p className="text-dark-400 text-sm">
              The free plan gives you access to basic features. Upgrade to Pro to unlock all features with unlimited AI analysis.
            </p>
          </div>
        </div>
      </div>

      {/* Trust Badges */}
      <div className="flex items-center justify-center gap-8 text-dark-400 text-sm">
        <div className="flex items-center gap-2">
          <Check className="w-4 h-4 text-accent-green" />
          <span>Secure Payment</span>
        </div>
        <div className="flex items-center gap-2">
          <Check className="w-4 h-4 text-accent-green" />
          <span>Cancel Anytime</span>
        </div>
        <div className="flex items-center gap-2">
          <Check className="w-4 h-4 text-accent-green" />
          <span>24/7 Support</span>
        </div>
      </div>
    </div>
  )
}
