import { useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import type { ArticleMeta } from '@/store/articles'

interface ArticleCardProps {
  article: ArticleMeta
}

export default function ArticleCard({ article }: ArticleCardProps) {
  const navigate = useNavigate()

  const shortAuthor = article.author
    ? `${article.author.slice(0, 6)}...${article.author.slice(-4)}`
    : 'Unknown'

  const shortCid = article.cid
    ? `${article.cid.slice(0, 8)}...${article.cid.slice(-6)}`
    : ''

  const date = article.timestamp
    ? new Date(article.timestamp * 1000).toLocaleDateString('zh-CN')
    : ''

  return (
    <motion.div
      whileHover={{ scale: 1.02, boxShadow: '0 0 20px rgba(0, 240, 255, 0.15)' }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      onClick={() => navigate(`/article/${article.cid}`)}
      className="glass-panel p-5 cursor-pointer transition-all duration-300 hover:border-dblog-cyan/30 group"
    >
      <h3 className="text-lg font-heading font-semibold text-dblog-cyan mb-2 group-hover:text-white transition-colors line-clamp-2">
        {article.title}
      </h3>

      <div className="flex items-center gap-3 text-sm text-gray-400 mb-3">
        <span className="font-mono">{shortAuthor}</span>
        {date && <span>· {date}</span>}
      </div>

      {article.tags && article.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {article.tags.map((tag, i) => (
            <span
              key={i}
              className="px-2 py-0.5 text-xs rounded-full bg-dblog-purple/20 text-dblog-purple border border-dblog-purple/30"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {shortCid && (
        <div className="text-xs font-mono text-dblog-green/70">
          CID: {shortCid}
        </div>
      )}
    </motion.div>
  )
}
