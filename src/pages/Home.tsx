import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { FileText, Users, Rss, ArrowRight } from 'lucide-react'
import ParticleBackground from '@/components/ParticleBackground'
import ArticleCard from '@/components/ArticleCard'
import WalletConnect from '@/components/WalletConnect'
import { useArticlesStore } from '@/store/articles'
import { useWallet } from '@/hooks/useWallet'

interface Stats {
  totalArticles: number
  totalAuthors: number
  totalSubscriptions: number
}

interface AuthorStats {
  address: string
  articleCount: number
  subscriberCount: number
}

export default function Home() {
  const { articles, fetchArticles, isLoading } = useArticlesStore()
  const { isConnected } = useWallet()
  const [stats, setStats] = useState<Stats>({ totalArticles: 0, totalAuthors: 0, totalSubscriptions: 0 })
  const [topAuthors, setTopAuthors] = useState<AuthorStats[]>([])

  useEffect(() => {
    fetchArticles(1, 10)
    fetch('/api/stats')
      .then((r) => r.json())
      .then((data) => setStats(data))
      .catch(() => {})
    fetch('/api/articles?limit=100')
      .then((r) => r.json())
      .then((data) => {
        if (data.articles) {
          const authorMap = new Map<string, { address: string; articleCount: number; subscriberCount: number }>()
          for (const a of data.articles as { author: string }[]) {
            const existing = authorMap.get(a.author) || { address: a.author, articleCount: 0, subscriberCount: 0 }
            existing.articleCount++
            authorMap.set(a.author, existing)
          }
          setTopAuthors(Array.from(authorMap.values()).sort((a, b) => b.articleCount - a.articleCount).slice(0, 10))
        }
      })
      .catch(() => {})
  }, [fetchArticles])

  const statCards = [
    { label: 'Total Articles', value: stats.totalArticles, icon: FileText, color: 'text-dblog-cyan' },
    { label: 'Total Authors', value: stats.totalAuthors, icon: Users, color: 'text-dblog-purple' },
    { label: 'Subscriptions', value: stats.totalSubscriptions, icon: Rss, color: 'text-dblog-green' },
  ]

  return (
    <div className="relative min-h-screen">
      <ParticleBackground />

      <section className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-5xl md:text-7xl font-heading font-bold mb-6"
          style={{ textShadow: '0 0 30px rgba(0, 240, 255, 0.3)' }}
        >
          <span className="text-dblog-cyan">去中心化博客平台</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-xl md:text-2xl text-gray-400 mb-10 max-w-2xl"
        >
          基于 IPFS + 以太坊的内容发布系统
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          {isConnected ? (
            <a
              href="/publish"
              className="inline-flex items-center gap-2 px-8 py-3 rounded-lg border-2 border-dblog-green/50 bg-dblog-green/10 text-dblog-green font-heading font-semibold text-lg transition-all duration-300 hover:neon-glow-green"
            >
              Start Writing <ArrowRight size={20} />
            </a>
          ) : (
            <WalletConnect />
          )}
        </motion.div>
      </section>

      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {statCards.map((stat, i) => {
            const Icon = stat.icon
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-panel p-6 text-center"
              >
                <Icon className={`mx-auto mb-3 ${stat.color}`} size={32} />
                <div className="text-3xl font-heading font-bold text-white mb-1">{stat.value}</div>
                <div className="text-sm text-gray-400">{stat.label}</div>
              </motion.div>
            )
          })}
        </div>

        <div className="mb-16">
          <h2 className="text-2xl font-heading font-semibold text-dblog-cyan mb-6">
            Latest Articles
          </h2>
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
          ) : articles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {articles.map((article, i) => (
                <motion.div
                  key={article.cid}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                >
                  <ArticleCard article={article} />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="glass-panel p-10 text-center text-gray-500">
              No articles yet. Be the first to publish!
            </div>
          )}
        </div>

        {topAuthors.length > 0 && (
          <div>
            <h2 className="text-2xl font-heading font-semibold text-dblog-cyan mb-6">
              Top Authors
            </h2>
            <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
              {topAuthors.map((author, i) => (
                <motion.div
                  key={author.address}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  className="glass-panel p-4 min-w-[200px] flex-shrink-0 text-center"
                >
                  <div className="w-12 h-12 rounded-full bg-dblog-purple/20 border border-dblog-purple/30 mx-auto mb-2 flex items-center justify-center">
                    <Users size={20} className="text-dblog-purple" />
                  </div>
                  <div className="font-mono text-sm text-gray-300">
                    {author.address.slice(0, 6)}...{author.address.slice(-4)}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {author.articleCount} articles
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
