import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { Copy, ExternalLink, UserPlus, Loader2 } from 'lucide-react'
import MarkdownViewer from '@/components/MarkdownViewer'
import { useArticlesStore } from '@/store/articles'
import { useWallet } from '@/hooks/useWallet'
import { useContract } from '@/hooks/useContract'

export default function Article() {
  const { cid } = useParams<{ cid: string }>()
  const { currentArticle, fetchArticle, isLoading } = useArticlesStore()
  const { isConnected, address } = useWallet()
  const { subscribe, isLoading: isSubscribing } = useContract()
  const [isSubscribed, setIsSubscribed] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (cid) fetchArticle(cid)
  }, [cid, fetchArticle])

  const handleSubscribe = async () => {
    if (!currentArticle) return
    try {
      await subscribe(currentArticle.author)
      setIsSubscribed(true)
    } catch (err) {
      console.error('Subscribe failed:', err)
    }
  }

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen pt-20 pb-10 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="glass-panel p-8 animate-pulse">
            <div className="h-10 bg-white/5 rounded w-3/4 mb-4" />
            <div className="h-4 bg-white/5 rounded w-1/2 mb-8" />
            <div className="space-y-3">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="h-4 bg-white/5 rounded w-full" />
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!currentArticle) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-heading text-gray-400">Article not found</h2>
          <p className="text-gray-500 mt-2">CID: {cid}</p>
        </div>
      </div>
    )
  }

  const shortAuthor = currentArticle.author
    ? `${currentArticle.author.slice(0, 6)}...${currentArticle.author.slice(-4)}`
    : 'Unknown'

  const isOwnArticle = address?.toLowerCase() === currentArticle.author?.toLowerCase()

  return (
    <div className="min-h-screen pt-20 pb-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-heading font-bold text-dblog-cyan mb-4">
              {currentArticle.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 mb-4">
              <span className="font-mono text-sm text-gray-400">{shortAuthor}</span>
              {currentArticle.timestamp && (
                <span className="text-sm text-gray-500">
                  {new Date(currentArticle.timestamp * 1000).toLocaleString('zh-CN')}
                </span>
              )}
              {isConnected && !isOwnArticle && (
                <button
                  onClick={handleSubscribe}
                  disabled={isSubscribing || isSubscribed}
                  className="inline-flex items-center gap-1 px-3 py-1 text-xs rounded-full border border-dblog-purple/50 bg-dblog-purple/10 text-dblog-purple hover:neon-glow-purple transition-all duration-300 disabled:opacity-50"
                >
                  {isSubscribing ? (
                    <Loader2 className="animate-spin" size={12} />
                  ) : (
                    <UserPlus size={12} />
                  )}
                  {isSubscribed ? 'Subscribed' : 'Subscribe'}
                </button>
              )}
            </div>

            {currentArticle.tags && currentArticle.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {currentArticle.tags.map((tag, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 text-xs rounded-full bg-dblog-purple/20 text-dblog-purple border border-dblog-purple/30"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3">
              <div className="glass-panel p-6 md:p-8">
                <MarkdownViewer content={currentArticle.content || ''} />
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="glass-panel p-4 space-y-4 sticky top-20">
                <h3 className="text-sm font-heading font-semibold text-dblog-cyan uppercase tracking-wider">
                  Chain Info
                </h3>

                <div>
                  <label className="text-xs text-gray-500">CID</label>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs font-mono text-dblog-green truncate">
                      {currentArticle.cid}
                    </span>
                    <button
                      onClick={() => handleCopy(currentArticle.cid)}
                      className="flex-shrink-0 text-gray-500 hover:text-dblog-cyan transition-colors"
                    >
                      <Copy size={12} />
                    </button>
                  </div>
                </div>

                {currentArticle.txHash && (
                  <div>
                    <label className="text-xs text-gray-500">Transaction</label>
                    <a
                      href={`https://sepolia.etherscan.io/tx/${currentArticle.txHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 mt-1 text-xs font-mono text-dblog-purple hover:text-dblog-cyan transition-colors underline"
                    >
                      {currentArticle.txHash.slice(0, 10)}...{currentArticle.txHash.slice(-8)}
                      <ExternalLink size={10} />
                    </a>
                  </div>
                )}

                {currentArticle.blockNumber > 0 && (
                  <div>
                    <label className="text-xs text-gray-500">Block</label>
                    <div className="text-xs font-mono text-gray-300 mt-1">
                      #{currentArticle.blockNumber}
                    </div>
                  </div>
                )}

                {copied && (
                  <div className="text-xs text-dblog-green animate-float-up">Copied!</div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
