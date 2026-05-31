import { useState } from 'react'
import { ethers } from 'ethers'
import { useWalletStore } from '@/store/wallet'
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '../../shared/contract'

export function useContract() {
  const [isLoading, setIsLoading] = useState(false)
  const [txHash, setTxHash] = useState<string | null>(null)
  const { address } = useWalletStore()

  const getContract = async () => {
    if (!window.ethereum) throw new Error('MetaMask is not installed')
    const provider = new ethers.BrowserProvider(window.ethereum)
    const signer = await provider.getSigner()
    return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer)
  }

  const publishArticle = async (cid: string, title: string, tags: string[]) => {
    setIsLoading(true)
    setTxHash(null)
    try {
      const contract = await getContract()
      const tx = await contract.publishArticle(cid, title, tags)
      setTxHash(tx.hash)
      await tx.wait()
      return tx.hash
    } finally {
      setIsLoading(false)
    }
  }

  const subscribe = async (author: string) => {
    setIsLoading(true)
    setTxHash(null)
    try {
      const contract = await getContract()
      const tx = await contract.subscribe(author)
      setTxHash(tx.hash)
      await tx.wait()
      return tx.hash
    } finally {
      setIsLoading(false)
    }
  }

  const unsubscribe = async (author: string) => {
    setIsLoading(true)
    setTxHash(null)
    try {
      const contract = await getContract()
      const tx = await contract.unsubscribe(author)
      setTxHash(tx.hash)
      await tx.wait()
      return tx.hash
    } finally {
      setIsLoading(false)
    }
  }

  const getArticle = async (id: number) => {
    if (!window.ethereum) throw new Error('MetaMask is not installed')
    const provider = new ethers.BrowserProvider(window.ethereum)
    const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider)
    return contract.getArticle(id)
  }

  const getAuthorArticles = async (authorAddress: string) => {
    if (!window.ethereum) throw new Error('MetaMask is not installed')
    const provider = new ethers.BrowserProvider(window.ethereum)
    const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider)
    return contract.getAuthorArticles(authorAddress)
  }

  return {
    publishArticle,
    subscribe,
    unsubscribe,
    getArticle,
    getAuthorArticles,
    isLoading,
    txHash,
    isConnected: !!address,
  }
}
