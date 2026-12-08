"use client"

import ReactMarkdown, { type Components } from "react-markdown"
import remarkMath from "remark-math"
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter"
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism"
import { renderBlockTex, renderTex } from "@/components/assessment/math-text"

interface MarkdownRendererProps {
  content: string
}

// Besides ordinary Markdown, notes support:
// - $…$ for an equation in a sentence and a $$ … $$ block for one on its own line (LaTeX, via KaTeX);
// - a ~~~answer (or ```answer) block, shown folded under "Show answer", for worked answers to exercises.

function classesOf(node: unknown): string[] {
  const className = (node as { properties?: { className?: unknown } } | undefined)?.properties?.className
  if (Array.isArray(className)) return className.map(String)
  return typeof className === "string" ? className.split(" ") : []
}

const components: Components = {
  h1: ({ children }) => <h1 className="text-3xl font-bold mt-8 mb-4 text-foreground">{children}</h1>,
  h2: ({ children }) => <h2 className="text-2xl font-bold mt-6 mb-3 text-foreground">{children}</h2>,
  h3: ({ children }) => <h3 className="text-xl font-semibold mt-4 mb-2 text-foreground">{children}</h3>,
  p: ({ children }) => <p className="my-4 leading-relaxed text-foreground">{children}</p>,
  ul: ({ children }) => <ul className="my-4 ml-6 list-disc space-y-2">{children}</ul>,
  ol: ({ children }) => <ol className="my-4 ml-6 list-decimal space-y-2">{children}</ol>,
  li: ({ children }) => <li className="leading-relaxed text-foreground">{children}</li>,
  strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
  em: ({ children }) => <em className="italic text-foreground">{children}</em>,
  blockquote: ({ children }) => (
    <blockquote className="border-l-4 border-primary pl-4 my-4 italic text-muted-foreground">{children}</blockquote>
  ),
  // Display equations and answer blocks arrive as <pre><code>; they draw their own container.
  pre: ({ node, children }) => {
    const code = node?.children.find((child) => child.type === "element")
    const classes = classesOf(code)
    if (classes.includes("math-display") || classes.includes("language-answer")) return <>{children}</>
    return <pre>{children}</pre>
  },
  code: ({ node: _node, className, children, ...props }) => {
    const classes = (className ?? "").split(" ")
    const text = String(children).replace(/\n$/, "")
    if (classes.includes("math-inline")) {
      return <span dangerouslySetInnerHTML={{ __html: renderTex(text) }} />
    }
    if (classes.includes("math-display")) {
      return (
        <div
          className="note-math-display my-4 overflow-x-auto overflow-y-hidden"
          dangerouslySetInnerHTML={{ __html: renderBlockTex(text) }}
        />
      )
    }
    if (classes.includes("language-answer")) return <AnswerBlock content={text} />
    const match = /language-(\w+)/.exec(className || "")
    return match ? (
      <SyntaxHighlighter style={oneDark} language={match[1]} PreTag="div" className="rounded-lg my-4">
        {text}
      </SyntaxHighlighter>
    ) : (
      <code className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono text-foreground border" {...props}>
        {children}
      </code>
    )
  },
  // Links to other sites (such as videos) open in a new tab, so the note stays open.
  a: ({ children, href }) => {
    const external = /^https?:\/\//.test(href ?? "")
    return (
      <a
        href={href}
        className="text-primary hover:underline font-medium"
        {...(external && { target: "_blank", rel: "noopener noreferrer" })}
      >
        {children}
      </a>
    )
  },
  hr: () => <hr className="my-8 border-border" />,
}

function Markdown({ content }: { content: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkMath]} components={components}>
      {content}
    </ReactMarkdown>
  )
}

function AnswerBlock({ content }: { content: string }) {
  return (
    <details className="my-4 rounded-lg border bg-muted/40 px-4 py-2">
      <summary className="cursor-pointer select-none py-1 font-medium text-primary">Show answer</summary>
      <div className="border-t mt-2">
        <Markdown content={content} />
      </div>
    </details>
  )
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  return (
    <div className="prose prose-slate max-w-none">
      <Markdown content={content} />
    </div>
  )
}
