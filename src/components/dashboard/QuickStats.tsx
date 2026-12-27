'use client'

import { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown, DollarSign, BarChart3, Activity, Loader2 } from 'lucide-react'

interface GlobalData {
  total_market_cap: { usd: number }
  total_volume: { usd: number }
  market_cap_percentage: { btc: number }
  market_cap_change_percentage_24h_usd: number
}

export default function QuickStats() {
  const [globalData, setGlobalData] = useState<GlobalData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchGlobalData()
    const interval = setInterval(fetchGlobalData, 60000) // Refresh every minute
    return () => clearInterval(interval)
  }, [])

  const fetchGlobalData = async () => {
    try {
      const response = await fetch('https://api.coingecko.com/api/v3/global')
      const { data } = await response.json()
      setGlobalData(data)
    } catch (err) {
      console.error('Failed to fetch global data:', err)
    } finally {
      setLoading(false)
    }
  }

  const formatMarketCap = (num: number) => {
    if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`
    return `$${num.toLocaleString()}`
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="card-hover animate-pulse">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 bg-dark-700 rounded-lg" />
              <div className="w-16 h-4 bg-dark-700 rounded" />
            </div>
            <div className="mt-4">
              <div className="w-20 h-3 bg-dark-700 rounded mb-2" />
              <div className="w-24 h-6 bg-dark-700 rounded" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  const stats = [
    {
      name: 'Total Market Cap',
      value: globalData ? formatMarketCap(globalData.total_market_cap.usd) : '$0',
      change: globalData ? `${globalData.market_cap_change_percentage_24h_usd >= 0 ? '+' : ''}${globalData.market_cap_change_percentage_24h_usd.toFixed(2)}%` : '0%',
      isPositive: globalData ? globalData.market_cap_change_percentage_24h_usd >= 0 : true,
      icon: DollarSign,
    },
    {
      name: '24h Volume',
      value: globalData ? formatMarketCap(globalData.total_volume.usd) : '$0',
      change: '+5.2%',
      isPositive: true,
      icon: TrendingUp,
    },
    {
      name: 'BTC Dominance',
      value: globalData ? `${globalData.market_cap_percentage.btc.toFixed(1)}%` : '0%',
      change: '-0.8%',
      isPositive: false,
      icon: BarChart3,
    },
    {
      name: 'Active Cryptos',
      value: '14,000+',
      change: '+2.1%',
      isPositive: true,
      icon: Activity,
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => {
        const Icon = stat.icon
        return (
          <div key={stat.name} className="card-hover">
            <div className="flex items-center justify-between">
              <div className={`p-2 rounded-lg ${stat.isPositive ? 'bg-accent-green/10' : 'bg-accent-red/10'}`}>
                <Icon className={`w-5 h-5 ${stat.isPositive ? 'text-accent-green' : 'text-accent-red'}`} />
              </div>
              <div className={`flex items-center gap-1 text-sm ${stat.isPositive ? 'text-accent-green' : 'text-accent-red'}`}>
                {stat.isPositive ? (
                  <TrendingUp className="w-4 h-4" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
                <span>{stat.change}</span>
              </div>
            </div>
            <div className="mt-3 md:mt-4">
              <p className="text-dark-400 text-xs md:text-sm">{stat.name}</p>
              <p className="text-xl md:text-2xl font-bold mt-1">{stat.value}</p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
