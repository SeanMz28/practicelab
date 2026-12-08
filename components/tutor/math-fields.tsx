"use client"

import type React from "react"
import { useRef, useState } from "react"
import dynamic from "next/dynamic"
import { Sigma } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { MathText, hasMathMarkup, parseMathSegments } from "@/components/assessment/math-text"

// MathLive is large and browser-only, so load it only when a tutor opens the equation editor.
const MathFieldEditor = dynamic(() => import("@/components/tutor/math-field-editor").then((m) => m.MathFieldEditor), {
  ssr: false,
  loading: () => <p className="text-sm text-muted-foreground">Loading the equation editor…</p>,
})

type FieldElement = HTMLInputElement | HTMLTextAreaElement

interface EquationSession {
  start: number
  end: number
  latex: string
  mode: "insert" | "update"
  snapshot: string
}

const isWordChar = (ch: string | undefined) => ch !== undefined && /[\p{L}\p{N}]/u.test(ch)

/** Sets the field's value the way typing would, so the field's own onChange handler runs. */
function setValueAsIfTyped(element: FieldElement, value: string) {
  const prototype = element instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
  Object.getOwnPropertyDescriptor(prototype, "value")?.set?.call(element, value)
  element.dispatchEvent(new Event("input", { bubbles: true }))
}

function useEquationEditing() {
  const fieldRef = useRef<FieldElement | null>(null)
  const [session, setSession] = useState<EquationSession | null>(null)

  const open = () => {
    const element = fieldRef.current
    if (!element) return
    const value = element.value
    const selectionStart = element.selectionStart ?? value.length
    const selectionEnd = element.selectionEnd ?? value.length
    // With the cursor in an equation, edit that equation; otherwise insert one at the cursor,
    // starting from any selected text.
    const hit = parseMathSegments(value).find(
      (segment) => segment.kind === "math" && selectionStart >= segment.start && selectionEnd <= segment.end,
    )
    if (hit && hit.kind === "math") {
      setSession({ start: hit.start, end: hit.end, latex: hit.tex, mode: "update", snapshot: value })
    } else {
      setSession({
        start: selectionStart,
        end: selectionEnd,
        latex: value.slice(selectionStart, selectionEnd).trim(),
        mode: "insert",
        snapshot: value,
      })
    }
  }

  const submit = (rawLatex: string) => {
    const element = fieldRef.current
    if (!element || !session) return
    const value = element.value
    let { start, end } = session
    if (value !== session.snapshot) {
      // The text changed while the editor was open: find the equation again, or add at the end.
      const original = session.snapshot.slice(start, end)
      const at = session.mode === "update" ? value.indexOf(original) : -1
      start = at >= 0 ? at : value.length
      end = at >= 0 ? at + original.length : value.length
    }
    const before = value.slice(0, start)
    const after = value.slice(end)
    // A trailing backslash (e.g. "\ ") would escape the closing $.
    const latex = rawLatex.endsWith("\\") ? `${rawLatex}{}` : rawLatex
    let equation = latex ? `$${latex}$` : ""
    if (equation) {
      if (isWordChar(before.at(-1))) equation = ` ${equation}`
      if (isWordChar(after[0])) equation = `${equation} `
    }
    setValueAsIfTyped(element, before + equation + after)
    setSession(null)
    const cursor = before.length + equation.length
    requestAnimationFrame(() => {
      element.focus()
      element.setSelectionRange(cursor, cursor)
    })
  }

  const editor = session && (
    <MathFieldEditor
      key={`${session.start}-${session.mode}`}
      initialLatex={session.latex}
      mode={session.mode}
      onSubmit={submit}
      onCancel={() => {
        setSession(null)
        fieldRef.current?.focus()
      }}
    />
  )

  return { fieldRef, open, isOpen: session !== null, editor }
}

function EquationButton({ onOpen, compact }: { onOpen: () => void; compact?: boolean }) {
  return (
    <Button
      type="button"
      variant={compact ? "ghost" : "outline"}
      size={compact ? "icon" : "sm"}
      title="Insert an equation, or edit the one the cursor is in"
      aria-label="Insert or edit equation"
      // Keep the field's cursor position: it decides where the equation goes.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onOpen}
    >
      <Sigma className="h-4 w-4" />
      {!compact && <span className="ml-1">Equation</span>}
    </Button>
  )
}

function Preview({ value, multiline }: { value: string; multiline?: boolean }) {
  if (!hasMathMarkup(value)) return null
  return (
    <div className="rounded-md border border-dashed px-3 py-2 text-sm">
      <span className="mr-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Preview</span>
      <span className={multiline ? "whitespace-pre-wrap" : undefined}>
        <MathText text={value} />
      </span>
    </div>
  )
}

/**
 * A Textarea with an equation editor. Equations are stored in the text as $LaTeX$. Pass
 * showPreview={false} where the form already previews the text another way (such as notes).
 */
export function MathTextarea({
  showPreview = true,
  ...props
}: React.ComponentProps<typeof Textarea> & { showPreview?: boolean }) {
  const { fieldRef, open, isOpen, editor } = useEquationEditing()
  return (
    <div className="space-y-2">
      <Textarea {...props} ref={fieldRef as React.Ref<HTMLTextAreaElement>} />
      {!isOpen && (
        <div className="flex flex-wrap items-center gap-2">
          <EquationButton onOpen={open} />
          <span className="text-xs text-muted-foreground">To change an equation, click inside it first.</span>
        </div>
      )}
      {editor}
      {showPreview && <Preview value={String(props.value ?? "")} multiline />}
    </div>
  )
}

/** A single-line Input with an equation editor. Equations are stored in the text as $LaTeX$. */
export function MathInput(props: React.ComponentProps<typeof Input>) {
  const { fieldRef, open, isOpen, editor } = useEquationEditing()
  return (
    <div className="min-w-0 flex-1 space-y-2">
      <div className="flex items-center gap-1">
        <Input {...props} ref={fieldRef as React.Ref<HTMLInputElement>} />
        {!isOpen && <EquationButton onOpen={open} compact />}
      </div>
      {editor}
      <Preview value={String(props.value ?? "")} />
    </div>
  )
}
