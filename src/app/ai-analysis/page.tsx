'use client'

import { useState, useRef, useEffect } from 'react'
import {
  Upload,
  Brain,
  Target,
  AlertTriangle,
  TrendingUp,
  Loader2,
  X,
  Image as ImageIcon,
  LineChart,
  Activity,
  Clock,
} from 'lucide-react'

interface AnalysisResult {
  trend: string
  entryPoint: number
  stopLoss: number
  takeProfit1: number
  takeProfit2: number
  takeProfit3: number
  riskReward: number
  confidence: number
  analysis: string
  indicators?: {
    rsi: number
    sma20: number
    sma50: number
    sma200: number | null
    ema12: number
    ema26: number
    macd: number
    macdSignal: number
    macdHistogram: number
  }
  levels?: {
    support1: number
    support2: number
    resistance1: number
    resistance2: number
  }
}

// Translations
const translations = {
  mn: {
    title: 'AI График Шинжилгээ',
    subtitle: 'AI-ийн тусламжтай арилжааны графикийг шинжилнэ',
    liveChart: 'Шууд График',
    uploadImage: 'Зураг Оруулах',
    selectPair: 'Хос сонгох:',
    timeframe: 'Хугацаа:',
    analyzeWithAI: 'AI-аар Шинжлэх',
    analyzing: 'Шинжилж байна...',
    chartImage: 'Графикийн Зураг',
    dragDrop: 'Графикийн зургаа энд чирж тавина уу',
    orClick: 'эсвэл энд дарна уу',
    selectImage: 'Зураг Сонгох',
    aiAnalyzing: 'AI таны графикийг шинжилж байна...',
    analysisResult: 'Шинжилгээний Үр Дүн',
    clickAnalyze: '"AI-аар Шинжлэх" дарж шинжилгээ үзнэ үү',
    trend: 'Чиг хандлага',
    confidence: 'Итгэлцэл',
    entryPoint: 'Орох Цэг',
    stopLoss: 'Алдагдал Зогсоох',
    takeProfitLevels: 'Ашиг Авах Түвшин',
    riskReward: 'Эрсдэл/Ашгийн Харьцаа',
    aiAnalysis: 'AI Шинжилгээ',
    bullish: 'ӨСӨХ',
    bearish: 'БУУРАХ',
    neutral: 'ТӨВИЙГ САХИСАН',
    indicators: 'Техник Индикаторууд',
    supportResistance: 'Тулгуур / Эсэргүүцэл',
    support: 'Тулгуур',
    resistance: 'Эсэргүүцэл',
  },
  jp: {
    title: 'AIチャート分析',
    subtitle: 'AI搭載の洞察でトレーディングチャートを分析',
    liveChart: 'ライブチャート',
    uploadImage: '画像アップロード',
    selectPair: 'ペア選択:',
    timeframe: '時間足:',
    analyzeWithAI: 'AIで分析',
    analyzing: '分析中...',
    chartImage: 'チャート画像',
    dragDrop: 'チャート画像をここにドラッグ＆ドロップ',
    orClick: 'またはクリックして参照',
    selectImage: '画像を選択',
    aiAnalyzing: 'AIがチャートを分析中...',
    analysisResult: '分析結果',
    clickAnalyze: '「AIで分析」をクリックして分析を表示',
    trend: 'トレンド',
    confidence: '信頼度',
    entryPoint: 'エントリーポイント',
    stopLoss: 'ストップロス',
    takeProfitLevels: '利確レベル',
    riskReward: 'リスク/リワード比率',
    aiAnalysis: 'AI分析',
    bullish: '強気',
    bearish: '弱気',
    neutral: '中立',
    indicators: 'テクニカル指標',
    supportResistance: 'サポート / レジスタンス',
    support: 'サポート',
    resistance: 'レジスタンス',
  },
}

type Language = 'mn' | 'jp'
type AnalysisMode = 'live' | 'upload'

const tradingPairs = [
  { symbol: 'BINANCE:BTCUSDT', name: 'BTC/USDT' },
  { symbol: 'BINANCE:ETHUSDT', name: 'ETH/USDT' },
  { symbol: 'BINANCE:BNBUSDT', name: 'BNB/USDT' },
  { symbol: 'BINANCE:SOLUSDT', name: 'SOL/USDT' },
  { symbol: 'BINANCE:XRPUSDT', name: 'XRP/USDT' },
  { symbol: 'BINANCE:DOGEUSDT', name: 'DOGE/USDT' },
]

const timeframes = [
  { value: '15m', label: '15m' },
  { value: '1h', label: '1H' },
  { value: '4h', label: '4H' },
  { value: '1d', label: '1D' },
]

export default function AIAnalysisPage() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [selectedSymbol, setSelectedSymbol] = useState('BINANCE:BTCUSDT')
  const [analysisMode, setAnalysisMode] = useState<AnalysisMode>('live')
  const [language, setLanguage] = useState<Language>('mn')
  const [selectedTimeframe, setSelectedTimeframe] = useState('1h')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const chartContainerRef = useRef<HTMLDivElement>(null)

  const t = translations[language]

  const getTrendText = (trend: string) => {
    if (trend === 'BULLISH') return t.bullish
    if (trend === 'BEARISH') return t.bearish
    return t.neutral
  }

  // TradingView chart - match timeframe with selected
  const getTradingViewInterval = () => {
    switch (selectedTimeframe) {
      case '15m':
        return '15'
      case '1h':
        return '60'
      case '4h':
        return '240'
      case '1d':
        return 'D'
      default:
        return '60'
    }
  }

  useEffect(() => {
    if (analysisMode === 'live' && chartContainerRef.current) {
      chartContainerRef.current.innerHTML = ''

      const script = document.createElement('script')
      script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js'
      script.type = 'text/javascript'
      script.async = true
      script.innerHTML = JSON.stringify({
        autosize: true,
        symbol: selectedSymbol,
        interval: getTradingViewInterval(),
        timezone: language === 'jp' ? 'Asia/Tokyo' : 'Asia/Ulaanbaatar',
        theme: 'dark',
        style: '1',
        locale: language === 'jp' ? 'ja' : 'en',
        enable_publishing: false,
        hide_top_toolbar: false,
        hide_legend: false,
        save_image: true,
        calendar: false,
        hide_volume: false,
        support_host: 'https://www.tradingview.com',
        studies: ['RSI@tv-basicstudies', 'MASimple@tv-basicstudies'],
      })

      chartContainerRef.current.appendChild(script)
    }
  }, [selectedSymbol, analysisMode, language, selectedTimeframe])

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setSelectedImage(reader.result as string)
        setResult(null)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setSelectedImage(reader.result as string)
        setResult(null)
      }
      reader.readAsDataURL(file)
    }
  }

  // Returns true when the server refused for a reason the user can act on
  const explainLimit = (code?: string) => {
    const messages: Record<string, { mn: string; jp: string }> = {
      SIGN_IN: { mn: 'Эхлээд Google-ээр нэвтэрнэ үү.', jp: '先にGoogleでログインしてください。' },
      LIMIT: {
        mn: 'Өдрийн 3 үнэгүй шинжилгээ дууслаа. Pro болгож хязгааргүй ашиглаарай.',
        jp: '本日の無料分析（3回）を使い切りました。',
      },
    }
    if (!code || !messages[code]) return false
    alert(language === 'mn' ? messages[code].mn : messages[code].jp)
    return true
  }

  const analyzeChart = async () => {
    setIsAnalyzing(true)
    setResult(null)

    if (analysisMode === 'live') {
      // LIVE MODE - Fetch real OHLCV data and analyze with AI
      try {
        const symbol = selectedSymbol.replace('BINANCE:', '')

        // Fetch OHLCV data from Binance via our API
        const dataResponse = await fetch(
          `/api/chart-data?symbol=${symbol}&interval=${selectedTimeframe}&limit=200`
        )
        const chartData = await dataResponse.json()

        if (!chartData.success) {
          throw new Error('Failed to fetch chart data')
        }

        // Send to local API for AI analysis
        const response = await fetch(`/api/analyze`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            mode: 'data',
            ohlcvData: chartData.data,
            symbol: symbol,
            timeframe: selectedTimeframe,
            language: language,
          }),
        })

        const data = await response.json()

        if (data.success && data.data) {
          setResult(data.data)
        } else {
          if (explainLimit(data.code)) return
          throw new Error(data.error || 'Analysis failed')
        }
      } catch (error) {
        console.error('Error:', error)
        alert(
          language === 'mn'
            ? 'Шинжилгээ амжилтгүй. Дахин оролдоно уу.'
            : '分析に失敗しました。もう一度お試しください。'
        )
      } finally {
        setIsAnalyzing(false)
      }
    } else if (analysisMode === 'upload' && selectedImage) {
      // UPLOAD MODE - Image-based analysis
      try {
        const base64Data = selectedImage.split(',')[1]

        const response = await fetch(`/api/analyze`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            mode: 'image',
            imageBase64: base64Data,
            symbol: selectedSymbol.split(':')[1].replace('USDT', ''),
            timeframe: '4H',
            language: language,
          }),
        })

        const data = await response.json()

        if (data.success && data.data) {
          setResult(data.data)
        } else {
          if (explainLimit(data.code)) return
          console.error('Analysis failed:', data.error)
          alert(
            language === 'mn'
              ? 'Шинжилгээ амжилтгүй. Дахин оролдоно уу.'
              : '分析に失敗しました。もう一度お試しください。'
          )
        }
      } catch (error) {
        console.error('Error:', error)
        alert(
          language === 'mn'
            ? 'AI үйлчилгээтэй холбогдоход алдаа гарлаа.'
            : 'AIサービスへの接続エラー。'
        )
      } finally {
        setIsAnalyzing(false)
      }
    } else {
      setIsAnalyzing(false)
    }
  }

  const clearImage = () => {
    setSelectedImage(null)
    setResult(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="space-y-4 md:space-y-6 animate-slide-up">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold gradient-text">{t.title}</h1>
          <p className="text-dark-400 text-sm md:text-base mt-1">{t.subtitle}</p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Language Selector */}
          <div className="flex items-center gap-2 bg-dark-700 rounded-lg p-1">
            <button
              onClick={() => setLanguage('mn')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                language === 'mn' ? 'bg-accent-purple text-white' : 'text-dark-400 hover:text-white'
              }`}
            >
              <span className="text-lg">🇲🇳</span>
              Монгол
            </button>
            <button
              onClick={() => setLanguage('jp')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                language === 'jp' ? 'bg-accent-purple text-white' : 'text-dark-400 hover:text-white'
              }`}
            >
              <span className="text-lg">🇯🇵</span>
              日本語
            </button>
          </div>

          {/* Mode Toggle */}
          <div className="flex items-center gap-2 bg-dark-700 rounded-lg p-1">
            <button
              onClick={() => setAnalysisMode('live')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                analysisMode === 'live'
                  ? 'bg-accent-blue text-white'
                  : 'text-dark-400 hover:text-white'
              }`}
            >
              <LineChart className="w-4 h-4" />
              {t.liveChart}
            </button>
            <button
              onClick={() => setAnalysisMode('upload')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                analysisMode === 'upload'
                  ? 'bg-accent-blue text-white'
                  : 'text-dark-400 hover:text-white'
              }`}
            >
              <Upload className="w-4 h-4" />
              {t.uploadImage}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {/* Chart Section */}
        <div className="card p-0 overflow-hidden">
          {analysisMode === 'live' ? (
            <>
              {/* Symbol Selector */}
              <div className="flex items-center gap-2 p-4 border-b border-dark-600 overflow-x-auto">
                <span className="text-dark-400 text-sm whitespace-nowrap">{t.selectPair}</span>
                {tradingPairs.map((pair) => (
                  <button
                    key={pair.symbol}
                    onClick={() => setSelectedSymbol(pair.symbol)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      selectedSymbol === pair.symbol
                        ? 'bg-accent-blue text-white'
                        : 'bg-dark-700 text-dark-300 hover:bg-dark-600'
                    }`}
                  >
                    {pair.name}
                  </button>
                ))}
              </div>

              {/* Timeframe Selector */}
              <div className="flex items-center gap-2 p-4 border-b border-dark-600">
                <Clock className="w-4 h-4 text-dark-400" />
                <span className="text-dark-400 text-sm">{t.timeframe}</span>
                {timeframes.map((tf) => (
                  <button
                    key={tf.value}
                    onClick={() => setSelectedTimeframe(tf.value)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      selectedTimeframe === tf.value
                        ? 'bg-accent-purple text-white'
                        : 'bg-dark-700 text-dark-300 hover:bg-dark-600'
                    }`}
                  >
                    {tf.label}
                  </button>
                ))}
              </div>

              {/* TradingView Chart */}
              <div ref={chartContainerRef} className="h-[300px] md:h-[400px] w-full" />

              {/* Analyze Button */}
              <div className="p-4 border-t border-dark-600">
                <button
                  onClick={analyzeChart}
                  disabled={isAnalyzing}
                  className="btn-success w-full flex items-center justify-center gap-2"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      {t.analyzing}
                    </>
                  ) : (
                    <>
                      <Brain className="w-5 h-5" />
                      {t.analyzeWithAI}
                    </>
                  )}
                </button>
              </div>
            </>
          ) : (
            <div className="p-4">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-accent-blue" />
                {t.chartImage}
              </h2>

              {!selectedImage ? (
                <div
                  onDrop={handleDrop}
                  onDragOver={(e) => e.preventDefault()}
                  className="border-2 border-dashed border-dark-600 rounded-xl p-8 text-center hover:border-accent-blue transition-colors cursor-pointer"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="w-12 h-12 mx-auto text-dark-400 mb-4" />
                  <p className="text-dark-400 mb-2">{t.dragDrop}</p>
                  <p className="text-dark-500 text-sm mb-4">{t.orClick}</p>
                  <button className="btn-primary">{t.selectImage}</button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </div>
              ) : (
                <div className="relative">
                  <img src={selectedImage} alt="Chart" className="w-full rounded-xl" />
                  <button
                    onClick={clearImage}
                    className="absolute top-2 right-2 p-2 bg-dark-900/80 rounded-full hover:bg-dark-900 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              )}

              {selectedImage && !isAnalyzing && !result && (
                <button
                  onClick={analyzeChart}
                  className="btn-success w-full mt-4 flex items-center justify-center gap-2"
                >
                  <Brain className="w-5 h-5" />
                  {t.analyzeWithAI}
                </button>
              )}

              {isAnalyzing && (
                <div className="flex items-center justify-center gap-3 mt-4 p-4 bg-dark-700 rounded-lg">
                  <Loader2 className="w-5 h-5 animate-spin text-accent-blue" />
                  <span className="text-dark-400">{t.aiAnalyzing}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Results Section */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Brain className="w-5 h-5 text-accent-purple" />
            {t.analysisResult}
          </h2>

          {!result ? (
            <div className="flex flex-col items-center justify-center h-64 text-dark-400">
              <Brain className="w-16 h-16 mb-4 opacity-20" />
              <p>{t.clickAnalyze}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Trend Badge */}
              <div className="flex items-center justify-between">
                <span className="text-dark-400">{t.trend}</span>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    result.trend === 'BULLISH'
                      ? 'bg-accent-green/20 text-accent-green'
                      : result.trend === 'BEARISH'
                        ? 'bg-accent-red/20 text-accent-red'
                        : 'bg-dark-600 text-dark-400'
                  }`}
                >
                  {getTrendText(result.trend)}
                </span>
              </div>

              {/* Confidence */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-dark-400">{t.confidence}</span>
                  <span className="font-semibold">{result.confidence}%</span>
                </div>
                <div className="w-full bg-dark-700 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-accent-purple to-accent-red h-2 rounded-full transition-all duration-500"
                    style={{ width: `${result.confidence}%` }}
                  />
                </div>
              </div>

              {/* Indicators Section */}
              {result.indicators && (
                <div className="p-4 bg-dark-700 rounded-lg">
                  <p className="text-dark-400 text-sm mb-3 flex items-center gap-2">
                    <Activity className="w-4 h-4" />
                    {t.indicators}
                  </p>
                  <div className="grid grid-cols-3 gap-3 text-sm">
                    <div className="text-center p-2 bg-dark-800 rounded">
                      <p className="text-dark-500 text-xs">RSI</p>
                      <p
                        className={`font-semibold ${
                          result.indicators.rsi > 70
                            ? 'text-accent-red'
                            : result.indicators.rsi < 30
                              ? 'text-accent-green'
                              : 'text-white'
                        }`}
                      >
                        {result.indicators.rsi?.toFixed(1) || '-'}
                      </p>
                    </div>
                    <div className="text-center p-2 bg-dark-800 rounded">
                      <p className="text-dark-500 text-xs">MACD</p>
                      <p
                        className={`font-semibold ${
                          result.indicators.macd > 0 ? 'text-accent-green' : 'text-accent-red'
                        }`}
                      >
                        {result.indicators.macd?.toFixed(2) || '-'}
                      </p>
                    </div>
                    <div className="text-center p-2 bg-dark-800 rounded">
                      <p className="text-dark-500 text-xs">Signal</p>
                      <p className="font-semibold">
                        {result.indicators.macdSignal?.toFixed(2) || '-'}
                      </p>
                    </div>
                    <div className="text-center p-2 bg-dark-800 rounded">
                      <p className="text-dark-500 text-xs">SMA 20</p>
                      <p className="font-semibold">{result.indicators.sma20?.toFixed(0) || '-'}</p>
                    </div>
                    <div className="text-center p-2 bg-dark-800 rounded">
                      <p className="text-dark-500 text-xs">SMA 50</p>
                      <p className="font-semibold">{result.indicators.sma50?.toFixed(0) || '-'}</p>
                    </div>
                    <div className="text-center p-2 bg-dark-800 rounded">
                      <p className="text-dark-500 text-xs">EMA 12/26</p>
                      <p className="font-semibold text-xs">
                        {result.indicators.ema12?.toFixed(0) || '-'}/
                        {result.indicators.ema26?.toFixed(0) || '-'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Support/Resistance Levels */}
              {result.levels && (
                <div className="p-4 bg-dark-700 rounded-lg">
                  <p className="text-dark-400 text-sm mb-3">{t.supportResistance}</p>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-accent-green mb-2">{t.support}</p>
                      <p className="text-sm font-semibold">
                        ${result.levels.support1?.toLocaleString() || '-'}
                      </p>
                      <p className="text-sm text-dark-500">
                        ${result.levels.support2?.toLocaleString() || '-'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-accent-red mb-2">{t.resistance}</p>
                      <p className="text-sm font-semibold">
                        ${result.levels.resistance1?.toLocaleString() || '-'}
                      </p>
                      <p className="text-sm text-dark-500">
                        ${result.levels.resistance2?.toLocaleString() || '-'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Price Levels */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-dark-700 rounded-lg">
                <div>
                  <div className="flex items-center gap-2 text-dark-400 text-sm mb-1">
                    <Target className="w-4 h-4" />
                    {t.entryPoint}
                  </div>
                  <p className="text-xl font-bold">${result.entryPoint?.toLocaleString()}</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-accent-red text-sm mb-1">
                    <AlertTriangle className="w-4 h-4" />
                    {t.stopLoss}
                  </div>
                  <p className="text-xl font-bold text-accent-red">
                    ${result.stopLoss?.toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Take Profits */}
              <div className="space-y-2">
                <p className="text-dark-400 text-sm flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-accent-green" />
                  {t.takeProfitLevels}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <div className="p-3 bg-accent-green/10 rounded-lg text-center">
                    <p className="text-xs text-dark-400">TP1</p>
                    <p className="font-semibold text-accent-green">
                      ${result.takeProfit1?.toLocaleString()}
                    </p>
                  </div>
                  <div className="p-3 bg-accent-green/10 rounded-lg text-center">
                    <p className="text-xs text-dark-400">TP2</p>
                    <p className="font-semibold text-accent-green">
                      ${result.takeProfit2?.toLocaleString()}
                    </p>
                  </div>
                  <div className="p-3 bg-accent-green/10 rounded-lg text-center">
                    <p className="text-xs text-dark-400">TP3</p>
                    <p className="font-semibold text-accent-green">
                      ${result.takeProfit3?.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              {/* Risk/Reward */}
              <div className="flex items-center justify-between p-3 bg-dark-700 rounded-lg">
                <span className="text-dark-400">{t.riskReward}</span>
                <span className="font-bold text-accent-blue">1:{result.riskReward}</span>
              </div>

              {/* Analysis Text */}
              <div className="p-4 bg-dark-700 rounded-lg">
                <p className="text-dark-400 text-sm mb-2">{t.aiAnalysis}</p>
                <p className="text-sm leading-relaxed whitespace-pre-line">{result.analysis}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
