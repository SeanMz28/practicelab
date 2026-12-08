import type React from "react"
import katex from "katex"
import "katex/dist/katex.min.css"

// Question text is plain text with two kinds of maths markup:
//
// - $…$ holds LaTeX, typeset with KaTeX. This is what the tutor equation editor inserts. The rules
//   follow Pandoc so prices stay plain: the opening $ must be followed by a non-space and must not
//   follow a letter or digit; the closing $ must follow a non-space and must not be followed by a
//   letter or digit; neither may be escaped, and an equation stays on one line. "\$" is a literal $.
// - Outside $…$, ^{…} and _{…} (no nesting) draw a superscript or subscript in the page font, for
//   short exponents written by hand such as "e^{−x²}".

export type MathSegment =
  | { kind: "text"; text: string }
  | { kind: "math"; tex: string; start: number; end: number }

const isWordChar = (ch: string | undefined) => ch !== undefined && /[\p{L}\p{N}]/u.test(ch)
const isSpace = (ch: string | undefined) => ch !== undefined && /\s/.test(ch)

function closingDollar(text: string, open: number) {
  const first = text[open + 1]
  if (first === undefined || isSpace(first) || first === "$" || isWordChar(text[open - 1])) return -1
  for (let j = open + 1; j < text.length; j++) {
    const ch = text[j]
    if (ch === "\n") return -1
    if (ch === "\\") {
      j++
      continue
    }
    if (ch === "$" && !isSpace(text[j - 1]) && !isWordChar(text[j + 1])) return j
  }
  return -1
}

/** Splits text into plain runs and $…$ equations; `start`/`end` index the raw text, delimiters included. */
export function parseMathSegments(text: string): MathSegment[] {
  const segments: MathSegment[] = []
  let buffer = ""
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (ch === "\\" && text[i + 1] === "$") {
      buffer += "$"
      i++
      continue
    }
    if (ch === "$") {
      const close = closingDollar(text, i)
      if (close !== -1) {
        if (buffer) segments.push({ kind: "text", text: buffer })
        buffer = ""
        segments.push({ kind: "math", tex: text.slice(i + 1, close), start: i, end: close + 1 })
        i = close
        continue
      }
    }
    buffer += ch
  }
  if (buffer) segments.push({ kind: "text", text: buffer })
  return segments
}

const SCRIPT_TOKEN = /([\^_])\{([^{}]*)\}/g

export function hasMathMarkup(text: string) {
  return parseMathSegments(text).some(
    (segment) => segment.kind === "math" || /[\^_]\{[^{}]*\}/.test(segment.text),
  )
}

// MathLive writes a few commands KaTeX does not know; map them to standard LaTeX.
const KATEX_MACROS: Record<string, string> = {
  "\\mleft": "\\left",
  "\\mright": "\\right",
  "\\differentialD": "\\mathrm{d}",
  "\\exponentialE": "\\mathrm{e}",
  "\\imaginaryI": "\\mathrm{i}",
}

const renderCache = new Map<string, string>()

/**
 * KaTeX HTML for one equation. Errors render in red instead of throwing; KaTeX output is safe to inject.
 * `displayStyle` sets fractions and integrals full size, still inline.
 */
export function renderTex(tex: string, displayStyle = false) {
  return cachedRender(`${displayStyle ? "D" : "T"}${tex}`, displayStyle ? `\\displaystyle ${tex}` : tex, false)
}

/** KaTeX HTML for an equation on its own line, centred (a $$…$$ block in notes). */
export function renderBlockTex(tex: string) {
  return cachedRender(`B${tex}`, tex, true)
}

function cachedRender(key: string, source: string, displayMode: boolean) {
  let html = renderCache.get(key)
  if (html === undefined) {
    html = katex.renderToString(source, {
      displayMode,
      throwOnError: false,
      strict: "ignore",
      macros: { ...KATEX_MACROS },
    })
    if (renderCache.size > 1000) renderCache.clear()
    renderCache.set(key, html)
  }
  return html
}

function renderScripts(text: string, keyPrefix: string, parts: React.ReactNode[]) {
  let last = 0
  for (const match of text.matchAll(SCRIPT_TOKEN)) {
    const index = match.index ?? 0
    if (index > last) parts.push(text.slice(last, index))
    const key = `${keyPrefix}-${index}`
    parts.push(match[1] === "^" ? <sup key={key}>{match[2]}</sup> : <sub key={key}>{match[2]}</sub>)
    last = index + match[0].length
  }
  if (last < text.length) parts.push(text.slice(last))
}

export function MathText({ text }: { text: string }) {
  if (!text.includes("$") && !text.includes("^{") && !text.includes("_{")) return <>{text}</>

  const segments = parseMathSegments(text)
  // An equation on its own (an answer option, a matching field) is set full size; inside a sentence
  // it stays compact, as in a textbook.
  const standalone = segments.filter((segment) => segment.kind === "math" || segment.text.trim() !== "").length === 1
  const parts: React.ReactNode[] = []
  segments.forEach((segment, index) => {
    if (segment.kind === "math") {
      const html = renderTex(segment.tex, standalone)
      parts.push(<span key={`m-${index}`} dangerouslySetInnerHTML={{ __html: html }} />)
    } else {
      renderScripts(segment.text, `t-${index}`, parts)
    }
  })
  // One element, so a flex parent (such as a Label or a drag chip) does not put gaps between the pieces.
  return <span>{parts}</span>
}

/** The same text for places that take a plain string, such as aria-label. */
export function mathToPlain(text: string) {
  return parseMathSegments(text)
    .map((segment) =>
      segment.kind === "math"
        ? segment.tex
        : segment.text.replace(SCRIPT_TOKEN, (_, mark: string, body: string) => `${mark}(${body})`),
    )
    .join("")
}
