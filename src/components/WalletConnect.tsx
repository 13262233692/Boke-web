import { Wallet } from 'lucide-react'
import { useWallet } from '@/hooks/useWallet'

export default function WalletConnect() {
  const { isConnected, shortAddress, connect, balance, isConnecting } = useWallet()

  const handleConnect = async () => {
    try {
      await connect()
    } catch (err) {
      console.error('Failed to connect wallet:', err)
    }
  }

  if (isConnected) {
    return (
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg border border-dblog-purple/50 bg-dblog-purple/10 transition-all duration-300 hover:neon-glow-purple">
          <div className="w-2 h-2 rounded-full bg-dblog-green animate-pulse" />
          <span className="text-sm font-mono text-dblog-purple">{shortAddress}</span>
        </div>
        <span className="text-xs text-gray-400 font-mono">
          {parseFloat(balance).toFixed(4)} ETH
        </span>
      </div>
    )
  }

  return (
    <button
      onClick={handleConnect}
      disabled={isConnecting}
      className="flex items-center gap-2 px-4 py-2 rounded-lg border border-dblog-purple/50 bg-dblog-purple/10 text-dblog-purple text-sm font-medium transition-all duration-300 hover:neon-glow-purple hover:bg-dblog-purple/20 disabled:opacity-50"
    >
      <Wallet size={16} />
      <span>{isConnecting ? 'Connecting...' : 'Connect Wallet'}</span>
    </button>
  )
}
