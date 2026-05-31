import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'

interface MarkdownEditorProps {
  content: string
  title: string
  tags: string
  onContentChange: (value: string) => void
  onTitleChange: (value: string) => void
  onTagsChange: (value: string) => void
}

export default function MarkdownEditor({
  content,
  title,
  tags,
  onContentChange,
  onTitleChange,
  onTagsChange,
}: MarkdownEditorProps) {
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0
  const charCount = content.length

  const tagList = tags
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)

  return (
    <div className="flex flex-col h-full">
      <div className="mb-4">
        <input
          type="text"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="Article Title..."
          className="w-full bg-transparent text-2xl font-heading font-semibold text-dblog-cyan placeholder-gray-600 border-b-2 border-dblog-purple/30 focus:border-dblog-cyan focus:neon-glow-cyan outline-none pb-2 transition-all duration-300"
        />
      </div>

      <div className="mb-4">
        <input
          type="text"
          value={tags}
          onChange={(e) => onTagsChange(e.target.value)}
          placeholder="Tags (comma separated)..."
          className="w-full bg-transparent text-sm text-gray-300 placeholder-gray-600 border border-white/10 rounded-lg px-3 py-2 focus:border-dblog-purple focus:neon-glow-purple outline-none transition-all duration-300"
        />
        {tagList.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {tagList.map((tag, i) => (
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

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4 min-h-0">
        <div className="flex flex-col min-h-0">
          <div className="text-xs text-gray-500 mb-1 font-heading uppercase tracking-wider">
            Editor
          </div>
          <textarea
            value={content}
            onChange={(e) => onContentChange(e.target.value)}
            placeholder="Write your article in Markdown..."
            className="flex-1 w-full bg-[#0d1117] text-gray-300 border border-white/10 rounded-lg p-4 font-mono text-sm resize-none focus:border-dblog-cyan/50 outline-none transition-all duration-300 custom-scrollbar"
            spellCheck={false}
          />
        </div>

        <div className="flex flex-col min-h-0">
          <div className="text-xs text-gray-500 mb-1 font-heading uppercase tracking-wider">
            Preview
          </div>
          <div className="flex-1 bg-[#0d1117] border border-white/10 rounded-lg p-4 overflow-y-auto custom-scrollbar">
            <div className="markdown-body">
              <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
                {content || '*Start writing...*'}
              </ReactMarkdown>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
        <span>{wordCount} words</span>
        <span>{charCount} characters</span>
      </div>
    </div>
  )
}
