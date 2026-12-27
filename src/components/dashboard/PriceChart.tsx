'use client'

import { useState } from 'react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

// Sample data - will be replaced with real API data
const data = [
  { time: '00:00', price: 43200 },
  { time: '04:00', price: 43800 },
  { time: '08:00', price: 44100 },
  { time: '12:00', price: 43500 },
  { time: '16:00', price: 44500 },
  { time: '20:00', price: 45200 },
  { time: '24:00', price: 44800 },
]

const timeframes = ['1H', '4H', '1D', '1W', '1M']

export default function PriceChart() {
  const [selectedTimeframe, setSelectedTimeframe] = useState('1D')
  const [selectedCoin, setSelectedCoin] = useState('BTC')

  const priceChange = ((data[data.length - 1].price - data[0].price) / data[0].price) * 100
  const isPositive = priceChange >= 0

  return (
    <div className="card">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-accent-yellow rounded-full flex items-center justify-center text-dark-900 font-bold">
              ₿
            </div>
            <div>
              <h3 className="font-semibold text-lg">{selectedCoin}/USDT</h3>
              <p className="text-dark-400 text-sm">Bitcoin</p>
            </div>
          </div>
          <div className="ml-4">
            <p className="text-2xl font-bold">${data[data.length - 1].price.toLocaleString()}</p>
            <p className={`text-sm ${isPositive ? 'text-accent-green' : 'text-accent-red'}`}>
              {isPositive ? '+' : ''}{priceChange.toFixed(2)}% (24h)
            </p>
          </div>
        </div>

        {/* Timeframe Selector */}
        <div className="flex items-center gap-1 bg-dark-700 rounded-lg p-1">
          {timeframes.map((tf) => (
            <button
              key={tf}
              onClick={() => setSelectedTimeframe(tf)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                selectedTimeframe === tf
                  ? 'bg-accent-blue text-white'
                  : 'text-dark-400 hover:text-white'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor={isPositive ? '#00ff88' : '#ff4757'}
                  stopOpacity={0.3}
                />
                <stop
                  offset="95%"
                  stopColor={isPositive ? '#00ff88' : '#ff4757'}
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#30363d" />
            <XAxis
              dataKey="time"
              stroke="#6e7681"
              tick={{ fill: '#6e7681', fontSize: 12 }}
            />
            <YAxis
              stroke="#6e7681"
              tick={{ fill: '#6e7681', fontSize: 12 }}
              domain={['auto', 'auto']}
              tickFormatter={(value) => `$${(value / 1000).toFixed(1)}k`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#21262d',
                border: '1px solid #30363d',
                borderRadius: '8px',
              }}
              labelStyle={{ color: '#6e7681' }}
              itemStyle={{ color: '#fff' }}
              formatter={(value: number) => [`$${value.toLocaleString()}`, 'Price']}
            />
            <Area
              type="monotone"
              dataKey="price"
              stroke={isPositive ? '#00ff88' : '#ff4757'}
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorPrice)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
