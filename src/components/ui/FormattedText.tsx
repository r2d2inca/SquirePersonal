import ReactMarkdown from 'react-markdown'

interface FormattedTextProps {
  content: string
  className?: string
}

/**
 * Plain text that also understands light Markdown (**bold**, _italic_, lists), for short
 * player-written descriptions. Unlike a full Markdown block it keeps single line breaks,
 * so text written before formatting was supported looks the same as it always did.
 */
export function FormattedText({ content, className = '' }: FormattedTextProps) {
  if (!content) return null
  // Markdown folds a lone newline into a space; two trailing spaces make it a line break.
  const withBreaks = content.replace(/([^\n])\n(?!\n)/g, '$1  \n')

  return (
    <div className={`space-y-1.5 break-words ${className}`}>
      <ReactMarkdown
        components={{
          p: ({ children }) => <p>{children}</p>,
          strong: ({ children }) => <strong className="font-bold text-ink-900">{children}</strong>,
          ul: ({ children }) => <ul className="list-disc pl-4 space-y-0.5">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal pl-4 space-y-0.5">{children}</ol>,
          h1: ({ children }) => <p className="font-display text-ink-900">{children}</p>,
          h2: ({ children }) => <p className="font-display text-ink-900">{children}</p>,
          h3: ({ children }) => <p className="font-display text-ink-900">{children}</p>,
          a: ({ children, href }) => <a href={href} target="_blank" rel="noreferrer" className="underline text-gold-600">{children}</a>,
        }}
      >
        {withBreaks}
      </ReactMarkdown>
    </div>
  )
}
