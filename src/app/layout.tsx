import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers/Providers'
import TradingViewTicker from '@/components/dashboard/TradingViewTicker'
import ClientLayout from '@/components/layout/ClientLayout'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'HelloCrypto Pro - AI-Powered Trading Platform',
  description: 'Modern cryptocurrency trading platform with AI chart analysis',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-dark-900 text-white`}>
        <Providers>
          {/* Live Price Ticker */}
          <TradingViewTicker />

          {/* Client Layout with Sidebar Toggle */}
          <ClientLayout>
            {children}
          </ClientLayout>
        </Providers>
      </body>
    </html>
  )
}
