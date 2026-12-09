"use client"

import type React from "react"

import { useMemo, useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import {
  ArrowLeft,
  Clock,
  ChevronRight,
  Check,
  Upload,
  FileText,
  X,
  Calendar,
  CheckCircle2,
  TriangleAlert,
  Save,
} from "lucide-react"
import { useMutation, useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import type { Doc, Id } from "@/convex/_generated/dataModel"
import { QuizLeaderboard } from "@/components/assessment/quiz-leaderboard"
import { AssessmentDataDisplay } from "@/components/assessment/data-display"
import { MatchingQuestion } from "@/components/assessment/matching-question"
import { MathText } from "@/components/assessment/math-text"
import { ReorderableListQuestion } from "@/components/assessment/reorderable-list-question"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

interface LocalFileAnswer {
  file: File
  fileName: string
  fileSize: number
  fileType: string
}

type SaveResult = "saved" | "closed" | "error"

/** A file answer that is already in storage (an assignment's saved answers). */
interface StoredFileAnswer {
  fileName: string
  fileSize: number
  fileType: string
  storageId: Id<"_storage">
  uploadedAt: string
}

interface LocalAnswer {
  questionId: string
  type: "multiple-choice" | "text" | "file" | "ordered-list" | "memory-verse" | "spelling" | "multi-select" | "matching"
  value: number | string | string[] | number[] | LocalFileAnswer | StoredFileAnswer | null
  isCorrect?: boolean
  pointsAwarded?: number
  feedback?: string
}

interface AssessmentInterfaceProps {
  assessment: Doc<"assessments">
  course: Doc<"courses">
}

type AssessmentQuestion = Doc<"assessments">["questions"][number]

const PAIRED_ANSWER_SEPARATOR = "\t"

function splitPairedAnswer(value: string | number | undefined) {
  const [thing = "", scripture = ""] = (typeof value === "string" ? value : "").split(PAIRED_ANSWER_SEPARATOR)
  return { thing, scripture }
}

function isQuestionAnswered(answer: LocalAnswer, question: AssessmentQuestion) {
  if (answer.type === "multiple-choice") {
    return typeof answer.value === "number" && answer.value !== -1
  }
  if (answer.type === "text" || answer.type === "memory-verse" || answer.type === "spelling") {
    return typeof answer.value === "string" && answer.value.trim() !== ""
  }
  if (answer.type === "ordered-list") {
    const expectedCount = question.correctAnswers?.length ?? 0
    if (question.answerLayout === "paired") {
      return (
        Array.isArray(answer.value) &&
        answer.value.length === expectedCount &&
        answer.value.every((value) => {
          const pair = splitPairedAnswer(value)
          return pair.thing.trim() !== "" && pair.scripture.trim() !== ""
        })
      )
    }
    return Array.isArray(answer.value) && expectedCount > 0 && answer.value.length === expectedCount
  }
  if (answer.type === "multi-select") {
    const requiredCount = question.correctOptions?.length ?? 0
    return Array.isArray(answer.value) && requiredCount > 0 && answer.value.length === requiredCount
  }
  if (answer.type === "matching") {
    const promptCount = question.matchPrompts?.length ?? 0
    return (
      Array.isArray(answer.value) &&
      promptCount > 0 &&
      answer.value.length === promptCount &&
      answer.value.every((item) => typeof item === "number" && item >= 0)
    )
  }
  if (answer.type === "file") return answer.value !== null
  return false
}

function hasShuffledOptions(question: AssessmentQuestion) {
  return (
    (question.type === "multiple-choice" || question.type === "multi-select" || question.type === "matching") &&
    !!question.options
  )
}

function randomIndex(maxExclusive: number) {
  if (globalThis.crypto?.getRandomValues) {
    const value = new Uint32Array(1)
    globalThis.crypto.getRandomValues(value)
    return Math.floor((value[0] / 4_294_967_296) * maxExclusive)
  }
  return Math.floor(Math.random() * maxExclusive)
}

function shuffleIndices(n: number, previous?: number[]): number[] {
  const arr = Array.from({ length: n }, (_, i) => i)
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1)
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }

  const orderToAvoid = previous?.length === n ? previous : Array.from({ length: n }, (_, i) => i)
  if (n > 1 && arr.every((value, index) => value === orderToAvoid[index])) {
    ;[arr[0], arr[1]] = [arr[1], arr[0]]
  }
  return arr
}

export function AssessmentInterface({ assessment, course }: AssessmentInterfaceProps) {
  const router = useRouter()
  const submitAttempt = useMutation(api.attempts.submit)
  const generateUploadUrl = useMutation(api.files.generateUploadUrl)
  const isAssignment = assessment.type === "assignment"
  // Assignments keep the student's answers on the server as they go, so they can leave and come back.
  const draft = useQuery(api.attempts.getDraft, isAssignment ? { assessmentId: assessment._id } : "skip")
  const saveDraft = useMutation(api.attempts.saveDraft)
  const [submitting, setSubmitting] = useState(false)
  const [started, setStarted] = useState(false)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<LocalAnswer[]>(
    assessment.questions.map((q) => ({
      questionId: q.id,
      type: q.type,
      value:
        q.type === "multiple-choice"
          ? -1
          : q.type === "ordered-list" || q.type === "multi-select"
            ? []
            : q.type === "matching"
              ? Array.from({ length: q.matchPrompts?.length ?? 0 }, () => -1)
            : q.type === "file"
              ? null
              : "",
    })),
  )
  const [shuffledOrders, setShuffledOrders] = useState<number[][]>(() =>
    assessment.questions.map((q) =>
      hasShuffledOptions(q) && q.options
        ? Array.from({ length: q.options.length }, (_, index) => index)
        : [],
    ),
  )
  const [timeLeft, setTimeLeft] = useState<number | null>(null)
  const [startTime, setStartTime] = useState<string | null>(null)
  const [orderedDrafts, setOrderedDrafts] = useState<Record<string, string>>({})
  const [orderedErrors, setOrderedErrors] = useState<Record<string, string>>({})
  const [submitWarningOpen, setSubmitWarningOpen] = useState(false)
  const [timerStarted, setTimerStarted] = useState(false)
  const [draftRestored, setDraftRestored] = useState(false)
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error" | "closed">("idle")
  const [exiting, setExiting] = useState(false)
  const answersRef = useRef(answers)
  const lastSavedRef = useRef<string | null>(null)
  const saveInFlightRef = useRef<Promise<SaveResult> | null>(null)
  const submittedRef = useRef(false)
  const saveDraftRef = useRef<() => Promise<SaveResult>>(async () => "saved")

  const question = assessment.questions[currentQuestion]
  const currentAnswer = answers[currentQuestion]

  const answeredQuestions = useMemo(
    () => answers.map((answer, index) => isQuestionAnswered(answer, assessment.questions[index])),
    [answers, assessment.questions],
  )
  const answeredCount = answeredQuestions.filter(Boolean).length
  const unansweredQuestionIndexes = useMemo(
    () => answeredQuestions.flatMap((isAnswered, index) => (isAnswered ? [] : [index])),
    [answeredQuestions],
  )
  const unansweredCount = unansweredQuestionIndexes.length
  const isCurrentQuestionAnswered = answeredQuestions[currentQuestion] ?? false
  const progress =
    assessment.questions.length === 0 ? 0 : (answeredCount / assessment.questions.length) * 100

  const handleMultipleChoiceChange = (questionIndex: number, value: number) => {
    setAnswers((prev) => prev.map((a, i) => (i === questionIndex ? { ...a, value } : a)))
  }

  const handleMultiSelectToggle = (questionIndex: number, optionIndex: number) => {
    const requiredCount = assessment.questions[questionIndex].correctOptions?.length ?? 0
    setAnswers((prev) =>
      prev.map((answer, index) => {
        if (index !== questionIndex) return answer
        const selected = Array.isArray(answer.value) ? (answer.value as number[]) : []
        if (selected.includes(optionIndex)) {
          return { ...answer, value: selected.filter((item) => item !== optionIndex) }
        }
        if (selected.length >= requiredCount) return answer
        return { ...answer, value: [...selected, optionIndex] }
      }),
    )
  }

  const handleMatchingChange = (questionIndex: number, value: number[]) => {
    setAnswers((prev) => prev.map((a, i) => (i === questionIndex ? { ...a, value } : a)))
  }

  const handleReorderableListChange = (questionIndex: number, value: string[]) => {
    setAnswers((prev) => prev.map((a, i) => (i === questionIndex ? { ...a, value } : a)))
  }

  const handleTextChange = (questionIndex: number, value: string) => {
    setAnswers((prev) => prev.map((a, i) => (i === questionIndex ? { ...a, value } : a)))
  }

  const normalizeOrderedItem = (value: string) =>
    value.normalize("NFKC").toLocaleLowerCase("en").replace(/\s+/g, " ").trim()

  const handleOrderedChange = (questionIndex: number, value: string) => {
    const targetQuestion = assessment.questions[questionIndex]
    const completed = Array.isArray(answers[questionIndex].value)
      ? (answers[questionIndex].value as string[])
      : []
    const expected = targetQuestion.correctAnswers?.[completed.length]

    setOrderedDrafts((prev) => ({ ...prev, [targetQuestion.id]: value }))
    setOrderedErrors((prev) => ({ ...prev, [targetQuestion.id]: "" }))

    if (expected && normalizeOrderedItem(value) === normalizeOrderedItem(expected)) {
      setAnswers((prev) =>
        prev.map((answer, index) =>
          index === questionIndex ? { ...answer, value: [...completed, expected] } : answer,
        ),
      )
      setOrderedDrafts((prev) => ({ ...prev, [targetQuestion.id]: "" }))
    }
  }

  const handleOrderedEnter = (questionIndex: number) => {
    const targetQuestion = assessment.questions[questionIndex]
    const completed = Array.isArray(answers[questionIndex].value)
      ? (answers[questionIndex].value as string[])
      : []
    if (completed.length < (targetQuestion.correctAnswers?.length ?? 0)) {
      setOrderedErrors((prev) => ({
        ...prev,
        [targetQuestion.id]: "Check the spelling and make sure this is the next item in order.",
      }))
    }
  }

  const handlePairedAnswerChange = (
    questionIndex: number,
    pairIndex: number,
    field: "thing" | "scripture",
    value: string,
  ) => {
    const expectedCount = assessment.questions[questionIndex].correctAnswers?.length ?? 0
    const currentValues = Array.isArray(answers[questionIndex].value)
      ? (answers[questionIndex].value as string[])
      : []
    const nextValues = Array.from(
      { length: expectedCount },
      (_, index) => currentValues[index] ?? PAIRED_ANSWER_SEPARATOR,
    )
    const pair = splitPairedAnswer(nextValues[pairIndex])
    nextValues[pairIndex] =
      field === "thing"
        ? `${value}${PAIRED_ANSWER_SEPARATOR}${pair.scripture}`
        : `${pair.thing}${PAIRED_ANSWER_SEPARATOR}${value}`

    setAnswers((previous) =>
      previous.map((answer, index) =>
        index === questionIndex ? { ...answer, value: nextValues } : answer,
      ),
    )
  }

  const handleRemoveFile = (questionIndex: number) => {
    setAnswers((prev) => prev.map((a, i) => (i === questionIndex ? { ...a, value: null } : a)))
  }

  const handleFileUpload = (questionIndex: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setAnswers((prev) =>
      prev.map((a, i) =>
        i === questionIndex
          ? {
              ...a,
              value: { file, fileName: file.name, fileSize: file.size, fileType: file.type },
            }
          : a,
      ),
    )
  }

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
    }
  }

  const handleNext = () => {
    if (currentQuestion < assessment.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    }
  }

  useEffect(() => {
    if (started && !timerStarted) {
      setTimerStarted(true)
      const now = new Date().toISOString()
      if (!startTime) setStartTime(now)
      // Only changes made from here on need saving.
      lastSavedRef.current = JSON.stringify(answersRef.current)

      if (assessment.type === "assignment") {
        if (assessment.dueDate) {
          const dueTime = new Date(assessment.dueDate).getTime()
          const currentTime = new Date(now).getTime()
          const secondsLeft = Math.floor((dueTime - currentTime) / 1000)
          setTimeLeft(secondsLeft > 0 ? secondsLeft : 0)
        }
      } else if (assessment.timeLimit) {
        setTimeLeft(assessment.timeLimit * 60)
      }
    }
  }, [started, timerStarted, startTime, assessment.type, assessment.timeLimit, assessment.dueDate])

  // Bring back an assignment's saved answers before the student continues.
  useEffect(() => {
    if (!isAssignment || draftRestored || draft === undefined || started) return
    setDraftRestored(true)
    if (!draft) return
    setAnswers((prev) =>
      prev.map((answer) => {
        const saved = draft.answers.find(
          (item) => item.questionId === answer.questionId && item.type === answer.type,
        )
        if (!saved) return answer
        if (answer.type === "file") {
          const isStoredFile = typeof saved.value === "object" && saved.value !== null && !Array.isArray(saved.value)
          return { ...answer, value: isStoredFile ? (saved.value as StoredFileAnswer) : null }
        }
        return { ...answer, value: saved.value as LocalAnswer["value"] }
      }),
    )
    setStartTime(draft.startedAt)
  }, [isAssignment, draftRestored, draft, started])

  useEffect(() => {
    answersRef.current = answers
  }, [answers])

  // Save about a second after the student stops changing answers.
  useEffect(() => {
    if (!isAssignment || !started || submittedRef.current) return
    const timer = window.setTimeout(() => void saveDraftRef.current(), 1000)
    return () => window.clearTimeout(timer)
  }, [answers, started, isAssignment])

  // Also save when the student leaves: another tab, closing the page, or navigating away.
  useEffect(() => {
    if (!isAssignment) return
    const onHide = () => {
      if (document.visibilityState === "hidden") void saveDraftRef.current()
    }
    const onPageHide = () => void saveDraftRef.current()
    document.addEventListener("visibilitychange", onHide)
    window.addEventListener("pagehide", onPageHide)
    return () => {
      document.removeEventListener("visibilitychange", onHide)
      window.removeEventListener("pagehide", onPageHide)
      void saveDraftRef.current()
    }
  }, [isAssignment])

  useEffect(() => {
    if (started && timeLeft !== null && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev !== null && prev <= 1) {
            handleSubmit(true)
            return 0
          }
          return prev !== null ? prev - 1 : null
        })
      }, 1000)
      return () => clearInterval(timer)
    }
  }, [started, timeLeft])

  // Uploads newly chosen files and returns the answers in the shape the server stores.
  const toStoredAnswers = (list: LocalAnswer[]) =>
    Promise.all(
      list.map(async (a) => {
        if (a.type === "file" && a.value && typeof a.value === "object" && "file" in a.value) {
          const local = a.value as LocalFileAnswer
          const postUrl = await generateUploadUrl()
          const result = await fetch(postUrl, {
            method: "POST",
            headers: { "Content-Type": local.fileType || "application/octet-stream" },
            body: local.file,
          })
          if (!result.ok) throw new Error(`Upload failed for ${local.fileName}`)
          const { storageId } = (await result.json()) as { storageId: Id<"_storage"> }
          return {
            ...a,
            value: {
              fileName: local.fileName,
              fileType: local.fileType || "",
              fileSize: local.fileSize,
              storageId,
              uploadedAt: new Date().toISOString(),
            },
          }
        }
        if (a.value === null || a.value === -1) {
          return { ...a, value: a.type === "multiple-choice" ? -1 : "" }
        }
        return a
      }),
    )

  const saveDraftNow = async (): Promise<SaveResult> => {
    if (!isAssignment || !started || !startTime || submittedRef.current) return "saved"
    if (saveInFlightRef.current) await saveInFlightRef.current
    const current = answersRef.current
    const snapshot = JSON.stringify(current)
    if (snapshot === lastSavedRef.current) return "saved"

    const run = (async (): Promise<SaveResult> => {
      setSaveState("saving")
      try {
        const stored = await toStoredAnswers(current)
        // Keep the uploaded copy of a file so it is not uploaded again.
        if (current.some((a, i) => a.type === "file" && a.value !== stored[i].value)) {
          setAnswers((prev) =>
            prev.map((a, i) =>
              a.type === "file" && a.value === current[i].value ? { ...a, value: stored[i].value as LocalAnswer["value"] } : a,
            ),
          )
        }
        const result = await saveDraft({ assessmentId: assessment._id, answers: stored as any, startedAt: startTime })
        if (!result.saved) {
          setSaveState("closed")
          return "closed"
        }
        lastSavedRef.current = snapshot
        setSaveState("saved")
        return "saved"
      } catch {
        setSaveState("error")
        return "error"
      }
    })()
    saveInFlightRef.current = run
    try {
      return await run
    } finally {
      if (saveInFlightRef.current === run) saveInFlightRef.current = null
    }
  }

  useEffect(() => {
    saveDraftRef.current = saveDraftNow
  })

  const handleSaveAndExit = async () => {
    setExiting(true)
    const result = await saveDraftNow()
    if (result === "saved") {
      router.push(`/courses/${course._id}`)
      return
    }
    setExiting(false)
    alert(
      result === "closed"
        ? "The due date has passed, so these answers can no longer be saved. Submit them now to hand them in."
        : "Your answers could not be saved. Check your connection and try again.",
    )
  }

  const handleSubmit = async (_autoSubmit = false) => {
    if (submitting) return
    setSubmitting(true)
    submittedRef.current = true
    try {
      const gradedAnswers = answers.map((answer, index) => {
        const q = assessment.questions[index]
        if (q.type === "multiple-choice") {
          const isCorrect = answer.value === q.correctAnswer
          return {
            ...answer,
            isCorrect,
            pointsAwarded: isCorrect ? q.points : 0,
          }
        }
        return answer
      })

      // Upload any file answers to Convex storage and replace with FileSubmission shape.
      const submittableAnswers = await toStoredAnswers(gradedAnswers)

      const attemptId = await submitAttempt({
        assessmentId: assessment._id,
        answers: submittableAnswers as any,
        startedAt: startTime || new Date().toISOString(),
      })

      try {
        if (startTime) window.localStorage.removeItem(`assignment-option-order:${assessment._id}:${startTime}`)
      } catch {
        // Nothing to clean up.
      }
      router.push(`/courses/${course._id}/assessments/${assessment._id}/results?attemptId=${attemptId}`)
    } catch (err) {
      alert(`Submission failed: ${err instanceof Error ? err.message : "Unknown error"}`)
      submittedRef.current = false
      setSubmitting(false)
    }
  }

  const handleSubmitRequest = () => {
    if (unansweredCount > 0) {
      setSubmitWarningOpen(true)
      return
    }
    void handleSubmit(false)
  }

  const reviewFirstUnansweredQuestion = () => {
    const firstUnanswered = unansweredQuestionIndexes[0]
    if (firstUnanswered !== undefined) setCurrentQuestion(firstUnanswered)
    setSubmitWarningOpen(false)
  }

  const formatTime = (seconds: number) => {
    if (assessment.type === "assignment") {
      const days = Math.floor(seconds / 86400)
      const hours = Math.floor((seconds % 86400) / 3600)
      const mins = Math.floor((seconds % 3600) / 60)

      if (days > 0) return `${days}d ${hours}h ${mins}m`
      if (hours > 0) return `${hours}h ${mins}m`
      return `${mins}m ${seconds % 60}s`
    }

    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const getAssessmentTypeBadge = () => {
    const badges = {
      quiz: { label: "Quiz", color: "bg-blue-100 dark:bg-blue-500/15 text-blue-700 dark:text-blue-400" },
      assignment: { label: "Assignment", color: "bg-green-100 dark:bg-green-500/15 text-green-700 dark:text-green-400" },
      test: { label: "Test", color: "bg-purple-100 dark:bg-purple-500/15 text-purple-700 dark:text-purple-400" },
    }
    const badge = badges[assessment.type]
    return <span className={`text-xs px-3 py-1 rounded-full font-medium ${badge.color}`}>{badge.label}</span>
  }

  const handleStartAssessment = () => {
    const sittingStart = startTime ?? new Date().toISOString()
    setStartTime(sittingStart)
    // An assignment the student comes back to keeps its option order (on the same device).
    const resumeKey = isAssignment ? `assignment-option-order:${assessment._id}:${sittingStart}` : null
    if (resumeKey) {
      try {
        const saved: unknown = JSON.parse(window.localStorage.getItem(resumeKey) ?? "null")
        const fits =
          Array.isArray(saved) &&
          saved.length === assessment.questions.length &&
          saved.every(
            (order, index) =>
              Array.isArray(order) &&
              order.length ===
                (hasShuffledOptions(assessment.questions[index]) ? assessment.questions[index].options?.length ?? 0 : 0),
          )
        if (fits) {
          setShuffledOrders(saved as number[][])
          setStarted(true)
          return
        }
      } catch {
        // Fall back to a fresh order.
      }
    }

    const storageKey = `assessment-option-order:${assessment._id}`
    let previousOrders: number[][] = []
    try {
      const savedOrders = window.sessionStorage.getItem(storageKey)
      if (savedOrders) {
        const parsedOrders: unknown = JSON.parse(savedOrders)
        if (Array.isArray(parsedOrders)) previousOrders = parsedOrders as number[][]
      }
    } catch {
      previousOrders = []
    }

    const nextOrders = assessment.questions.map((item, index) =>
      hasShuffledOptions(item) && item.options
        ? shuffleIndices(item.options.length, previousOrders[index])
        : [],
    )
    setShuffledOrders(nextOrders)
    try {
      window.sessionStorage.setItem(storageKey, JSON.stringify(nextOrders))
      if (resumeKey) window.localStorage.setItem(resumeKey, JSON.stringify(nextOrders))
    } catch {
      // Shuffling still works when browser storage is unavailable.
    }
    setStarted(true)
  }

  if (!started) {
    return (
      <main className="flex-1 container mx-auto px-4 py-8 max-w-3xl">
        <Link href={`/courses/${course._id}`}>
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to {course.code}
          </Button>
        </Link>

        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center gap-3 mb-2">
              <CardTitle className="text-2xl">{assessment.title}</CardTitle>
              {getAssessmentTypeBadge()}
            </div>
            <CardDescription>{assessment.description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between py-3 border-b">
                <span className="text-muted-foreground">Questions</span>
                <span className="font-semibold">{assessment.questions.length}</span>
              </div>
              {assessment.type === "assignment" && assessment.dueDate ? (
                <div className="flex items-center justify-between py-3 border-b">
                  <span className="text-muted-foreground">Due Date</span>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span className="font-semibold">{new Date(assessment.dueDate).toLocaleString()}</span>
                  </div>
                </div>
              ) : assessment.timeLimit ? (
                <div className="flex items-center justify-between py-3 border-b">
                  <span className="text-muted-foreground">Time Limit</span>
                  <span className="font-semibold">
                    {assessment.type === "assignment"
                      ? `${assessment.timeLimit} days`
                      : `${assessment.timeLimit} minutes`}
                  </span>
                </div>
              ) : null}
              <div className="flex items-center justify-between py-3 border-b">
                <span className="text-muted-foreground">Passing Score</span>
                <span className="font-semibold">70%</span>
              </div>
            </div>

            <div className="bg-muted/50 p-4 rounded-lg">
              <h3 className="font-semibold mb-2">Instructions</h3>
              <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                <li>Read each question carefully</li>
                {assessment.type === "quiz" || assessment.type === "test" ? (
                  <>
                    <li>The timer will start when you begin</li>
                    <li>Your answers will auto-submit when time runs out</li>
                  </>
                ) : (
                  <>
                    <li>Your answers are saved as you go, so you can leave and come back to finish</li>
                    {assessment.dueDate ? (
                      <li>Anything unfinished is submitted automatically at the due date</li>
                    ) : (
                      <li>There is no time limit, so work at your own pace</li>
                    )}
                  </>
                )}
                <li>You can navigate between questions</li>
                <li>You can skip a question and return to it before submitting</li>
                <li>Submit when you're ready to see your results</li>
              </ul>
            </div>

            {isAssignment && draft && (
              <div className="flex items-start gap-3 rounded-lg border border-emerald-300 bg-emerald-50 p-4 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-100">
                <Save className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <p className="text-sm">
                  You have saved answers: {answeredCount} of {assessment.questions.length} questions answered,
                  last saved {new Date(draft.updatedAt).toLocaleString()}.
                </p>
              </div>
            )}

            <Button
              onClick={handleStartAssessment}
              size="lg"
              className="w-full"
              disabled={isAssignment && draft === undefined}
            >
              {isAssignment && draft
                ? "Continue Assignment"
                : `Start ${assessment.type === "quiz" ? "Quiz" : assessment.type === "assignment" ? "Assignment" : "Test"}`}
            </Button>
          </CardContent>
        </Card>
        {assessment.type === "quiz" && assessment.leaderboardEnabled && (
          <QuizLeaderboard assessmentId={assessment._id} />
        )}
      </main>
    )
  }

  return (
    <main className="flex-1 container mx-auto px-4 py-8 max-w-3xl">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="text-2xl font-bold">{assessment.title}</h2>
            {getAssessmentTypeBadge()}
          </div>
          <p className="text-sm text-muted-foreground">
            Question {currentQuestion + 1} of {assessment.questions.length}
          </p>
          {isAssignment && (
            <p
              className={cn(
                "text-xs",
                saveState === "error" || saveState === "closed" ? "text-destructive" : "text-muted-foreground",
              )}
              aria-live="polite"
            >
              {saveState === "saving"
                ? "Saving…"
                : saveState === "saved"
                  ? "All answers saved"
                  : saveState === "error"
                    ? "Couldn't save. Check your connection."
                    : saveState === "closed"
                      ? "The due date has passed. Submit to hand in your answers."
                      : "Answers are saved as you go"}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end sm:gap-2">
          {timeLeft !== null && (
            <div className="flex items-center gap-2 text-lg font-semibold">
              <Clock className="w-5 h-5" />
              <span className={timeLeft < 300 && assessment.type !== "assignment" ? "text-destructive" : ""}>
                {formatTime(timeLeft)}
              </span>
            </div>
          )}
          {isAssignment && (
            <Button variant="outline" size="sm" onClick={handleSaveAndExit} disabled={exiting || submitting}>
              <Save className="mr-2 h-4 w-4" />
              {exiting ? "Saving…" : "Save and exit"}
            </Button>
          )}
        </div>
      </div>

      <Progress
        value={progress}
        className="mb-6"
        aria-label={`${answeredCount} of ${assessment.questions.length} questions answered`}
      />

      <nav className="mb-6 rounded-xl border bg-card p-4 shadow-sm" aria-labelledby="question-navigator-title">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 id="question-navigator-title" className="font-semibold">
              Question navigator
            </h3>
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {answeredCount} answered · {unansweredCount} unanswered
            </p>
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-muted-foreground" aria-hidden="true">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-green-500" /> Answered
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full border bg-background" /> Unanswered
            </span>
          </div>
        </div>
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 md:grid-cols-10">
          {assessment.questions.map((_, index) => {
            const isAnswered = answeredQuestions[index]
            const isCurrent = index === currentQuestion
            const status = isAnswered ? "answered" : "unanswered"
            return (
              <button
                key={index}
                type="button"
                onClick={() => setCurrentQuestion(index)}
                aria-current={isCurrent ? "step" : undefined}
                aria-label={`Question ${index + 1}, ${status}${isCurrent ? ", current question" : ""}`}
                className={cn(
                  "relative flex h-10 min-w-0 items-center justify-center rounded-md border text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background",
                  isCurrent
                    ? "border-primary bg-primary text-primary-foreground"
                    : isAnswered
                      ? "border-green-300 dark:border-green-500/40 bg-green-50 dark:bg-green-500/10 text-green-800 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-500/20"
                      : "bg-background hover:bg-muted",
                )}
              >
                {index + 1}
                {isAnswered && (
                  <Check
                    className={cn(
                      "absolute top-0.5 right-0.5 h-3 w-3",
                      isCurrent ? "text-primary-foreground" : "text-green-700 dark:text-green-400",
                    )}
                    aria-hidden="true"
                  />
                )}
              </button>
            )
          })}
        </div>
      </nav>

      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <CardTitle className="text-lg font-medium leading-relaxed"><MathText text={question.question} /></CardTitle>
            <span className="text-sm font-semibold text-muted-foreground shrink-0">{question.points} pts</span>
          </div>
          <div className="flex gap-2 mt-2">
            {question.type === "multiple-choice" && (
              <span className="text-xs px-2 py-1 bg-blue-100 dark:bg-blue-500/15 text-blue-700 dark:text-blue-400 rounded-full">Multiple Choice</span>
            )}
            {question.type === "text" && (
              <span className="text-xs px-2 py-1 bg-green-100 dark:bg-green-500/15 text-green-700 dark:text-green-400 rounded-full">Written Response</span>
            )}
            {question.type === "file" && (
              <span className="text-xs px-2 py-1 bg-yellow-100 dark:bg-yellow-500/15 text-yellow-700 dark:text-yellow-400 rounded-full">File Upload</span>
            )}
            {question.type === "ordered-list" && (
              <span className="text-xs px-2 py-1 bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 rounded-full">
                {question.answerLayout === "paired" ? "3-Part Answer" : "In Order"}
              </span>
            )}
            {question.type === "memory-verse" && (
              <span className="text-xs px-2 py-1 bg-violet-100 dark:bg-violet-500/15 text-violet-700 dark:text-violet-400 rounded-full">Memory Scripture</span>
            )}
            {question.type === "spelling" && (
              <span className="text-xs px-2 py-1 bg-orange-100 dark:bg-orange-500/15 text-orange-700 dark:text-orange-400 rounded-full">Spelling</span>
            )}
            {question.type === "matching" && (
              <span className="text-xs px-2 py-1 bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 rounded-full">Drag &amp; Drop</span>
            )}
            {question.type === "multi-select" && (
              <span className="text-xs px-2 py-1 bg-sky-100 dark:bg-sky-500/15 text-sky-700 dark:text-sky-400 rounded-full">
                Pick {question.correctOptions?.length ?? 0}
              </span>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {question.dataDisplay && <AssessmentDataDisplay display={question.dataDisplay} />}
          {question.type === "multiple-choice" && question.options && (
            <RadioGroup
              key={`q-${currentQuestion}`}
              value={
                typeof currentAnswer.value === "number" && currentAnswer.value !== -1
                  ? currentAnswer.value.toString()
                  : ""
              }
              onValueChange={(value) =>
                handleMultipleChoiceChange(currentQuestion, Number.parseInt(value))
              }
            >
              <div className="space-y-3">
                {(shuffledOrders[currentQuestion] ?? question.options.map((_, i) => i)).map(
                  (originalIndex) => {
                    const option = question.options![originalIndex]
                    const id = `q-${currentQuestion}-option-${originalIndex}`
                    return (
                      <div
                        key={originalIndex}
                        className={`flex items-center space-x-3 p-4 rounded-lg border-2 transition-colors cursor-pointer ${
                          currentAnswer.value === originalIndex
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/50"
                        }`}
                        onClick={() => handleMultipleChoiceChange(currentQuestion, originalIndex)}
                      >
                        <RadioGroupItem value={originalIndex.toString()} id={id} />
                        <Label htmlFor={id} className="flex-1 cursor-pointer">
                          <MathText text={option} />
                        </Label>
                      </div>
                    )
                  },
                )}
              </div>
            </RadioGroup>
          )}

          {question.type === "multi-select" && question.options && (() => {
            const options = question.options
            const requiredCount = question.correctOptions?.length ?? 0
            const selected = Array.isArray(currentAnswer.value) ? (currentAnswer.value as number[]) : []
            const isFull = selected.length >= requiredCount
            return (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/30 px-4 py-3">
                  <p className="text-sm font-medium">
                    {isFull ? "All picks made" : `Pick ${requiredCount - selected.length} more`}
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="flex gap-1.5" aria-hidden="true">
                      {Array.from({ length: requiredCount }, (_, index) => (
                        <span
                          key={index}
                          className={cn(
                            "h-2 w-6 rounded-full transition-colors",
                            index < selected.length ? "bg-primary" : "bg-muted-foreground/20",
                          )}
                        />
                      ))}
                    </div>
                    <span className="text-sm tabular-nums text-muted-foreground" aria-live="polite">
                      {selected.length} of {requiredCount} selected
                    </span>
                  </div>
                </div>
                <div
                  role="group"
                  aria-label={`Select ${requiredCount} answers`}
                  className="grid gap-3 sm:grid-cols-2"
                >
                  {(shuffledOrders[currentQuestion] ?? options.map((_, i) => i)).map((originalIndex) => {
                    const isSelected = selected.includes(originalIndex)
                    const isDisabled = isFull && !isSelected
                    return (
                      <button
                        key={originalIndex}
                        type="button"
                        role="checkbox"
                        aria-checked={isSelected}
                        disabled={isDisabled}
                        onClick={() => handleMultiSelectToggle(currentQuestion, originalIndex)}
                        className={cn(
                          "flex min-h-14 items-center gap-3 rounded-lg border-2 p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background",
                          isSelected
                            ? "border-primary bg-primary/5 shadow-sm"
                            : "border-border hover:border-primary/50 hover:bg-muted/40",
                          isDisabled && "cursor-not-allowed opacity-50 hover:border-border hover:bg-transparent",
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 transition-colors",
                            isSelected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-muted-foreground/40",
                          )}
                        >
                          {isSelected && <Check className="h-4 w-4" />}
                        </span>
                        <span className="text-sm leading-snug"><MathText text={options[originalIndex]} /></span>
                      </button>
                    )
                  })}
                </div>
                <p className="text-xs text-muted-foreground">
                  {isFull
                    ? "Tap a selected answer to swap it for another."
                    : `Choose ${requiredCount} answers. You earn credit for each correct pick.`}
                </p>
              </div>
            )
          })()}

          {question.type === "matching" && question.options && question.matchPrompts && (
            <MatchingQuestion
              key={question.id}
              prompts={question.matchPrompts}
              options={question.options}
              optionOrder={shuffledOrders[currentQuestion] ?? question.options.map((_, i) => i)}
              value={Array.isArray(currentAnswer.value) ? (currentAnswer.value as number[]) : []}
              onChange={(value) => handleMatchingChange(currentQuestion, value)}
            />
          )}

          {question.type === "text" && (
            <div className="space-y-2">
              <Textarea
                placeholder="Type your answer here..."
                value={currentAnswer.value as string}
                onChange={(e) => handleTextChange(currentQuestion, e.target.value)}
                className="min-h-[200px] text-base"
              />
              <p className="text-xs text-muted-foreground">{(currentAnswer.value as string).length} characters</p>
            </div>
          )}

          {question.type === "memory-verse" && (
            <div className="space-y-3">
              <Textarea
                placeholder="Type the scripture from memory…"
                value={currentAnswer.value as string}
                onChange={(e) => handleTextChange(currentQuestion, e.target.value)}
                className="min-h-[180px] text-base leading-relaxed"
                spellCheck={false}
              />
              <div className="rounded-md bg-muted/50 p-3 text-sm text-muted-foreground">
                Capital letters and punctuation do not affect your score. Spelling and word order must match exactly.
              </div>
            </div>
          )}

          {question.type === "spelling" && (
            <div className="space-y-2">
              <Input
                value={currentAnswer.value as string}
                onChange={(e) => handleTextChange(currentQuestion, e.target.value)}
                placeholder="Type one answer…"
                autoComplete="off"
                spellCheck={false}
                aria-label="Spelling answer"
              />
              <p className="text-xs text-muted-foreground">
                Enter one answer. Capitalization does not affect your score; spelling and punctuation must match.
              </p>
            </div>
          )}

          {question.type === "ordered-list" && (() => {
            const expected = question.correctAnswers ?? []
            const completed = Array.isArray(currentAnswer.value) ? currentAnswer.value : []
            if (question.answerLayout === "reorderable") {
              return (
                <ReorderableListQuestion
                  key={question.id}
                  questionId={question.id}
                  items={expected}
                  value={completed as string[]}
                  onChange={(value) => handleReorderableListChange(currentQuestion, value)}
                  placeholder={question.orderedListHint?.trim() || "Type the next item…"}
                />
              )
            }
            if (question.answerLayout === "paired") {
              return (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Enter the three matched pairs in any order. For each part, write the thing first,
                    followed by its supporting scripture.
                  </p>
                  {expected.map((_, index) => {
                    const pair = splitPairedAnswer(completed[index])
                    return (
                      <div key={index} className="rounded-lg border bg-muted/10 p-4">
                        <p className="mb-3 font-semibold">Part {index + 1}</p>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div className="space-y-2">
                            <Label htmlFor={`paired-thing-${question.id}-${index}`}>Thing</Label>
                            <Input
                              id={`paired-thing-${question.id}-${index}`}
                              value={pair.thing}
                              onChange={(event) =>
                                handlePairedAnswerChange(currentQuestion, index, "thing", event.target.value)
                              }
                              placeholder="e.g. Pride"
                              autoComplete="off"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor={`paired-scripture-${question.id}-${index}`}>
                              Supporting scripture
                            </Label>
                            <Input
                              id={`paired-scripture-${question.id}-${index}`}
                              value={pair.scripture}
                              onChange={(event) =>
                                handlePairedAnswerChange(currentQuestion, index, "scripture", event.target.value)
                              }
                              placeholder="e.g. Proverbs 16:18"
                              autoComplete="off"
                            />
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )
            }
            const isComplete = completed.length === expected.length && expected.length > 0
            const inputHint = question.orderedListHint?.trim() || "Type the next item…"
            return (
              <div className="space-y-4">
                <div className="grid gap-2 sm:grid-cols-2">
                  {expected.map((_, index) => (
                    <div
                      key={index}
                      className={`flex min-h-11 items-center gap-3 rounded-md border px-3 py-2 ${
                        index < completed.length
                          ? "border-green-300 dark:border-green-500/40 bg-green-50 dark:bg-green-500/10 text-green-800 dark:text-green-300"
                          : index === completed.length
                            ? "border-primary bg-primary/5"
                            : "bg-muted/20 text-muted-foreground"
                      }`}
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-background text-xs font-semibold">
                        {index + 1}
                      </span>
                      {index < completed.length ? (
                        <>
                          <span className="font-medium">{completed[index]}</span>
                          <CheckCircle2 className="ml-auto h-4 w-4 text-green-600 dark:text-green-400" />
                        </>
                      ) : index === completed.length ? (
                        <span className="text-sm font-medium">Enter this item below</span>
                      ) : (
                        <span className="text-sm">Waiting…</span>
                      )}
                    </div>
                  ))}
                </div>

                {isComplete ? (
                  <div className="flex items-center gap-2 rounded-md border border-green-300 dark:border-green-500/40 bg-green-50 dark:bg-green-500/10 p-4 text-green-800 dark:text-green-300">
                    <CheckCircle2 className="h-5 w-5" />
                    <span className="font-medium">All {expected.length} items are correct and in order.</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label htmlFor={`ordered-${question.id}`}>
                      Item {completed.length + 1} of {expected.length}
                    </Label>
                    <Input
                      key={`${question.id}-${completed.length}`}
                      id={`ordered-${question.id}`}
                      value={orderedDrafts[question.id] ?? ""}
                      onChange={(e) => handleOrderedChange(currentQuestion, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault()
                          handleOrderedEnter(currentQuestion)
                        }
                      }}
                      placeholder={inputHint}
                      autoComplete="off"
                      spellCheck={false}
                      autoFocus
                    />
                    <p className="text-xs text-muted-foreground">
                      A correct entry is confirmed automatically, then the field advances to the next item.
                    </p>
                    {orderedErrors[question.id] && (
                      <p className="text-sm text-destructive">{orderedErrors[question.id]}</p>
                    )}
                  </div>
                )}
              </div>
            )
          })()}

          {question.type === "file" && (
            <div className="space-y-4">
              {currentAnswer.value ? (
                <div className="border-2 border-dashed rounded-lg p-6 bg-muted/20">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <FileText className="w-8 h-8 text-primary" />
                      <div>
                        <p className="font-medium">{(currentAnswer.value as any).fileName}</p>
                        <p className="text-sm text-muted-foreground">
                          {((currentAnswer.value as any).fileSize / 1024).toFixed(2)} KB
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveFile(currentQuestion)}
                      className="text-destructive hover:text-destructive"
                    >
                      <X className="w-5 h-5" />
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="border-2 border-dashed rounded-lg p-8 text-center">
                  <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground mb-4">
                    Upload your file
                    {question.acceptedFileTypes && ` (${question.acceptedFileTypes.join(", ")})`}
                  </p>
                  <Input
                    type="file"
                    accept={question.acceptedFileTypes?.join(",")}
                    onChange={(e) => handleFileUpload(currentQuestion, e)}
                    className="max-w-xs mx-auto"
                  />
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="mb-6 flex items-center justify-between">
        <p className={cn("text-sm", unansweredCount > 0 ? "text-amber-700 dark:text-amber-400" : "text-muted-foreground")}>
          {answeredCount} of {assessment.questions.length} questions answered
          {unansweredCount > 0 && ` · ${unansweredCount} still unanswered`}
        </p>
      </div>

      <div className="flex gap-3">
        <Button variant="outline" onClick={handlePrevious} disabled={currentQuestion === 0}>
          Previous
        </Button>

        <div className="flex-1" />

        {currentQuestion < assessment.questions.length - 1 ? (
          <Button onClick={handleNext}>
            {isCurrentQuestionAnswered ? "Next" : "Skip for now"}
            <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        ) : (
          <Button
            onClick={handleSubmitRequest}
            variant="secondary"
            disabled={submitting}
          >
            <Check className="w-4 h-4 mr-2" />
            {submitting
              ? "Submitting..."
              : `Submit ${assessment.type === "quiz" ? "Quiz" : assessment.type === "assignment" ? "Assignment" : "Test"}`}
          </Button>
        )}
      </div>

      <Dialog open={submitWarningOpen} onOpenChange={setSubmitWarningOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <TriangleAlert className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              Unanswered questions
            </DialogTitle>
            <DialogDescription>
              You still have {unansweredCount} unanswered {unansweredCount === 1 ? "question" : "questions"}.
              Blank or incomplete responses will be submitted as they are and may receive no credit.
            </DialogDescription>
          </DialogHeader>

          <div>
            <p className="mb-2 text-sm font-medium">Go directly to an unanswered question:</p>
            <div className="flex max-h-36 flex-wrap gap-2 overflow-y-auto py-1">
              {unansweredQuestionIndexes.map((index) => (
                <Button
                  key={index}
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  onClick={() => {
                    setCurrentQuestion(index)
                    setSubmitWarningOpen(false)
                  }}
                  aria-label={`Review unanswered question ${index + 1}`}
                >
                  {index + 1}
                </Button>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={reviewFirstUnansweredQuestion}>
              Review questions
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setSubmitWarningOpen(false)
                void handleSubmit(false)
              }}
              disabled={submitting}
            >
              {submitting ? "Submitting..." : "Submit anyway"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}
