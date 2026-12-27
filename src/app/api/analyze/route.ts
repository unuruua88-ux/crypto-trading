import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { createClient } from '@/lib/supabase/server'

const FREE_ANALYSES_PER_DAY = 3

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '')

// Image analysis prompt
const IMAGE_ANALYSIS_PROMPT = `You are an expert cryptocurrency and forex trading analyst. Analyze this trading chart image and provide a detailed technical analysis.

Respond ONLY with a valid JSON object in this exact format (no markdown, no code blocks, just pure JSON):
{
  "trend": "BULLISH" or "BEARISH" or "NEUTRAL",
  "entryPoint": <number - suggested entry price>,
  "stopLoss": <number - stop loss price>,
  "takeProfit1": <number - first take profit level>,
  "takeProfit2": <number - second take profit level>,
  "takeProfit3": <number - third take profit level>,
  "riskReward": <number - risk to reward ratio like 2.5>,
  "confidence": <number 1-100 - your confidence level>,
  "analysis": "<string - detailed analysis>"
}

IMPORTANT: The analysis text should be in {LANGUAGE}.`

// Data analysis prompt
const DATA_ANALYSIS_PROMPT = `You are an expert cryptocurrency and forex trading analyst. Analyze the following OHLCV (Open, High, Low, Close, Volume) candlestick data and provide a detailed technical analysis.

IMPORTANT: You must calculate the following indicators from the raw data:
1. RSI (Relative Strength Index) - 14-period
2. SMA (Simple Moving Average) - 20, 50, and 200 periods (if data available)
3. EMA (Exponential Moving Average) - 12 and 26 periods
4. MACD (12, 26, 9)
5. Support and Resistance levels based on price action
6. Volume analysis and trends

Respond ONLY with a valid JSON object in this exact format (no markdown, no code blocks, just pure JSON):
{
  "trend": "BULLISH" or "BEARISH" or "NEUTRAL",
  "entryPoint": <number - suggested entry price based on data>,
  "stopLoss": <number - stop loss price>,
  "takeProfit1": <number - first take profit level>,
  "takeProfit2": <number - second take profit level>,
  "takeProfit3": <number - third take profit level>,
  "riskReward": <number - risk to reward ratio like 2.5>,
  "confidence": <number 1-100 - your confidence level>,
  "indicators": {
    "rsi": <number - calculated RSI value>,
    "sma20": <number - 20-period SMA>,
    "sma50": <number - 50-period SMA>,
    "sma200": <number or null - 200-period SMA if sufficient data>,
    "ema12": <number - 12-period EMA>,
    "ema26": <number - 26-period EMA>,
    "macd": <number - MACD line value>,
    "macdSignal": <number - MACD signal line>,
    "macdHistogram": <number - MACD histogram>
  },
  "levels": {
    "support1": <number - primary support level>,
    "support2": <number - secondary support level>,
    "resistance1": <number - primary resistance level>,
    "resistance2": <number - secondary resistance level>
  },
  "analysis": "<string - detailed analysis in {LANGUAGE}>"
}

IMPORTANT RULES:
1. Calculate indicators accurately using standard formulas
2. Provide realistic price levels based on actual data
3. Be specific about indicator values and their meanings`

// Helper function to format OHLCV data
function formatOHLCVForAnalysis(candles: any[]) {
  const recentCandles = candles.slice(-100)

  const header = 'Timestamp | Open | High | Low | Close | Volume'
  const rows = recentCandles.map((c) => {
    const date = new Date(c.timestamp).toISOString().slice(0, 16)
    return `${date} | ${c.open} | ${c.high} | ${c.low} | ${c.close} | ${c.volume.toFixed(2)}`
  })

  const closes = recentCandles.map((c) => c.close)
  const highs = recentCandles.map((c) => c.high)
  const lows = recentCandles.map((c) => c.low)
  const volumes = recentCandles.map((c) => c.volume)

  const currentPrice = closes[closes.length - 1]
  const periodHigh = Math.max(...highs)
  const periodLow = Math.min(...lows)
  const avgVolume = volumes.reduce((a: number, b: number) => a + b, 0) / volumes.length
  const priceChange = ((closes[closes.length - 1] - closes[0]) / closes[0]) * 100

  const summary = `
SUMMARY STATISTICS:
- Current Price: ${currentPrice}
- Period High: ${periodHigh}
- Period Low: ${periodLow}
- Average Volume: ${avgVolume.toFixed(2)}
- Price Change: ${priceChange.toFixed(2)}%
- Number of Candles: ${recentCandles.length}
`

  return `${header}\n${rows.join('\n')}\n${summary}`
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { imageBase64, ohlcvData, symbol, timeframe, language, mode } = body

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { success: false, error: 'GEMINI_API_KEY not configured' },
        { status: 500 }
      )
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json(
        { success: false, code: 'SIGN_IN', error: 'Please sign in first' },
        { status: 401 }
      )
    }

    const { data: sub } = await supabase
      .from('subscriptions').select('plan, status').eq('user_id', user.id).maybeSingle()
    if (!(sub?.plan === 'pro' && sub.status === 'active')) {
      const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
      const { count, error: countError } = await supabase
        .from('chart_analysis').select('id', { count: 'exact', head: true }).gte('created_at', since)
      if (countError) throw new Error('Could not check the daily limit')
      if ((count ?? 0) >= FREE_ANALYSES_PER_DAY) {
        return NextResponse.json(
          { success: false, code: 'LIMIT', error: 'Free daily limit reached' },
          { status: 429 }
        )
      }
    }

    const analysisMode = mode || (imageBase64 ? 'image' : 'data')
    const languageText =
      language === 'mn' ? 'Mongolian' : language === 'jp' ? 'Japanese' : 'English'

    const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-flash-lite-latest' })

    let result

    if (analysisMode === 'image') {
      if (!imageBase64) {
        return NextResponse.json(
          { success: false, error: 'Image is required for image analysis' },
          { status: 400 }
        )
      }

      const imagePart = {
        inlineData: {
          data: imageBase64,
          mimeType: 'image/png',
        },
      }

      const contextPrompt = `
Symbol: ${symbol || 'Unknown'}
Timeframe: ${timeframe || '4H'}
Language for response: ${languageText}

${IMAGE_ANALYSIS_PROMPT.replace('{LANGUAGE}', languageText)}`

      result = await model.generateContent([contextPrompt, imagePart])
    } else if (analysisMode === 'data') {
      if (!ohlcvData || !Array.isArray(ohlcvData) || ohlcvData.length === 0) {
        return NextResponse.json(
          { success: false, error: 'OHLCV data is required for data analysis' },
          { status: 400 }
        )
      }

      const dataText = formatOHLCVForAnalysis(ohlcvData)
      const startDate = new Date(ohlcvData[0].timestamp).toISOString()
      const endDate = new Date(ohlcvData[ohlcvData.length - 1].timestamp).toISOString()

      const contextPrompt = `
Symbol: ${symbol || 'Unknown'}
Timeframe: ${timeframe || '4H'}
Language for response: ${languageText}
Number of candles: ${ohlcvData.length}
Data range: ${startDate} to ${endDate}

OHLCV DATA:
${dataText}

${DATA_ANALYSIS_PROMPT.replace(/{LANGUAGE}/g, languageText)}`

      result = await model.generateContent(contextPrompt)
    } else {
      return NextResponse.json({ success: false, error: 'Invalid analysis mode' }, { status: 400 })
    }

    const response = await result.response
    let text = response.text()

    // Clean up response
    text = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()

    let analysisData
    try {
      analysisData = JSON.parse(text)
    } catch {
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        analysisData = JSON.parse(jsonMatch[0])
      } else {
        throw new Error('Invalid response format from AI')
      }
    }

    // The history also drives the free daily limit
    const { error: saveError } = await supabase.from('chart_analysis').insert({
      user_id: user.id,
      symbol,
      timeframe,
      trend: analysisData.trend,
      entry_point: analysisData.entryPoint,
      stop_loss: analysisData.stopLoss,
      take_profit_1: analysisData.takeProfit1,
      take_profit_2: analysisData.takeProfit2,
      take_profit_3: analysisData.takeProfit3,
      risk_reward: analysisData.riskReward,
      confidence: analysisData.confidence,
      analysis: analysisData.analysis,
    })
    if (saveError) console.error('Failed to save analysis:', saveError)

    return NextResponse.json({
      success: true,
      data: analysisData,
      mode: analysisMode,
    })
  } catch (error) {
    console.error('Analysis error:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Analysis failed' },
      { status: 500 }
    )
  }
}
