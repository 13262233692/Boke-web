import { useState } from 'react'
import { motion } from 'motion/react'
import { Upload, CheckCircle, Loader2, AlertCircle, Link as LinkIcon } from 'lucide-react'
import MarkdownEditor from '@/components/MarkdownEditor'
import WalletConnect from '@/components/WalletConnect'
import { useWallet } from '@/hooks/useWallet'
import { useIPFS } from '@/hooks/useIPFS'
import { useContract } from '@/hooks/useContract'

type PublishStep = 'editing' | 'uploading' | 'confirming' | 'done' | 'error'

export default function Publish() {
  const { isConnected } = useWallet()
  const { uploadContent } = useIPFS()
  const { publishArticle } = useContract()

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [tags, setTags] = useState('')
  const [step, setStep] = useState<PublishStep>('editing')
  const [publishedCid, setPublishedCid] = useState<string | null>(null)
  const [publishedTxHash, setPublishedTxHash] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState('')

  const handlePublish = async () => {
    if (!title.trim() || !content.trim()) return

    setStep('uploading')
    setErrorMsg('')

    try {
      const cid = await uploadContent(content)
      setPublishedCid(cid)

      setStep('confirming')
      const tagList = tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
      const hash = await publishArticle(cid, title, tagList)
      setPublishedTxHash(hash)

      setStep('done')
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Publish failed')
      setStep('error')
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
            You need to connect your wallet to publish articles on DeBlog.
          </p>
          <WalletConnect />
        </div>
      </div>
    )
  }

  if (step === 'done') {
    return (
      <div className="min-h-screen flex items-center justify-center pt-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-panel p-10 text-center max-w-lg"
        >
          <CheckCircle className="mx-auto mb-4 text-dblog-green" size={64} />
          <h2 className="text-2xl font-heading font-bold text-dblog-cyan mb-4">
            Article Published!
          </h2>
          <div className="space-y-3 text-left text-sm">
            <div className="glass-panel p-3">
              <span className="text-gray-400">CID: </span>
              <span className="font-mono text-dblog-green">{publishedCid}</span>
            </div>
            {publishedTxHash && (
              <div className="glass-panel p-3">
                <span className="text-gray-400">TX: </span>
                <a
                  href={`https://sepolia.etherscan.io/tx/${publishedTxHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-dblog-purple hover:text-dblog-cyan transition-colors underline"
                >
                  {publishedTxHash.slice(0, 10)}...{publishedTxHash.slice(-8)}
                </a>
              </div>
            )}
          </div>
          <div className="flex gap-3 mt-6 justify-center">
            <a
              href={`/article/${publishedCid}`}
              className="inline-flex items-center gap-2 px-6 py-2 rounded-lg border border-dblog-cyan/50 bg-dblog-cyan/10 text-dblog-cyan text-sm font-medium hover:neon-glow-cyan transition-all duration-300"
            >
              <LinkIcon size={16} /> View Article
            </a>
            <button
              onClick={() => {
                setStep('editing')
                setTitle('')
                setContent('')
                setTags('')
                setPublishedCid(null)
                setPublishedTxHash(null)
              }}
              className="px-6 py-2 rounded-lg border border-white/10 bg-white/5 text-gray-300 text-sm font-medium hover:bg-white/10 transition-all duration-300"
            >
              Write Another
            </button>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-20 pb-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-heading font-bold text-dblog-cyan">Publish Article</h1>
          <div className="flex items-center gap-3">
            {step === 'uploading' && (
              <div className="flex items-center gap-2 text-dblog-purple text-sm">
                <Loader2 className="animate-spin" size={16} />
                Uploading to IPFS...
              </div>
            )}
            {step === 'confirming' && (
              <div className="flex items-center gap-2 text-dblog-cyan text-sm">
                <Loader2 className="animate-spin" size={16} />
                Confirming on chain...
              </div>
            )}
          </div>
        </div>

        <div className="glass-panel p-6" style={{ minHeight: '70vh' }}>
          <MarkdownEditor
            content={content}
            title={title}
            tags={tags}
            onContentChange={setContent}
            onTitleChange={setTitle}
            onTagsChange={setTags}
          />
        </div>

        {step === 'error' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-3 rounded-lg border border-red-500/50 bg-red-500/10 text-red-400 text-sm"
          >
            {errorMsg}
          </motion.div>
        )}

        <div className="mt-6 flex justify-end">
          <button
            onClick={handlePublish}
            disabled={!title.trim() || !content.trim() || step !== 'editing'}
            className="inline-flex items-center gap-2 px-8 py-3 rounded-lg border-2 border-dblog-green/50 bg-dblog-green/10 text-dblog-green font-heading font-semibold text-lg transition-all duration-300 hover:neon-glow-green disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:shadow-none"
          >
            <Upload size={20} />
            Publish
          </button>
        </div>
      </div>
    </div>
  )
}
