'use client'

import { useState, useEffect } from 'react'
import { Star, TrendingUp, TrendingDown, ArrowUpDown, Loader2 } from 'lucide-react'

interface CryptoData {
  id: string
  symbol: string
  name: string
  image: string
  current_price: number
  price_change_percentage_24h: number
  price_change_percentage_7d_in_currency: number
  market_cap: number
  total_volume: number
}

const formatNumber = (num: number) => {
  if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`
  return `$${num.toLocaleString()}`
}

export default function CryptoTable() {
  const [cryptoData, setCryptoData] = useState<CryptoData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<string>('market_cap')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [watchlist, setWatchlist] = useState<string[]>(['bitcoin', 'ethereum'])
  const [filter, setFilter] = useState<'all' | 'watchlist' | 'gainers' | 'losers'>('all')

  useEffect(() => {
    fetchCryptoData()
    const interval = setInterval(fetchCryptoData, 30000) // Refresh every 30 seconds
    return () => clearInterval(interval)
  }, [])

  const fetchCryptoData = async () => {
    try {
      // Use our server-side API route to avoid CORS and rate limits
      const response = await fetch('/api/crypto')
      if (!response.ok) throw new Error('Failed to fetch data')
      const data = await response.json()
      setCryptoData(data)
      setError(null)
    } catch (err) {
      setError('Failed to fetch crypto data')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(column)
      setSortOrder('desc')
    }
  }

  const toggleWatchlist = (id: string) => {
    setWatchlist(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    )
  }

  const getFilteredData = () => {
    let filtered = [...cryptoData]

    switch (filter) {
      case 'watchlist':
        filtered = filtered.filter(c => watchlist.includes(c.id))
        break
      case 'gainers':
        filtered = filtered.filter(c => c.price_change_percentage_24h > 0)
        break
      case 'losers':
        filtered = filtered.filter(c => c.price_change_percentage_24h < 0)
        break
    }

    return filtered.sort((a, b) => {
      const aVal = a[sortBy as keyof CryptoData] as number
      const bVal = b[sortBy as keyof CryptoData] as number
      return sortOrder === 'asc' ? aVal - bVal : bVal - aVal
    })
  }

  if (loading) {
    return (
      <div className="card flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-accent-blue" />
        <span className="ml-2 text-dark-400">Loading market data...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="card flex items-center justify-center h-64">
        <p className="text-accent-red">{error}</p>
        <button onClick={fetchCryptoData} className="ml-4 btn-primary">
          Retry
        </button>
      </div>
    )
  }

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-lg">Market Overview</h3>
        <div className="flex items-center gap-2">
          {(['all', 'watchlist', 'gainers', 'losers'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors capitalize ${
                filter === f
                  ? 'bg-accent-blue/10 text-accent-blue'
                  : 'text-dark-400 hover:bg-dark-700'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-dark-600">
              <th className="text-left py-3 px-4 text-dark-400 font-medium text-sm">
                <span className="sr-only">Watchlist</span>
              </th>
              <th className="text-left py-3 px-4 text-dark-400 font-medium text-sm">#</th>
              <th className="text-left py-3 px-4 text-dark-400 font-medium text-sm">Name</th>
              <th
                className="text-right py-3 px-4 text-dark-400 font-medium text-sm cursor-pointer hover:text-white"
                onClick={() => handleSort('current_price')}
              >
                <div className="flex items-center justify-end gap-1">
                  Price
                  <ArrowUpDown className="w-4 h-4" />
                </div>
              </th>
              <th
                className="text-right py-3 px-4 text-dark-400 font-medium text-sm cursor-pointer hover:text-white"
                onClick={() => handleSort('price_change_percentage_24h')}
              >
                <div className="flex items-center justify-end gap-1">
                  24h %
                  <ArrowUpDown className="w-4 h-4" />
                </div>
              </th>
              <th
                className="text-right py-3 px-4 text-dark-400 font-medium text-sm cursor-pointer hover:text-white"
                onClick={() => handleSort('price_change_percentage_7d_in_currency')}
              >
                <div className="flex items-center justify-end gap-1">
                  7d %
                  <ArrowUpDown className="w-4 h-4" />
                </div>
              </th>
              <th
                className="text-right py-3 px-4 text-dark-400 font-medium text-sm cursor-pointer hover:text-white"
                onClick={() => handleSort('market_cap')}
              >
                <div className="flex items-center justify-end gap-1">
                  Market Cap
                  <ArrowUpDown className="w-4 h-4" />
                </div>
              </th>
              <th className="text-right py-3 px-4 text-dark-400 font-medium text-sm">
                Volume (24h)
              </th>
              <th className="text-right py-3 px-4 text-dark-400 font-medium text-sm">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {getFilteredData().map((crypto, index) => (
              <tr
                key={crypto.id}
                className="border-b border-dark-600/50 hover:bg-dark-700/50 transition-colors"
              >
                <td className="py-4 px-4">
                  <button
                    onClick={() => toggleWatchlist(crypto.id)}
                    className="text-dark-400 hover:text-accent-yellow transition-colors"
                  >
                    <Star
                      className={`w-4 h-4 ${watchlist.includes(crypto.id) ? 'fill-accent-yellow text-accent-yellow' : ''}`}
                    />
                  </button>
                </td>
                <td className="py-4 px-4 text-dark-400">{index + 1}</td>
                <td className="py-4 px-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={crypto.image}
                      alt={crypto.name}
                      className="w-8 h-8 rounded-full"
                    />
                    <div>
                      <p className="font-medium">{crypto.name}</p>
                      <p className="text-dark-400 text-sm uppercase">{crypto.symbol}</p>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-4 text-right font-medium">
                  ${crypto.current_price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
                </td>
                <td className="py-4 px-4 text-right">
                  <div className={`flex items-center justify-end gap-1 ${crypto.price_change_percentage_24h >= 0 ? 'text-accent-green' : 'text-accent-red'}`}>
                    {crypto.price_change_percentage_24h >= 0 ? (
                      <TrendingUp className="w-4 h-4" />
                    ) : (
                      <TrendingDown className="w-4 h-4" />
                    )}
                    <span>{crypto.price_change_percentage_24h?.toFixed(2) || '0.00'}%</span>
                  </div>
                </td>
                <td className="py-4 px-4 text-right">
                  <span className={crypto.price_change_percentage_7d_in_currency >= 0 ? 'text-accent-green' : 'text-accent-red'}>
                    {crypto.price_change_percentage_7d_in_currency?.toFixed(2) || '0.00'}%
                  </span>
                </td>
                <td className="py-4 px-4 text-right text-dark-400">
                  {formatNumber(crypto.market_cap)}
                </td>
                <td className="py-4 px-4 text-right text-dark-400">
                  {formatNumber(crypto.total_volume)}
                </td>
                <td className="py-4 px-4 text-right">
                  <button className="px-3 py-1.5 bg-accent-blue/10 text-accent-blue rounded-lg text-sm font-medium hover:bg-accent-blue/20 transition-colors">
                    Trade
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
