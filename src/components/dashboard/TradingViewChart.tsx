'use client'

import { useEffect, useRef, useState } from 'react'

interface TradingViewChartProps {
  symbol?: string
  theme?: 'dark' | 'light'
  height?: number
}

export default function TradingViewChart({
  symbol = 'BINANCE:BTCUSDT',
  theme = 'dark',
  height = 500
}: TradingViewChartProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [selectedSymbol, setSelectedSymbol] = useState(symbol)

  const popularSymbols = [
    { symbol: 'BINANCE:BTCUSDT', name: 'BTC/USDT', icon: '₿' },
    { symbol: 'BINANCE:ETHUSDT', name: 'ETH/USDT', icon: 'Ξ' },
    { symbol: 'BINANCE:BNBUSDT', name: 'BNB/USDT', icon: '◈' },
    { symbol: 'BINANCE:SOLUSDT', name: 'SOL/USDT', icon: '◎' },
    { symbol: 'BINANCE:XRPUSDT', name: 'XRP/USDT', icon: '✕' },
    { symbol: 'BINANCE:DOGEUSDT', name: 'DOGE/USDT', icon: 'Ð' },
  ]

  useEffect(() => {
    if (!containerRef.current) return

    // Clear previous widget
    containerRef.current.innerHTML = ''

    // Create widget container
    const widgetContainer = document.createElement('div')
    widgetContainer.className = 'tradingview-widget-container'
    widgetContainer.style.height = '100%'
    widgetContainer.style.width = '100%'

    const widgetDiv = document.createElement('div')
    widgetDiv.className = 'tradingview-widget-container__widget'
    widgetDiv.style.height = 'calc(100% - 32px)'
    widgetDiv.style.width = '100%'

    widgetContainer.appendChild(widgetDiv)
    containerRef.current.appendChild(widgetContainer)

    // Create script
    const script = document.createElement('script')
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js'
    script.type = 'text/javascript'
    script.async = true
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol: selectedSymbol,
      interval: '15',
      timezone: 'Asia/Ulaanbaatar',
      theme: theme,
      style: '1',
      locale: 'en',
      enable_publishing: false,
      hide_top_toolbar: false,
      hide_legend: false,
      save_image: true,
      calendar: false,
      hide_volume: false,
      support_host: 'https://www.tradingview.com',
      studies: [
        'RSI@tv-basicstudies',
        'MASimple@tv-basicstudies'
      ],
      show_popup_button: true,
      popup_width: '1000',
      popup_height: '650',
    })

    widgetContainer.appendChild(script)

    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = ''
      }
    }
  }, [selectedSymbol, theme])

  return (
    <div className="card p-0 overflow-hidden">
      {/* Symbol Selector */}
      <div className="flex items-center gap-2 p-4 border-b border-dark-600 overflow-x-auto">
        <span className="text-dark-400 text-sm whitespace-nowrap">Select Pair:</span>
        {popularSymbols.map((item) => (
          <button
            key={item.symbol}
            onClick={() => setSelectedSymbol(item.symbol)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              selectedSymbol === item.symbol
                ? 'bg-accent-blue text-white'
                : 'bg-dark-700 text-dark-300 hover:bg-dark-600'
            }`}
          >
            <span>{item.icon}</span>
            <span>{item.name}</span>
          </button>
        ))}
      </div>

      {/* TradingView Chart */}
      <div
        ref={containerRef}
        style={{ height: `${height}px` }}
        className="w-full"
      />
    </div>
  )
}
