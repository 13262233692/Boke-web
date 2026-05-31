import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { Rss, Compass, UserPlus, UserMinus, Loader2, AlertCircle, Users } from 'lucide-react'
import ArticleCard from '@/components/ArticleCard'
import WalletConnect from '@/components/WalletConnect'
import { useWallet } from '@/hooks/useWallet'
import { useContract } from '@/hooks/useContract'
import type { ArticleMeta } from '@/store/articles'

type Tab = 'feed' | 'discover'

interface SubscriptionData {
  subscriptions: string[]
  feed: ArticleMeta[]
}

interface PopularAuthor {
  address: string
  articleCount: number
  subscriberCount: number
}

export default function Subscriptions() {
  const { isConnected, address } = useWallet()
  const { subscribe, unsubscribe } = useContract()
  const [activeTab, setActiveTab] = useState<Tab>('feed')
  const [subData, setSubData] = useState<SubscriptionData | null>(null)
  const [popularAuthors, setPopularAuthors] = useState<PopularAuthor[]>([])
  const [subscribingTo, setSubscribingTo] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (!address) return
    setIsLoading(true)
    fetch(`/api/subscriptions/${address}`)
      .then((r) => r.json())
      .then((data) => setSubData(data))
      .catch(() => {})
      .finally(() => setIsLoading(false))
  }, [address])

  useEffect(() => {
    if (!isConnected) return
    fetch('/api/stats')
      .then((r) => r.json())
      .then(() => {
        setPopularAuthors([])
      })
      .catch(() => {})
  }, [isConnected])

  const handleSubscribe = async (authorAddr: string) => {
    setSubscribingTo(authorAddr)
    try {
      await subscribe(authorAddr)
      setSubData((prev) =>
        prev
          ? { ...prev, subscriptions: [...prev.subscriptions, authorAddr] }
          : prev
      )
    } catch (err) {
      console.error('Subscribe failed:', err)
    } finally {
      setSubscribingTo(null)
    }
  }

  const handleUnsubscribe = async (authorAddr: string) => {
    setSubscribingTo(authorAddr)
    try {
      await unsubscribe(authorAddr)
      setSubData((prev) =>
        prev
          ? {
              ...prev,
              subscriptions: prev.subscriptions.filter((s) => s !== authorAddr),
            }
          : prev
      )
    } catch (err) {
      console.error('Unsubscribe failed:', err)
    } finally {
      setSubscribingTo(null)
    }
  }

  if (!isConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-16">
        <div className="glass-panel p-10 text-center max-w-md">
          <AlertCircle className="mx-auto mb-4 text-dblog-purple" size={48} />
          <h2 className="text-xl font-heading font-semibold text-white mb-3">
            Connect Your Wallet
          </h2>
          <p className="text-gray-400 mb-6">
            Connect your wallet to manage your subscriptions.
          </p>
          <WalletConnect />
        </div>
      </div>
    )
  }

  const subscribedSet = new Set(subData?.subscriptions || [])

  return (
    <div className="min-h-screen pt-20 pb-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-2xl font-heading font-bold text-dblog-cyan mb-6">
          Subscriptions
        </h1>

        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('feed')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
              activeTab === 'feed'
                ? 'bg-dblog-cyan/10 text-dblog-cyan border border-dblog-cyan/30'
                : 'text-gray-400 hover:text-white border border-transparent hover:border-white/10'
            }`}
          >
            <Rss size={16} /> Feed
          </button>
          <button
            onClick={() => setActiveTab('discover')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
              activeTab === 'discover'
                ? 'bg-dblog-purple/10 text-dblog-purple border border-dblog-purple/30'
                : 'text-gray-400 hover:text-white border border-transparent hover:border-white/10'
            }`}
          >
            <Compass size={16} /> Discover
          </button>
        </div>

        {activeTab === 'feed' && (
          <div>
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="glass-panel p-5 animate-pulse">
                    <div className="h-6 bg-white/5 rounded w-3/4 mb-3" />
                    <div className="h-4 bg-white/5 rounded w-1/2 mb-2" />
                    <div className="h-4 bg-white/5 rounded w-1/3" />
                  </div>
                ))}
              </div>
            ) : subData?.feed && subData.feed.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {subData.feed.map((article, i) => (
                  <motion.div
                    key={article.cid}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <ArticleCard article={article} />
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="glass-panel p-10 text-center text-gray-500">
                No articles from your subscriptions yet.
              </div>
            )}
          </div>
        )}

        {activeTab === 'discover' && (
          <div>
            {subscribedSet.size > 0 && (
              <div className="mb-8">
                <h3 className="text-lg font-heading font-semibold text-dblog-purple mb-4">
                  Your Subscriptions
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {Array.from(subscribedSet).map((subAddr) => (
                    <div
                      key={subAddr}
                      className="glass-panel p-4 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-dblog-purple/20 border border-dblog-purple/30 flex items-center justify-center">
                          <Users size={14} className="text-dblog-purple" />
                        </div>
                        <span className="font-mono text-sm text-gray-300">
                          {subAddr.slice(0, 6)}...{subAddr.slice(-4)}
                        </span>
                      </div>
                      <button
                        onClick={() => handleUnsubscribe(subAddr)}
                        disabled={subscribingTo === subAddr}
                        className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all duration-300 disabled:opacity-50"
                      >
                        {subscribingTo === subAddr ? (
                          <Loader2 className="animate-spin" size={10} />
                        ) : (
                          <UserMinus size={10} />
                        )}
                        Unsub
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h3 className="text-lg font-heading font-semibold text-dblog-cyan mb-4">
                Discover Authors
              </h3>
              {popularAuthors.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {popularAuthors
                    .filter((a) => !subscribedSet.has(a.address))
                    .map((author) => (
                      <div
                        key={author.address}
                        className="glass-panel p-4 flex items-center justify-between"
                      >
                        <div>
                          <div className="font-mono text-sm text-gray-300">
                            {author.address.slice(0, 6)}...{author.address.slice(-4)}
                          </div>
                          <div className="text-xs text-gray-500 mt-0.5">
                            {author.articleCount} articles · {author.subscriberCount} subscribers
                          </div>
                        </div>
                        <button
                          onClick={() => handleSubscribe(author.address)}
                          disabled={subscribingTo === author.address}
                          className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full border border-dblog-purple/50 bg-dblog-purple/10 text-dblog-purple hover:neon-glow-purple transition-all duration-300 disabled:opacity-50"
                        >
                          {subscribingTo === author.address ? (
                            <Loader2 className="animate-spin" size={10} />
                          ) : (
                            <UserPlus size={10} />
                          )}
                          Subscribe
                        </button>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="glass-panel p-10 text-center text-gray-500">
                  No authors to discover at the moment.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
