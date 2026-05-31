import { useWalletStore } from '@/store/wallet'

export function useWallet() {
  const walletStore = useWalletStore()

  const shortAddress = walletStore.address
    ? `${walletStore.address.slice(0, 6)}...${walletStore.address.slice(-4)}`
    : ''

  return {
    ...walletStore,
    shortAddress,
  }
}
