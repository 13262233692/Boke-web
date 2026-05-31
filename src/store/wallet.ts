import { create } from 'zustand'
import { ethers } from 'ethers'

interface WalletState {
  address: string | null
  chainId: number | null
  isConnected: boolean
  balance: string
  isConnecting: boolean
  connect: () => Promise<void>
  disconnect: () => void
  updateBalance: () => Promise<void>
  setChainId: (chainId: number) => void
}

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>
      on: (event: string, callback: (...args: unknown[]) => void) => void
      removeListener: (event: string, callback: (...args: unknown[]) => void) => void
    }
  }
}

const handleAccountsChanged = (accounts: unknown[]) => {
  const state = useWalletStore.getState()
  if (accounts.length === 0) {
    state.disconnect()
  } else {
    useWalletStore.setState({ address: accounts[0] as string })
    state.updateBalance()
  }
}

const handleChainChanged = (chainId: unknown) => {
  const id = typeof chainId === 'string' ? parseInt(chainId, 16) : (chainId as number)
  useWalletStore.setState({ chainId: id })
}

export const useWalletStore = create<WalletState>((set, get) => ({
  address: null,
  chainId: null,
  isConnected: false,
  balance: '0',
  isConnecting: false,

  connect: async () => {
    if (!window.ethereum) {
      throw new Error('MetaMask is not installed')
    }
    set({ isConnecting: true })
    try {
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      }) as string[]

      if (accounts.length === 0) {
        throw new Error('No accounts found')
      }

      const chainIdHex = await window.ethereum.request({
        method: 'eth_chainId',
      }) as string
      const chainId = parseInt(chainIdHex, 16)

      const provider = new ethers.BrowserProvider(window.ethereum)
      const balance = await provider.getBalance(accounts[0])
      const balanceInEth = ethers.formatEther(balance)

      set({
        address: accounts[0],
        chainId,
        isConnected: true,
        balance: balanceInEth,
        isConnecting: false,
      })

      window.ethereum.on('accountsChanged', handleAccountsChanged as (...args: unknown[]) => void)
      window.ethereum.on('chainChanged', handleChainChanged as (...args: unknown[]) => void)
    } catch (error) {
      set({ isConnecting: false })
      throw error
    }
  },

  disconnect: () => {
    if (window.ethereum) {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged as (...args: unknown[]) => void)
      window.ethereum.removeListener('chainChanged', handleChainChanged as (...args: unknown[]) => void)
    }
    set({
      address: null,
      chainId: null,
      isConnected: false,
      balance: '0',
    })
  },

  updateBalance: async () => {
    const { address } = get()
    if (!address || !window.ethereum) return
    try {
      const provider = new ethers.BrowserProvider(window.ethereum)
      const balance = await provider.getBalance(address)
      set({ balance: ethers.formatEther(balance) })
    } catch {
      // ignore balance update errors
    }
  },

  setChainId: (chainId: number) => {
    set({ chainId })
  },
}))
