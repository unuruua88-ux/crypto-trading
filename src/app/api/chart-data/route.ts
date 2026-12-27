import { NextRequest, NextResponse } from 'next/server'

// Type definitions for OHLCV data
interface OHLCVCandle {
  timestamp: number
  open: number
  high: number
  low: number
  close: number
  volume: number
  closeTime: number
  quoteVolume: number
  trades: number
}

// Cache to reduce API calls
const cache: Map<string, { data: OHLCVCandle[]; timestamp: number }> = new Map()
const CACHE_DURATION = 60000 // 1 minute cache

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const symbol = searchParams.get('symbol') || 'BTCUSDT'
  const interval = searchParams.get('interval') || '1h'
  const limit = Math.min(parseInt(searchParams.get('limit') || '200'), 500)

  const cacheKey = `${symbol}-${interval}-${limit}`
  const cached = cache.get(cacheKey)

  // Return cached data if still valid
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return NextResponse.json({
      success: true,
      data: cached.data,
      meta: {
        symbol,
        interval,
        count: cached.data.length,
        cached: true,
      },
    })
  }

  try {
    // Public market-data host: api.binance.com refuses some server locations
    const response = await fetch(
      `https://data-api.binance.vision/api/v3/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`,
      {
        headers: {
          Accept: 'application/json',
        },
      }
    )

    if (!response.ok) {
      // Handle rate limiting
      if (response.status === 429) {
        if (cached) {
          return NextResponse.json({
            success: true,
            data: cached.data,
            meta: { symbol, interval, count: cached.data.length, cached: true },
          })
        }
        return NextResponse.json(
          { success: false, error: 'Rate limited. Please try again later.' },
          { status: 429 }
        )
      }
      throw new Error(`Binance API error: ${response.status}`)
    }

    const rawData = await response.json()

    // Transform Binance array format to structured objects
    // Binance returns: [openTime, open, high, low, close, volume, closeTime, quoteVolume, trades, ...]
    const candles: OHLCVCandle[] = rawData.map((kline: (string | number)[]) => ({
      timestamp: kline[0] as number,
      open: parseFloat(kline[1] as string),
      high: parseFloat(kline[2] as string),
      low: parseFloat(kline[3] as string),
      close: parseFloat(kline[4] as string),
      volume: parseFloat(kline[5] as string),
      closeTime: kline[6] as number,
      quoteVolume: parseFloat(kline[7] as string),
      trades: kline[8] as number,
    }))

    // Update cache
    cache.set(cacheKey, { data: candles, timestamp: Date.now() })

    return NextResponse.json({
      success: true,
      data: candles,
      meta: {
        symbol,
        interval,
        count: candles.length,
        startTime: candles[0]?.timestamp,
        endTime: candles[candles.length - 1]?.timestamp,
        cached: false,
      },
    })
  } catch (error) {
    console.error('Error fetching Binance data:', error)

    // Return cached data if available
    if (cached) {
      return NextResponse.json({
        success: true,
        data: cached.data,
        meta: { symbol, interval, count: cached.data.length, cached: true },
      })
    }

    return NextResponse.json(
      { success: false, error: 'Failed to fetch chart data' },
      { status: 500 }
    )
  }
}
