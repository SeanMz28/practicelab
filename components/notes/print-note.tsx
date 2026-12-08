"use client"

import { renderToStaticMarkup } from "react-dom/server"
import katex from "katex"
import { MarkdownRenderer } from "./markdown-renderer"

const escapeHtml = (text: string) =>
  text.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch] ?? ch)

/**
 * A standalone, printable HTML page for a note. The note is rendered with the same MarkdownRenderer as
 * the note page, so equations are typeset; worked answers are printed open.
 */
export function noteToPrintHtml(title: string, content: string) {
  const body = renderToStaticMarkup(<MarkdownRenderer content={content} />)
    .replaceAll("<details", "<details open")
    .replaceAll(">Show answer</summary>", ">Answer</summary>")
  // Most notes start with their own "# Title"; add one for those that do not.
  const heading = content.trimStart().startsWith("# ") ? "" : `<h1>${escapeHtml(title)}</h1>`

  return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <title>${escapeHtml(title)}</title>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@${katex.version}/dist/katex.min.css">
    <style>
      body { font-family: system-ui, -apple-system, sans-serif; max-width: 800px; margin: 40px auto; padding: 20px; line-height: 1.6; }
      h1, h2, h3 { color: #1e40af; margin-top: 24px; }
      h1 { font-size: 32px; border-bottom: 2px solid #1e40af; padding-bottom: 8px; }
      h2 { font-size: 24px; }
      h3 { font-size: 20px; }
      code { background: #f3f4f6; padding: 2px 6px; border-radius: 4px; font-family: monospace; }
      pre { background: #1e293b; color: #e2e8f0; padding: 16px; border-radius: 8px; overflow-x: auto; }
      pre code { background: none; padding: 0; color: inherit; }
      pre:has(> div) { background: none; padding: 0; } /* a syntax-highlighted block draws its own box */
      blockquote { border-left: 4px solid #1e40af; margin-left: 0; padding-left: 16px; color: #4b5563; font-style: italic; }
      details { border: 1px solid #d1d5db; border-radius: 8px; padding: 4px 16px; margin: 16px 0; }
      summary { font-weight: 600; color: #1e40af; padding: 4px 0; }
      .note-math-display { margin: 16px 0; }
      a { color: #1e40af; }
      @media print {
        body { margin: 0; padding: 20px; }
        details { break-inside: avoid; }
        a[href^="http"]::after { content: " (" attr(href) ")"; color: #4b5563; font-size: 0.85em; word-break: break-all; }
      }
    </style>
  </head>
  <body>
    ${heading}
    ${body}
    <script>
      window.addEventListener("load", () => {
        document.fonts.ready.then(() => setTimeout(() => { window.print(); window.close(); }, 300));
      });
    </script>
  </body>
</html>`
}

/** Opens the note in a new window and starts printing it (the browser offers "Save as PDF"). */
export function printNote(title: string, content: string) {
  const printWindow = window.open("", "_blank")
  if (!printWindow) return
  printWindow.document.write(noteToPrintHtml(title, content))
  printWindow.document.close()
}
