'use client'

import { useState } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { Plus, TrendingUp, TrendingDown, DollarSign, Percent } from 'lucide-react'

const portfolioData = [
  { symbol: 'BTC', name: 'Bitcoin', amount: 0.5, avgPrice: 42000, currentPrice: 44500, color: '#F7931A' },
  { symbol: 'ETH', name: 'Ethereum', amount: 5, avgPrice: 2200, currentPrice: 2350, color: '#627EEA' },
  { symbol: 'SOL', name: 'Solana', amount: 50, avgPrice: 85, currentPrice: 98, color: '#00FFA3' },
  { symbol: 'LINK', name: 'Chainlink', amount: 100, avgPrice: 15, currentPrice: 18.5, color: '#2A5ADA' },
]

export default function PortfolioPage() {
  const [showAddModal, setShowAddModal] = useState(false)

  const totalValue = portfolioData.reduce(
    (acc, coin) => acc + coin.amount * coin.currentPrice,
    0
  )

  const totalCost = portfolioData.reduce(
    (acc, coin) => acc + coin.amount * coin.avgPrice,
    0
  )

  const totalPnL = totalValue - totalCost
  const totalPnLPercent = ((totalPnL / totalCost) * 100).toFixed(2)

  const pieData = portfolioData.map((coin) => ({
    name: coin.symbol,
    value: coin.amount * coin.currentPrice,
    color: coin.color,
  }))

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Portfolio</h1>
          <p className="text-dark-400 mt-1">Track your cryptocurrency holdings</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Asset
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-accent-blue/10 rounded-xl">
              <DollarSign className="w-6 h-6 text-accent-blue" />
            </div>
            <div>
              <p className="text-dark-400 text-sm">Total Value</p>
              <p className="text-2xl font-bold">${totalValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-xl ${totalPnL >= 0 ? 'bg-accent-green/10' : 'bg-accent-red/10'}`}>
              {totalPnL >= 0 ? (
                <TrendingUp className="w-6 h-6 text-accent-green" />
              ) : (
                <TrendingDown className="w-6 h-6 text-accent-red" />
              )}
            </div>
            <div>
              <p className="text-dark-400 text-sm">Total P&L</p>
              <p className={`text-2xl font-bold ${totalPnL >= 0 ? 'text-accent-green' : 'text-accent-red'}`}>
                {totalPnL >= 0 ? '+' : ''}${totalPnL.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-xl ${Number(totalPnLPercent) >= 0 ? 'bg-accent-green/10' : 'bg-accent-red/10'}`}>
              <Percent className="w-6 h-6 text-accent-purple" />
            </div>
            <div>
              <p className="text-dark-400 text-sm">Return</p>
              <p className={`text-2xl font-bold ${Number(totalPnLPercent) >= 0 ? 'text-accent-green' : 'text-accent-red'}`}>
                {Number(totalPnLPercent) >= 0 ? '+' : ''}{totalPnLPercent}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pie Chart */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Allocation</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#21262d',
                    border: '1px solid #30363d',
                    borderRadius: '8px',
                  }}
                  formatter={(value: number) => [`$${value.toLocaleString()}`, 'Value']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4">
            {pieData.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm text-dark-400">{item.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Holdings Table */}
        <div className="card lg:col-span-2">
          <h2 className="text-lg font-semibold mb-4">Holdings</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-600">
                  <th className="text-left py-3 px-4 text-dark-400 font-medium text-sm">Asset</th>
                  <th className="text-right py-3 px-4 text-dark-400 font-medium text-sm">Holdings</th>
                  <th className="text-right py-3 px-4 text-dark-400 font-medium text-sm">Avg Price</th>
                  <th className="text-right py-3 px-4 text-dark-400 font-medium text-sm">Current Price</th>
                  <th className="text-right py-3 px-4 text-dark-400 font-medium text-sm">Value</th>
                  <th className="text-right py-3 px-4 text-dark-400 font-medium text-sm">P&L</th>
                </tr>
              </thead>
              <tbody>
                {portfolioData.map((coin) => {
                  const value = coin.amount * coin.currentPrice
                  const cost = coin.amount * coin.avgPrice
                  const pnl = value - cost
                  const pnlPercent = ((pnl / cost) * 100).toFixed(2)

                  return (
                    <tr key={coin.symbol} className="border-b border-dark-600/50 hover:bg-dark-700/50">
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs"
                            style={{ backgroundColor: `${coin.color}20`, color: coin.color }}
                          >
                            {coin.symbol.slice(0, 2)}
                          </div>
                          <div>
                            <p className="font-medium">{coin.symbol}</p>
                            <p className="text-dark-400 text-sm">{coin.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-right font-medium">
                        {coin.amount} {coin.symbol}
                      </td>
                      <td className="py-4 px-4 text-right text-dark-400">
                        ${coin.avgPrice.toLocaleString()}
                      </td>
                      <td className="py-4 px-4 text-right font-medium">
                        ${coin.currentPrice.toLocaleString()}
                      </td>
                      <td className="py-4 px-4 text-right font-medium">
                        ${value.toLocaleString()}
                      </td>
                      <td className="py-4 px-4 text-right">
                        <div className={pnl >= 0 ? 'text-accent-green' : 'text-accent-red'}>
                          <p className="font-medium">{pnl >= 0 ? '+' : ''}${pnl.toLocaleString()}</p>
                          <p className="text-sm">{pnl >= 0 ? '+' : ''}{pnlPercent}%</p>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
