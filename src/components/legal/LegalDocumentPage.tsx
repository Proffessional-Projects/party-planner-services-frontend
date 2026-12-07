import type { ReactNode } from 'react'

import Typography from '@/components/core/Typography'
import { cn } from '@/lib/utils'
import { buildGmailComposeUrl } from '@/module/common/utils/email'

type Block =
  | { type: 'h'; level: 1 | 2 | 3; text: string }
  | { type: 'hr' }
  | { type: 'blockquote'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'p'; text: string }

const normalize = (md: string) => md.replace(/\r\n/g, '\n')

const parseMarkdown = (md: string): Block[] => {
  const lines = normalize(md).split('\n')
  const blocks: Block[] = []
  let paragraph: string[] = []

  const flushParagraph = () => {
    const text = paragraph.join(' ').trim()
    if (text) blocks.push({ type: 'p', text })
    paragraph = []
  }

  for (let i = 0; i < lines.length; i += 1) {
    const raw = lines[i] ?? ''
    const line = raw.trim()

    if (!line) {
      flushParagraph()
      continue
    }

    if (line === '---') {
      flushParagraph()
      blocks.push({ type: 'hr' })
      continue
    }

    const headingMatch = /^(#{1,3})\s+(.*)$/.exec(line)
    if (headingMatch) {
      flushParagraph()
      const level = headingMatch[1].length as 1 | 2 | 3
      blocks.push({ type: 'h', level, text: headingMatch[2] })
      continue
    }

    if (line.startsWith('>')) {
      flushParagraph()
      const quoteLines: string[] = []
      let j = i
      while (j < lines.length && (lines[j] ?? '').trim().startsWith('>')) {
        quoteLines.push((lines[j] ?? '').trim().replace(/^>\s?/, ''))
        j += 1
      }
      blocks.push({ type: 'blockquote', text: quoteLines.join(' ') })
      i = j - 1
      continue
    }

    if (/^\d+\.\s+/.test(line)) {
      flushParagraph()
      const items: string[] = []
      let j = i
      while (j < lines.length && /^\d+\.\s+/.test((lines[j] ?? '').trim())) {
        items.push((lines[j] ?? '').trim().replace(/^\d+\.\s+/, ''))
        j += 1
      }
      blocks.push({ type: 'ol', items })
      i = j - 1
      continue
    }

    if (line.startsWith('- ')) {
      flushParagraph()
      const items: string[] = []
      let j = i
      while (j < lines.length && (lines[j] ?? '').trim().startsWith('- ')) {
        items.push((lines[j] ?? '').trim().slice(2))
        j += 1
      }
      blocks.push({ type: 'ul', items })
      i = j - 1
      continue
    }

    paragraph.push(line)
  }

  flushParagraph()
  return blocks
}

const renderInline = (text: string): ReactNode => {
  const emailRegex = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/g

  // Split by inline code first: `code`
  const codeParts = text.split(/`([^`]+)`/g)

  return codeParts.map((part, idx) => {
    const isCode = idx % 2 === 1
    if (isCode) {
      // Check if code content is an email address
      const emailMatch = part.match(
        /^[a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+$/
      )
      if (emailMatch) {
        const composeUrl = buildGmailComposeUrl({
          to: part,
          subject: '',
          body: ''
        })
        return (
          <a
            key={`code-email-${idx}`}
            href={composeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline underline-offset-2 hover:text-primary/80"
            onClick={(e) => {
              e.preventDefault()
              window.open(composeUrl, '_blank')
            }}
          >
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em]">
              {part}
            </code>
          </a>
        )
      }
      return (
        <code
          key={`code-${idx}`}
          className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em]"
        >
          {part}
        </code>
      )
    }

    // Handle email addresses - make them clickable
    const emailParts = part.split(emailRegex)

    const processedParts = emailParts.map((emailPart, eIdx) => {
      // Check if this part matches email pattern (odd indices after split are matches)
      const isEmail = eIdx % 2 === 1 && emailPart.includes('@')
      if (isEmail) {
        const composeUrl = buildGmailComposeUrl({
          to: emailPart,
          subject: '',
          body: ''
        })
        return (
          <a
            key={`email-${idx}-${eIdx}`}
            href={composeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline underline-offset-2 hover:text-primary/80"
            onClick={(e) => {
              e.preventDefault()
              window.open(composeUrl, '_blank')
            }}
          >
            {emailPart}
          </a>
        )
      }
      return emailPart
    })

    // Then handle **bold** on non-email parts
    const result: ReactNode[] = []
    processedParts.forEach((processedPart, pIdx) => {
      if (typeof processedPart === 'string') {
        const boldParts = processedPart
          .split(/(\*\*[^*]+\*\*)/g)
          .filter(Boolean)
        boldParts.forEach((bp, bIdx) => {
          const isBold = bp.startsWith('**') && bp.endsWith('**')
          if (!isBold) {
            result.push(<span key={`t-${idx}-${pIdx}-${bIdx}`}>{bp}</span>)
          } else {
            result.push(
              <strong key={`b-${idx}-${pIdx}-${bIdx}`}>
                {bp.slice(2, -2)}
              </strong>
            )
          }
        })
      } else {
        result.push(processedPart)
      }
    })

    return <>{result}</>
  })
}

interface LegalDocumentPageProps {
  markdown: string
  containerClassName?: string
}

export const LegalDocumentPage = ({
  markdown,
  containerClassName
}: LegalDocumentPageProps) => {
  const blocks = parseMarkdown(markdown)

  return (
    <main
      id="main-content"
      className={cn(
        'container mx-auto max-w-5xl px-4 py-10',
        containerClassName
      )}
    >
      {blocks.map((block, idx) => {
        if (block.type === 'hr') {
          return <div key={`hr-${idx}`} className="my-4 h-px bg-border" />
        }

        if (block.type === 'h') {
          if (block.level === 1) {
            return (
              <Typography
                key={`h1-${idx}`}
                variant="heading"
                className="mb-6 text-4xl font-bold tracking-tight text-foreground md:text-5xl"
              >
                {block.text}
              </Typography>
            )
          }
          if (block.level === 2) {
            return (
              <Typography
                key={`h2-${idx}`}
                variant="title"
                className="mt-5 text-foreground"
              >
                {block.text}
              </Typography>
            )
          }
          return (
            <Typography
              key={`h3-${idx}`}
              variant="subtitle"
              className="mt-6 text-foreground"
            >
              {block.text}
            </Typography>
          )
        }

        if (block.type === 'blockquote') {
          return (
            <div
              key={`q-${idx}`}
              className="my-6 rounded-lg border-l-4 border-primary bg-muted/40 p-4"
            >
              <Typography className="text-muted-foreground">
                {renderInline(block.text)}
              </Typography>
            </div>
          )
        }

        if (block.type === 'p') {
          return (
            <Typography
              key={`p-${idx}`}
              className="mt-4 leading-relaxed text-foreground/90"
            >
              {renderInline(block.text)}
            </Typography>
          )
        }

        if (block.type === 'ul') {
          return (
            <ul key={`ul-${idx}`} className="mt-4 space-y-2 pl-6">
              {block.items.map((item) => (
                <li key={item} className="list-disc text-foreground/90">
                  <Typography className="leading-relaxed">
                    {renderInline(item)}
                  </Typography>
                </li>
              ))}
            </ul>
          )
        }

        // ordered list
        return (
          <ol key={`ol-${idx}`} className="mt-4 space-y-2 pl-6">
            {block.items.map((item) => (
              <li key={item} className="list-decimal text-foreground/90">
                <Typography className="leading-relaxed">
                  {renderInline(item)}
                </Typography>
              </li>
            ))}
          </ol>
        )
      })}
    </main>
  )
}
