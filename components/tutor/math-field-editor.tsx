"use client"

import { useEffect, useRef, useState } from "react"
import type { MathfieldElement } from "mathlive"
import { Button } from "@/components/ui/button"
import { renderTex } from "@/components/assessment/math-text"

// Buttons for things that are awkward to type. "#@" takes the current selection and "#?" is a
// placeholder the cursor moves to (MathLive insert syntax). Labels are typeset with KaTeX.
const PALETTE: { group: string; items: { label: string; insert: string; title: string }[] }[] = [
  {
    group: "Structure",
    items: [
      { label: "\\frac{a}{b}", insert: "\\frac{#@}{#?}", title: "Fraction (or type /)" },
      { label: "x^{n}", insert: "#@^{#?}", title: "Power (or type ^)" },
      { label: "x_{n}", insert: "#@_{#?}", title: "Subscript (or type _)" },
      { label: "\\sqrt{x}", insert: "\\sqrt{#@}", title: "Square root (or type sqrt)" },
      { label: "\\sqrt[n]{x}", insert: "\\sqrt[#?]{#@}", title: "nth root" },
      { label: "e^{x}", insert: "e^{#?}", title: "Exponential" },
      { label: "\\left(x\\right)", insert: "\\left(#@\\right)", title: "Brackets that grow with their contents" },
      { label: "\\left[x\\right]", insert: "\\left[#@\\right]", title: "Square brackets" },
      { label: "\\left|x\\right|", insert: "\\left|#@\\right|", title: "Absolute value" },
    ],
  },
  {
    group: "Calculus",
    items: [
      { label: "\\frac{dy}{dx}", insert: "\\frac{dy}{dx}", title: "Derivative dy/dx" },
      { label: "y'", insert: "y'", title: "y prime" },
      { label: "y''", insert: "y''", title: "y double prime" },
      { label: "\\frac{\\partial f}{\\partial x}", insert: "\\frac{\\partial #?}{\\partial #?}", title: "Partial derivative" },
      { label: "\\int", insert: "\\int #?\\,d#?", title: "Integral (or type int)" },
      { label: "\\int_a^b", insert: "\\int_{#?}^{#?} #?\\,d#?", title: "Definite integral" },
      { label: "\\sum", insert: "\\sum_{#?}^{#?} #?", title: "Sum" },
      { label: "\\lim", insert: "\\lim_{#?\\to #?} #?", title: "Limit" },
      { label: "\\mathcal{L}\\{f\\}", insert: "\\mathcal{L}\\left\\{#@\\right\\}", title: "Laplace transform" },
    ],
  },
  {
    group: "Functions",
    items: ["sin", "cos", "tan", "sec", "ln", "exp"].map((name) => ({
      label: `\\${name}`,
      insert: `\\${name}`,
      title: name,
    })),
  },
  {
    group: "Symbols",
    items: [
      ["\\pi", "pi"],
      ["\\theta", "theta"],
      ["\\alpha", "alpha"],
      ["\\beta", "beta"],
      ["\\lambda", "lambda"],
      ["\\mu", "mu"],
      ["\\omega", "omega"],
      ["\\Delta", "Delta"],
      ["\\infty", "infinity"],
      ["\\pm", "plus or minus"],
      ["\\cdot", "times (dot)"],
      ["\\le", "less than or equal"],
      ["\\ge", "greater than or equal"],
      ["\\ne", "not equal"],
      ["\\approx", "approximately"],
      ["\\to", "tends to"],
      ["\\Rightarrow", "implies"],
    ].map(([tex, title]) => ({ label: tex, insert: tex, title })),
  },
]

let mathliveReady: Promise<typeof import("mathlive")> | null = null

function loadMathlive() {
  mathliveReady ??= import("mathlive").then((module) => {
    // Fonts come from the KaTeX stylesheet (same font files), so MathLive should not fetch its own.
    module.MathfieldElement.fontsDirectory = null
    module.MathfieldElement.soundsDirectory = null
    return module
  })
  return mathliveReady
}

interface MathFieldEditorProps {
  initialLatex: string
  mode: "insert" | "update"
  onSubmit: (latex: string) => void
  onCancel: () => void
}

/**
 * A visual equation editor (MathLive). Tutors type as on a calculator: / makes a fraction, ^ a power,
 * _ a subscript, and words like sqrt, pi, int or theta turn into symbols. Produces LaTeX.
 */
export function MathFieldEditor({ initialLatex, mode, onSubmit, onCancel }: MathFieldEditorProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const fieldRef = useRef<MathfieldElement | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    loadMathlive()
      .then(({ MathfieldElement }) => {
        if (cancelled || !hostRef.current) return
        const field = new MathfieldElement()
        field.className = "math-editor-field"
        // Some options (menuItems) can only be set once the field is in the document.
        hostRef.current.replaceChildren(field)
        // Nothing may open outside this panel: a popover, menu or keyboard attached to <body> sits
        // outside the surrounding dialog, which would close the dialog when clicked.
        field.mathVirtualKeyboardPolicy = "manual"
        field.popoverPolicy = "off"
        field.environmentPopoverPolicy = "off"
        field.menuItems = []
        field.smartFence = true
        field.value = initialLatex
        fieldRef.current = field
        requestAnimationFrame(() => field.focus())
      })
      .catch((error) => {
        console.error("Equation editor failed to load", error)
        setFailed(true)
      })
    return () => {
      cancelled = true
      fieldRef.current?.remove()
      fieldRef.current = null
    }
    // The field is created once per opening; later prop changes must not reset what the tutor typed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Escape cancels and Enter submits. The surrounding Radix dialog listens for Escape on the document
  // in the capture phase and would close itself, so catch both keys earlier, on the window.
  const panelRef = useRef<HTMLDivElement>(null)
  const submitRef = useRef<() => void>(() => {})
  const cancelRef = useRef(onCancel)
  cancelRef.current = onCancel
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!panelRef.current || !event.composedPath().includes(panelRef.current)) return
      if (event.key === "Escape" || (event.key === "Enter" && !event.shiftKey && fieldRef.current && event.composedPath().includes(fieldRef.current))) {
        event.preventDefault()
        event.stopPropagation()
        if (event.key === "Escape") cancelRef.current()
        else submitRef.current()
      }
    }
    window.addEventListener("keydown", onKeyDown, { capture: true })
    return () => window.removeEventListener("keydown", onKeyDown, { capture: true })
  }, [])

  const insert = (latex: string) => {
    const field = fieldRef.current
    if (!field) return
    field.insert(latex, { selectionMode: "placeholder", focus: true })
  }

  const submit = () => {
    const field = fieldRef.current
    if (!field) return
    onSubmit(field.getValue("latex-without-placeholders").trim())
  }
  submitRef.current = submit

  return (
    <div ref={panelRef} className="space-y-3 rounded-lg border bg-muted/40 p-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-medium">{mode === "update" ? "Edit equation" : "Insert equation"}</p>
        <p className="text-xs text-muted-foreground">
          Type / for a fraction, ^ for a power, _ for a subscript; sqrt, pi, int and theta become symbols. Enter
          inserts, Esc cancels.
        </p>
      </div>
      {failed ? (
        <p className="text-sm text-destructive">The equation editor could not load. Check your connection and try again.</p>
      ) : (
        <div ref={hostRef} className="min-h-12 rounded-md border bg-background px-2 py-1 text-xl" />
      )}
      <div className="space-y-2">
        {PALETTE.map(({ group, items }) => (
          <div key={group} className="flex flex-wrap items-center gap-1">
            <span className="w-20 shrink-0 text-xs text-muted-foreground">{group}</span>
            {items.map((item) => (
              <button
                key={item.title}
                type="button"
                title={item.title}
                aria-label={item.title}
                // Keep focus (and the selection) in the math field.
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => insert(item.insert)}
                className="flex h-9 min-w-9 items-center justify-center rounded-md border bg-background px-2 text-sm hover:bg-muted"
              >
                <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: renderTex(item.label) }} />
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="button" size="sm" onClick={submit} disabled={failed}>
          {mode === "update" ? "Update equation" : "Insert equation"}
        </Button>
      </div>
    </div>
  )
}
