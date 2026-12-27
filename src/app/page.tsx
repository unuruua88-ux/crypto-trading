import CryptoTable from '@/components/dashboard/CryptoTable'
import MarketOverview from '@/components/dashboard/MarketOverview'
import TradingViewChart from '@/components/dashboard/TradingViewChart'
import QuickStats from '@/components/dashboard/QuickStats'

export default function Home() {
  return (
    <div className="space-y-4 md:space-y-6 animate-slide-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold gradient-text">Dashboard</h1>
          <p className="text-dark-400 text-sm md:text-base mt-1">Real-time cryptocurrency market overview</p>
        </div>
      </div>

      {/* Quick Stats */}
      <QuickStats />

      {/* TradingView Chart - Full Width */}
      <div className="hidden md:block">
        <TradingViewChart height={500} />
      </div>
      <div className="block md:hidden">
        <TradingViewChart height={300} />
      </div>

      {/* Market Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        <div className="lg:col-span-2 order-2 lg:order-1">
          <CryptoTable />
        </div>
        <div className="order-1 lg:order-2">
          <MarketOverview />
        </div>
      </div>
    </div>
  )
}
