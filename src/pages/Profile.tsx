import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { Wallet, FileText, Rss, AlertCircle } from 'lucide-react'
import ArticleCard from '@/components/ArticleCard'
import WalletConnect from '@/components/WalletConnect'
import { useWallet } from '@/hooks/useWallet'
import type { ArticleMeta } from '@/store/articles'

interface AuthorInfo {
  address: string
  articleCount: number
  subscriberCount: number
  articles: ArticleMeta[]
}

interface SubscriptionInfo {
  subscriptions: string[]
}

export default function Profile() {
  const { isConnected, address, balance, shortAddress } = useWallet()
  const [authorInfo, setAuthorInfo] = useState<AuthorInfo | null>(null)
  const [subscriptionInfo, setSubscriptionInfo] = useState<SubscriptionInfo | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (!address) return
    setIsLoading(true)
    Promise.all([
      fetch(`/api/authors/${address}`).then((r) => r.json()).catch(() => null),
      fetch(`/api/subscriptions/${address}`).then((r) => r.json()).catch(() => null),
    ])
      .then(([author, sub]) => {
        if (author) setAuthorInfo(author)
        if (sub) setSubscriptionInfo(sub)
      })
      .finally(() => setIsLoading(false))
  }, [address])

  if (!isConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-16">
        <div className="glass-panel p-10 text-center max-w-md">
          <AlertCircle className="mx-auto mb-4 text-dblog-purple" size={48} />
          <h2 className="text-xl font-heading font-semibold text-white mb-3">
            Connect Your Wallet
          </h2>
          <p className="text-gray-400 mb-6">
            Connect your wallet to view your profile.
          </p>
          <WalletConnect />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-20 pb-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel p-6 mb-8"
        >
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-dblog-purple/20 border-2 border-dblog-purple/50 flex items-center justify-center">
              <Wallet className="text-dblog-purple" size={28} />
            </div>
            <div>
              <h1 className="text-xl font-heading font-bold text-white font-mono">
                {shortAddress}
              </h1>
              <div className="flex items-center gap-4 mt-1 text-sm">
                <span className="text-gray-400">
                  {parseFloat(balance).toFixed(4)} ETH
                </span>
                {authorInfo && (
                  <>
                    <span className="text-dblog-cyan">
                      {authorInfo.articleCount} articles
                    </span>
                    <span className="text-dblog-purple">
                      {authorInfo.subscriberCount} subscribers
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        <div className="mb-8">
          <h2 className="text-xl font-heading font-semibold text-dblog-cyan mb-4 flex items-center gap-2">
            <FileText size={20} />
            My Articles
          </h2>
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="glass-panel p-5 animate-pulse">
                  <div className="h-6 bg-white/5 rounded w-3/4 mb-3" />
                  <div className="h-4 bg-white/5 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : authorInfo?.articles && authorInfo.articles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {authorInfo.articles.map((article) => (
                <ArticleCard key={article.cid} article={article} />
              ))}
            </div>
          ) : (
            <div className="glass-panel p-8 text-center text-gray-500">
              You haven't published any articles yet.
            </div>
          )}
        </div>

        <div>
          <h2 className="text-xl font-heading font-semibold text-dblog-purple mb-4 flex items-center gap-2">
            <Rss size={20} />
            My Subscriptions
          </h2>
          {subscriptionInfo?.subscriptions && subscriptionInfo.subscriptions.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {subscriptionInfo.subscriptions.map((subAddr) => (
                <div
                  key={subAddr}
                  className="glass-panel p-4 flex items-center gap-3"
                >
                  <div className="w-8 h-8 rounded-full bg-dblog-purple/20 border border-dblog-purple/30 flex items-center justify-center">
                    <span className="text-xs font-mono text-dblog-purple">
                      {subAddr.slice(2, 4).toUpperCase()}
                    </span>
                  </div>
                  <span className="font-mono text-sm text-gray-300">
                    {subAddr.slice(0, 6)}...{subAddr.slice(-4)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-panel p-8 text-center text-gray-500">
              You haven't subscribed to any authors yet.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
