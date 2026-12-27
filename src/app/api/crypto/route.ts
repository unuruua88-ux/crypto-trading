import { NextResponse } from 'next/server'

// Cache data for 30 seconds to avoid rate limits
let cachedData: any = null
let lastFetchTime = 0
const CACHE_DURATION = 30000 // 30 seconds

export async function GET() {
  const now = Date.now()

  // Return cached data if still valid
  if (cachedData && (now - lastFetchTime) < CACHE_DURATION) {
    return NextResponse.json(cachedData)
  }

  try {
    const response = await fetch(
      'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=20&page=1&sparkline=false&price_change_percentage=24h,7d',
      {
        headers: {
          'Accept': 'application/json',
        },
        next: { revalidate: 30 } // Next.js cache
      }
    )

    if (!response.ok) {
      // If rate limited, return cached data or demo data
      if (response.status === 429) {
        if (cachedData) {
          return NextResponse.json(cachedData)
        }
        return NextResponse.json(getDemoData())
      }
      throw new Error(`CoinGecko API error: ${response.status}`)
    }

    const data = await response.json()

    // Update cache
    cachedData = data
    lastFetchTime = now

    return NextResponse.json(data)
  } catch (error) {
    console.error('Error fetching crypto data:', error)

    // Return cached data if available, otherwise demo data
    if (cachedData) {
      return NextResponse.json(cachedData)
    }

    return NextResponse.json(getDemoData())
  }
}

// Demo data for when API fails
function getDemoData() {
  return [
    {
      id: 'bitcoin',
      symbol: 'btc',
      name: 'Bitcoin',
      image: 'https://assets.coingecko.com/coins/images/1/large/bitcoin.png',
      current_price: 97500,
      price_change_percentage_24h: 2.5,
      price_change_percentage_7d_in_currency: 5.2,
      market_cap: 1920000000000,
      total_volume: 45000000000
    },
    {
      id: 'ethereum',
      symbol: 'eth',
      name: 'Ethereum',
      image: 'https://assets.coingecko.com/coins/images/279/large/ethereum.png',
      current_price: 3450,
      price_change_percentage_24h: 1.8,
      price_change_percentage_7d_in_currency: 3.5,
      market_cap: 415000000000,
      total_volume: 18000000000
    },
    {
      id: 'tether',
      symbol: 'usdt',
      name: 'Tether',
      image: 'https://assets.coingecko.com/coins/images/325/large/Tether.png',
      current_price: 1.0,
      price_change_percentage_24h: 0.01,
      price_change_percentage_7d_in_currency: 0.02,
      market_cap: 95000000000,
      total_volume: 65000000000
    },
    {
      id: 'binancecoin',
      symbol: 'bnb',
      name: 'BNB',
      image: 'https://assets.coingecko.com/coins/images/825/large/bnb-icon2_2x.png',
      current_price: 650,
      price_change_percentage_24h: 1.2,
      price_change_percentage_7d_in_currency: 4.1,
      market_cap: 97000000000,
      total_volume: 1800000000
    },
    {
      id: 'solana',
      symbol: 'sol',
      name: 'Solana',
      image: 'https://assets.coingecko.com/coins/images/4128/large/solana.png',
      current_price: 185,
      price_change_percentage_24h: 3.5,
      price_change_percentage_7d_in_currency: 8.2,
      market_cap: 85000000000,
      total_volume: 3500000000
    },
    {
      id: 'ripple',
      symbol: 'xrp',
      name: 'XRP',
      image: 'https://assets.coingecko.com/coins/images/44/large/xrp-symbol-white-128.png',
      current_price: 2.35,
      price_change_percentage_24h: -0.8,
      price_change_percentage_7d_in_currency: 12.5,
      market_cap: 135000000000,
      total_volume: 8500000000
    },
    {
      id: 'dogecoin',
      symbol: 'doge',
      name: 'Dogecoin',
      image: 'https://assets.coingecko.com/coins/images/5/large/dogecoin.png',
      current_price: 0.32,
      price_change_percentage_24h: 4.2,
      price_change_percentage_7d_in_currency: 15.3,
      market_cap: 47000000000,
      total_volume: 2800000000
    },
    {
      id: 'cardano',
      symbol: 'ada',
      name: 'Cardano',
      image: 'https://assets.coingecko.com/coins/images/975/large/cardano.png',
      current_price: 0.95,
      price_change_percentage_24h: 2.1,
      price_change_percentage_7d_in_currency: 6.8,
      market_cap: 33000000000,
      total_volume: 850000000
    }
  ]
}
