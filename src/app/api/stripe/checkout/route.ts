import { NextRequest, NextResponse } from 'next/server'
import { getStripe } from '@/lib/stripe'
import { createClient } from '@/lib/supabase/server'

// The browser only names a plan; the price is chosen here
const PRICES: Record<string, string | undefined> = {
  monthly: process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO_MONTHLY,
  yearly: process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO_YEARLY,
}

export async function POST(request: NextRequest) {
  try {
    const { plan } = await request.json()
    const price = plan === 'monthly' || plan === 'yearly' ? PRICES[plan] : undefined
    if (!price) {
      return NextResponse.json({ error: 'Unknown or unconfigured plan' }, { status: 400 })
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Please sign in first' }, { status: 401 })
    }

    const { data: current } = await supabase
      .from('subscriptions').select('plan, status').eq('user_id', user.id).maybeSingle()
    if (current?.plan === 'pro' && current.status === 'active') {
      return NextResponse.json({ error: 'You already have Pro' }, { status: 409 })
    }

    const site = process.env.NEXTAUTH_URL || request.nextUrl.origin
    const session = await getStripe().checkout.sessions.create({
      mode: 'subscription',
      line_items: [{ price, quantity: 1 }],
      success_url: `${site}/pricing?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${site}/pricing?canceled=true`,
      customer_email: user.email,
      metadata: { userId: user.id },
      subscription_data: { metadata: { userId: user.id } },
    })

    return NextResponse.json({ url: session.url })
  } catch (error) {
    console.error('Stripe checkout error:', error)
    return NextResponse.json({ error: 'Failed to create checkout session' }, { status: 500 })
  }
}
