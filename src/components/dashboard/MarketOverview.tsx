'use client'

import { TrendingUp, TrendingDown } from 'lucide-react'

const topMovers = [
  { symbol: 'SOL', name: 'Solana', price: 98.45, change: 15.2, isPositive: true },
  { symbol: 'AVAX', name: 'Avalanche', price: 35.67, change: 12.8, isPositive: true },
  { symbol: 'LINK', name: 'Chainlink', price: 18.92, change: 8.5, isPositive: true },
  { symbol: 'DOGE', name: 'Dogecoin', price: 0.082, change: -5.3, isPositive: false },
  { symbol: 'XRP', name: 'Ripple', price: 0.54, change: -3.2, isPositive: false },
]

export default function MarketOverview() {
  return (
    <div className="card h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-lg">Top Movers</h3>
        <button className="text-accent-blue text-sm hover:underline">View All</button>
      </div>

      <div className="space-y-4">
        {topMovers.map((coin) => (
          <div
            key={coin.symbol}
            className="flex items-center justify-between p-3 bg-dark-700 rounded-lg hover:bg-dark-600 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-dark-600 rounded-full flex items-center justify-center font-bold text-sm">
                {coin.symbol.slice(0, 2)}
              </div>
              <div>
                <p className="font-medium">{coin.symbol}</p>
                <p className="text-dark-400 text-sm">{coin.name}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-medium">${coin.price.toLocaleString()}</p>
              <div className={`flex items-center justify-end gap-1 text-sm ${coin.isPositive ? 'text-accent-green' : 'text-accent-red'}`}>
                {coin.isPositive ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                <span>{coin.isPositive ? '+' : ''}{coin.change}%</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
