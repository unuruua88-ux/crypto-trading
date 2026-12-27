'use client'

import { useState } from 'react'
import { Wallet, ExternalLink, Copy, LogOut, Check } from 'lucide-react'

export default function WalletButton() {
  const [isConnected, setIsConnected] = useState(false)
  const [address, setAddress] = useState('')
  const [showDropdown, setShowDropdown] = useState(false)
  const [copied, setCopied] = useState(false)

  const connectWallet = async () => {
    // Check if MetaMask is installed
    if (typeof window !== 'undefined' && window.ethereum) {
      try {
        const accounts = await window.ethereum.request({
          method: 'eth_requestAccounts',
        }) as string[]
        if (accounts && accounts.length > 0) {
          setAddress(accounts[0])
          setIsConnected(true)
        }
      } catch (error) {
        console.error('Failed to connect wallet:', error)
      }
    } else {
      alert('Please install MetaMask to connect your wallet')
    }
  }

  const disconnectWallet = () => {
    setIsConnected(false)
    setAddress('')
    setShowDropdown(false)
  }

  const copyAddress = () => {
    navigator.clipboard.writeText(address)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`
  }

  if (!isConnected) {
    return (
      <button
        onClick={connectWallet}
        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-accent-green to-accent-blue text-dark-900 font-semibold rounded-lg hover:opacity-90 transition-opacity"
      >
        <Wallet className="w-4 h-4" />
        <span>Connect Wallet</span>
      </button>
    )
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="flex items-center gap-2 px-4 py-2 bg-dark-700 border border-dark-600 rounded-lg hover:border-dark-500 transition-colors"
      >
        <div className="w-2 h-2 bg-accent-green rounded-full"></div>
        <span className="font-medium">{formatAddress(address)}</span>
      </button>

      {showDropdown && (
        <div className="absolute right-0 mt-2 w-64 bg-dark-800 border border-dark-600 rounded-xl shadow-xl z-50">
          <div className="p-4 border-b border-dark-600">
            <p className="text-sm text-dark-400">Connected Wallet</p>
            <p className="font-mono text-sm mt-1 break-all">{address}</p>
          </div>
          <div className="p-2">
            <button
              onClick={copyAddress}
              className="w-full flex items-center gap-3 px-3 py-2 hover:bg-dark-700 rounded-lg transition-colors"
            >
              {copied ? (
                <Check className="w-4 h-4 text-accent-green" />
              ) : (
                <Copy className="w-4 h-4 text-dark-400" />
              )}
              <span>{copied ? 'Copied!' : 'Copy Address'}</span>
            </button>
            <a
              href={`https://etherscan.io/address/${address}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center gap-3 px-3 py-2 hover:bg-dark-700 rounded-lg transition-colors"
            >
              <ExternalLink className="w-4 h-4 text-dark-400" />
              <span>View on Etherscan</span>
            </a>
            <button
              onClick={disconnectWallet}
              className="w-full flex items-center gap-3 px-3 py-2 hover:bg-dark-700 rounded-lg transition-colors text-accent-red"
            >
              <LogOut className="w-4 h-4" />
              <span>Disconnect</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// TypeScript declaration for window.ethereum
declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>
      on: (event: string, callback: (params: unknown) => void) => void
      removeListener: (event: string, callback: (params: unknown) => void) => void
    }
  }
}
