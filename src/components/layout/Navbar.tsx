'use client'

import { useState } from 'react'
import { Search, Bell, Menu } from 'lucide-react'
import WalletButton from '@/components/wallet/WalletButton'
import AuthButton from '@/components/auth/AuthButton'

interface NavbarProps {
  onMenuClick?: () => void
}

export default function Navbar({ onMenuClick }: NavbarProps) {
  const [searchQuery, setSearchQuery] = useState('')

  return (
    <header className="h-16 bg-dark-800 border-b border-dark-600 flex items-center justify-between px-4 md:px-6">
      {/* Left Side - Menu & Search */}
      <div className="flex items-center gap-3 flex-1">
        {/* Mobile Menu Button */}
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 hover:bg-dark-700 rounded-lg transition-colors"
        >
          <Menu className="w-6 h-6 text-dark-400" />
        </button>

        {/* Search - Hidden on small mobile */}
        <div className="hidden sm:flex items-center flex-1 max-w-xl">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
            <input
              type="text"
              placeholder="Search coins, pairs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-dark w-full pl-10"
            />
          </div>
        </div>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-2 md:gap-4">
        {/* Mobile Search Button */}
        <button className="sm:hidden p-2 hover:bg-dark-700 rounded-lg transition-colors">
          <Search className="w-5 h-5 text-dark-400" />
        </button>

        {/* Market Status - Hidden on mobile */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-dark-700 rounded-lg">
          <span className="w-2 h-2 bg-accent-green rounded-full animate-pulse"></span>
          <span className="text-sm text-dark-400">Market Open</span>
        </div>

        {/* Notifications */}
        <button className="relative p-2 hover:bg-dark-700 rounded-lg transition-colors">
          <Bell className="w-5 h-5 text-dark-400" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-accent-red rounded-full"></span>
        </button>

        {/* Wallet Connect - Hidden on small mobile */}
        <div className="hidden sm:block">
          <WalletButton />
        </div>

        {/* Auth Button */}
        <AuthButton />
      </div>
    </header>
  )
}
