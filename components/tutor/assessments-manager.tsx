"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Pencil, Trash2, Clock, HelpCircle, X, Calendar, ChevronUp, ChevronDown, Check, Trophy } from "lucide-react"
import { ClipboardList } from "lucide-react"
import { useQuery, useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"
import type { Doc, Id } from "@/convex/_generated/dataModel"
import { LockStatusBadge } from "@/components/access/lock-status-badge"
import { HiddenStatusBadge } from "@/components/access/hidden-status-badge"
import { ItemViews } from "@/components/tutor/item-views"
import { cn } from "@/lib/utils"
import { MathText } from "@/components/assessment/math-text"
import { MathInput, MathTextarea } from "@/components/tutor/math-fields"

type Question = Doc<"assessments">["questions"][number]
type AssessmentWithAccess = Doc<"assessments"> & { passwordProtected: boolean }

interface AssessmentsManagerProps {
  courseId: Id<"courses">
}

function multiSelectError(question: Partial<Question>) {
  const options = question.options ?? []
  const correctCount = question.correctOptions?.length ?? 0
  if (options.length < 2) return "Please add at least two options"
  if (options.some((option) => !option.trim())) return "Please fill in or remove empty options"
  if (correctCount === 0) return "Please tick at least one correct option"
  if (correctCount >= options.length) return "Please add at least one incorrect option"
  return null
}

function MultiSelectOptionsEditor({
  options,
  correctOptions,
  onChange,
}: {
  options: string[]
  correctOptions: number[]
  onChange: (next: { options: string[]; correctOptions: number[] }) => void
}) {
  const toggleCorrect = (index: number) =>
    onChange({
      options,
      correctOptions: correctOptions.includes(index)
        ? correctOptions.filter((item) => item !== index)
        : [...correctOptions, index].sort((a, b) => a - b),
    })
  const updateOption = (index: number, value: string) =>
    onChange({ options: options.map((option, i) => (i === index ? value : option)), correctOptions })
  const removeOption = (index: number) =>
    onChange({
      options: options.filter((_, i) => i !== index),
      correctOptions: correctOptions
        .filter((item) => item !== index)
        .map((item) => (item > index ? item - 1 : item)),
    })

  return (
    <div className="space-y-2">
      <Label>Options</Label>
      <p className="text-xs text-muted-foreground">
        Tick every correct option. Students must pick exactly that many and earn credit for each correct pick.
      </p>
      {options.map((option, index) => {
        const isCorrect = correctOptions.includes(index)
        return (
          <div key={index} className="flex items-center gap-2">
            <button
              type="button"
              role="checkbox"
              aria-checked={isCorrect}
              aria-label={`Mark option ${String.fromCharCode(65 + index)} as correct`}
              onClick={() => toggleCorrect(index)}
              className={cn(
                "flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 transition-colors",
                isCorrect
                  ? "border-green-600 bg-green-600 text-white"
                  : "border-muted-foreground/40 hover:border-green-600",
              )}
            >
              {isCorrect && <Check className="h-4 w-4" />}
            </button>
            <MathInput
              placeholder={`Option ${index + 1}`}
              value={option}
              onChange={(e) => updateOption(index, e.target.value)}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              title="Remove option"
              disabled={options.length <= 2}
              onClick={() => removeOption(index)}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        )
      })}
      <div className="flex items-center justify-between">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onChange({ options: [...options, ""], correctOptions })}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Option
        </Button>
        <span className="text-xs text-muted-foreground">
          {correctOptions.length} of {options.length} marked correct
        </span>
      </div>
    </div>
  )
}

// Editors keep matching questions in a canonical shape: options start with each prompt's answer in
// prompt order, followed by any distractors.
function toCanonicalMatching(question: Partial<Question>) {
  const prompts = question.matchPrompts ?? []
  const options = question.options ?? []
  const matches = question.correctMatches ?? []
  const pairAnswers = prompts.map((_, i) => options[matches[i]] ?? "")
  const distractors = options.filter((_, i) => !matches.includes(i))
  return {
    matchPrompts: [...prompts],
    options: [...pairAnswers, ...distractors],
    correctMatches: prompts.map((_, i) => i),
  }
}

function matchingDraft(question: Partial<Question>) {
  const prompts = question.matchPrompts ?? ["", ""]
  const options = question.matchPrompts ? question.options ?? [] : ["", ""]
  return {
    prompts,
    answers: prompts.map((_, i) => options[i] ?? ""),
    distractors: options.slice(prompts.length),
  }
}

function matchingFields(question: Partial<Question>) {
  const { prompts, answers, distractors } = matchingDraft(question)
  return {
    matchPrompts: prompts.map((prompt) => prompt.trim()),
    options: [
      ...answers.map((answer) => answer.trim()),
      ...distractors.map((answer) => answer.trim()).filter(Boolean),
    ],
    correctMatches: prompts.map((_, i) => i),
  }
}

function matchingError(question: Partial<Question>) {
  const { matchPrompts, options } = matchingFields(question)
  if (matchPrompts.length < 2) return "Please add at least two pairs"
  if (matchPrompts.some((prompt) => !prompt) || options.slice(0, matchPrompts.length).some((answer) => !answer)) {
    return "Please fill in every field and its answer"
  }
  const normalized = options.map((answer) => answer.toLocaleLowerCase())
  if (new Set(normalized).size !== normalized.length) return "Each answer must be different"
  return null
}

function MatchingPairsEditor({
  question,
  onChange,
}: {
  question: Partial<Question>
  onChange: (next: Pick<Question, "matchPrompts" | "options" | "correctMatches">) => void
}) {
  const { prompts, answers, distractors } = matchingDraft(question)
  const emit = (nextPrompts: string[], nextAnswers: string[], nextDistractors: string[]) =>
    onChange({
      matchPrompts: nextPrompts,
      options: [...nextAnswers, ...nextDistractors],
      correctMatches: nextPrompts.map((_, i) => i),
    })

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Fields and Correct Answers</Label>
        <p className="text-xs text-muted-foreground">
          Students drag each answer into its field. Answers are shuffled for every attempt.
        </p>
        {prompts.map((prompt, index) => (
          <div key={index} className="flex items-center gap-2">
            <MathInput
              placeholder={`Field ${index + 1}, e.g. Babylon`}
              value={prompt}
              onChange={(e) =>
                emit(prompts.map((p, i) => (i === index ? e.target.value : p)), answers, distractors)
              }
            />
            <span className="text-muted-foreground" aria-hidden="true">
              →
            </span>
            <MathInput
              placeholder="Correct answer, e.g. Head of gold"
              value={answers[index]}
              onChange={(e) =>
                emit(prompts, answers.map((a, i) => (i === index ? e.target.value : a)), distractors)
              }
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              title="Remove pair"
              disabled={prompts.length <= 2}
              onClick={() =>
                emit(
                  prompts.filter((_, i) => i !== index),
                  answers.filter((_, i) => i !== index),
                  distractors,
                )
              }
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => emit([...prompts, ""], [...answers, ""], distractors)}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Pair
        </Button>
      </div>
      <div>
        <Label>Extra Answers (Optional)</Label>
        <MathTextarea
          className="min-h-20"
          placeholder={"Assyria\nEgypt"}
          value={distractors.join("\n")}
          onChange={(e) => emit(prompts, answers, e.target.value.split("\n"))}
        />
        <p className="mt-1 text-xs text-muted-foreground">
          One per line. These appear in the answer bank but belong in no field.
        </p>
      </div>
    </div>
  )
}

// The due-date field shows local time ("2026-12-20T17:00"); store it in UTC so the server, which
// submits unfinished answers at the due date, knows the exact moment.
function toStoredDueDate(localValue: string) {
  if (!localValue) return undefined
  const time = new Date(localValue)
  return Number.isNaN(time.getTime()) ? undefined : time.toISOString()
}

function toDateTimeInputValue(stored: string | undefined) {
  if (!stored) return ""
  const time = new Date(stored)
  if (Number.isNaN(time.getTime())) return ""
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${time.getFullYear()}-${pad(time.getMonth() + 1)}-${pad(time.getDate())}T${pad(time.getHours())}:${pad(time.getMinutes())}`
}

export function AssessmentsManager({ courseId }: AssessmentsManagerProps) {
  const assessments = useQuery(api.assessments.listByCourse, { courseId }) ?? []
  const activity = useQuery(api.views.courseActivity, { courseId })
  const createAssessment = useMutation(api.assessments.create)
  const updateAssessment = useMutation(api.assessments.update)
  const removeAssessment = useMutation(api.assessments.remove)

  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingAssessment, setEditingAssessment] = useState<AssessmentWithAccess | null>(null)
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "quiz" as "quiz" | "assignment" | "test",
    timeLimit: 30,
    dueDate: "",
    leaderboardEnabled: false,
    locked: false,
    hidden: false,
    password: "",
    removePassword: false,
  })
  const [questions, setQuestions] = useState<Question[]>([])
  const [currentQuestion, setCurrentQuestion] = useState<Partial<Question>>({
    type: "multiple-choice",
    question: "",
    points: 10,
    options: ["", "", "", ""],
    correctAnswer: 0,
  })
  const [editingQuestionIndex, setEditingQuestionIndex] = useState<number | null>(null)
  const [questionDraft, setQuestionDraft] = useState<Partial<Question>>({})

  const handleCreate = async () => {
    if (questions.length === 0) {
      alert("Please add at least one question")
      return
    }
    if (formData.password && formData.password.length < 4) {
      alert("Assessment passwords must be at least 4 characters")
      return
    }
    await createAssessment({
      courseId,
      title: formData.title,
      description: formData.description,
      type: formData.type,
      questions,
      timeLimit: formData.type === "assignment" ? undefined : formData.timeLimit,
      dueDate: formData.type === "assignment" ? toStoredDueDate(formData.dueDate) : undefined,
      leaderboardEnabled: formData.type === "quiz" && formData.leaderboardEnabled,
      locked: formData.locked,
      hidden: formData.hidden,
      password: formData.password || undefined,
    })
    setIsCreateOpen(false)
    resetForm()
  }

  const handleUpdate = async () => {
    if (!editingAssessment || questions.length === 0) return
    if (formData.password && formData.password.length < 4) {
      alert("Assessment passwords must be at least 4 characters")
      return
    }
    await updateAssessment({
      id: editingAssessment._id,
      title: formData.title,
      description: formData.description,
      type: formData.type,
      questions,
      timeLimit: formData.type === "assignment" ? undefined : formData.timeLimit,
      dueDate: formData.type === "assignment" ? toStoredDueDate(formData.dueDate) : undefined,
      leaderboardEnabled: formData.type === "quiz" && formData.leaderboardEnabled,
      locked: formData.locked,
      hidden: formData.hidden,
      password: formData.password || undefined,
      removePassword: formData.removePassword,
    })
    setEditingAssessment(null)
    resetForm()
  }

  const handleDelete = async (id: Id<"assessments">) => {
    if (confirm("Are you sure you want to delete this assessment?")) {
      await removeAssessment({ id })
    }
  }

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      type: "quiz",
      timeLimit: 30,
      dueDate: "",
      leaderboardEnabled: false,
      locked: false,
      hidden: false,
      password: "",
      removePassword: false,
    })
    setQuestions([])
    setCurrentQuestion({
      type: "multiple-choice",
      question: "",
      points: 10,
      options: ["", "", "", ""],
      correctAnswer: 0,
    })
    setEditingQuestionIndex(null)
    setQuestionDraft({})
  }

  const startEditQuestion = (index: number) => {
    const q = questions[index]
    setEditingQuestionIndex(index)
    setQuestionDraft({
      ...q,
      options: q.options ? [...q.options] : ["", "", "", ""],
      correctOptions: q.correctOptions ? [...q.correctOptions] : [],
      acceptedFileTypes: q.acceptedFileTypes ? [...q.acceptedFileTypes] : undefined,
      ...(q.type === "matching" && toCanonicalMatching(q)),
    })
  }

  const cancelEditQuestion = () => {
    setEditingQuestionIndex(null)
    setQuestionDraft({})
  }

  const saveEditQuestion = () => {
    if (editingQuestionIndex === null) return
    if (!questionDraft.question?.trim()) {
      alert("Please enter a question")
      return
    }
    if (questionDraft.type === "memory-verse" && !questionDraft.correctText?.trim()) {
      alert("Please enter the correct scripture wording")
      return
    }
    if (
      questionDraft.type === "ordered-list" &&
      !questionDraft.correctAnswers?.some((answer) => answer.trim())
    ) {
      alert("Please enter at least one expected answer")
      return
    }
    if (
      questionDraft.type === "spelling" &&
      !questionDraft.correctAnswers?.some((answer) => answer.trim())
    ) {
      alert("Please enter at least one accepted answer")
      return
    }
    if (questionDraft.type === "multi-select") {
      const error = multiSelectError(questionDraft)
      if (error) {
        alert(error)
        return
      }
    }
    if (questionDraft.type === "matching") {
      const error = matchingError(questionDraft)
      if (error) {
        alert(error)
        return
      }
    }
    const original = questions[editingQuestionIndex]
    const updated: Question = {
      id: original.id,
      type: questionDraft.type ?? original.type,
      question: questionDraft.question,
      points: questionDraft.points && questionDraft.points > 0 ? questionDraft.points : original.points,
      ...((questionDraft.type ?? original.type) === original.type && original.dataDisplay
        ? { dataDisplay: original.dataDisplay }
        : {}),
      ...(questionDraft.type === "multiple-choice" && {
        options: questionDraft.options,
        correctAnswer: questionDraft.correctAnswer ?? 0,
        explanation: questionDraft.explanation,
      }),
      ...(questionDraft.type === "file" && {
        acceptedFileTypes: questionDraft.acceptedFileTypes ?? original.acceptedFileTypes ?? [".pdf", ".doc", ".docx"],
      }),
      ...(questionDraft.type === "memory-verse" && {
        correctText: questionDraft.correctText?.trim(),
      }),
      ...(questionDraft.type === "ordered-list" && {
        correctAnswers: questionDraft.correctAnswers?.map((answer) => answer.trim()).filter(Boolean),
        orderedListHint: questionDraft.orderedListHint?.trim() || undefined,
        answerLayout: questionDraft.answerLayout,
      }),
      ...(questionDraft.type === "spelling" && {
        correctAnswers: questionDraft.correctAnswers?.map((answer) => answer.trim()).filter(Boolean),
      }),
      ...(questionDraft.type === "multi-select" && {
        options: questionDraft.options?.map((option) => option.trim()),
        correctOptions: questionDraft.correctOptions,
        explanation: questionDraft.explanation,
      }),
      ...(questionDraft.type === "matching" && {
        ...matchingFields(questionDraft),
        explanation: questionDraft.explanation,
      }),
    }
    const next = [...questions]
    next[editingQuestionIndex] = updated
    setQuestions(next)
    cancelEditQuestion()
  }

  const updateDraftOption = (i: number, value: string) => {
    const opts = [...(questionDraft.options || ["", "", "", ""])]
    opts[i] = value
    setQuestionDraft({ ...questionDraft, options: opts })
  }

  const moveQuestion = (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= questions.length) return
    const next = [...questions]
    ;[next[index], next[target]] = [next[target], next[index]]
    setQuestions(next)
    if (editingQuestionIndex === index) setEditingQuestionIndex(target)
    else if (editingQuestionIndex === target) setEditingQuestionIndex(index)
  }

  const openEdit = (assessment: AssessmentWithAccess) => {
    setEditingAssessment(assessment)
    setFormData({
      title: assessment.title,
      description: assessment.description,
      type: assessment.type,
      timeLimit: assessment.timeLimit || 30,
      dueDate: toDateTimeInputValue(assessment.dueDate),
      leaderboardEnabled: assessment.leaderboardEnabled ?? false,
      locked: assessment.locked ?? false,
      hidden: assessment.hidden ?? false,
      password: "",
      removePassword: false,
    })
    setQuestions([...assessment.questions])
  }

  const addQuestion = () => {
    if (!currentQuestion.question) {
      alert("Please enter a question")
      return
    }
    if (currentQuestion.type === "memory-verse" && !currentQuestion.correctText?.trim()) {
      alert("Please enter the correct scripture wording")
      return
    }
    if (
      currentQuestion.type === "ordered-list" &&
      !currentQuestion.correctAnswers?.some((answer) => answer.trim())
    ) {
      alert("Please enter at least one expected answer")
      return
    }
    if (
      currentQuestion.type === "spelling" &&
      !currentQuestion.correctAnswers?.some((answer) => answer.trim())
    ) {
      alert("Please enter at least one accepted answer")
      return
    }
    if (currentQuestion.type === "multi-select") {
      const error = multiSelectError(currentQuestion)
      if (error) {
        alert(error)
        return
      }
    }
    if (currentQuestion.type === "matching") {
      const error = matchingError(currentQuestion)
      if (error) {
        alert(error)
        return
      }
    }

    const newQuestion: Question = {
      id: Date.now().toString(),
      type: currentQuestion.type!,
      question: currentQuestion.question,
      points: currentQuestion.points || 10,
      ...(currentQuestion.dataDisplay && { dataDisplay: currentQuestion.dataDisplay }),
      ...(currentQuestion.type === "multiple-choice" && {
        options: currentQuestion.options,
        correctAnswer: currentQuestion.correctAnswer,
        explanation: currentQuestion.explanation,
      }),
      ...(currentQuestion.type === "file" && {
        acceptedFileTypes: currentQuestion.acceptedFileTypes || [".pdf", ".doc", ".docx"],
      }),
      ...(currentQuestion.type === "memory-verse" && {
        correctText: currentQuestion.correctText?.trim(),
      }),
      ...(currentQuestion.type === "ordered-list" && {
        correctAnswers: currentQuestion.correctAnswers?.map((answer) => answer.trim()).filter(Boolean),
        orderedListHint: currentQuestion.orderedListHint?.trim() || undefined,
        answerLayout: currentQuestion.answerLayout,
      }),
      ...(currentQuestion.type === "spelling" && {
        correctAnswers: currentQuestion.correctAnswers?.map((answer) => answer.trim()).filter(Boolean),
      }),
      ...(currentQuestion.type === "multi-select" && {
        options: currentQuestion.options?.map((option) => option.trim()),
        correctOptions: currentQuestion.correctOptions,
        explanation: currentQuestion.explanation,
      }),
      ...(currentQuestion.type === "matching" && {
        ...matchingFields(currentQuestion),
        explanation: currentQuestion.explanation,
      }),
    }

    setQuestions([...questions, newQuestion])
    setCurrentQuestion({
      type: "multiple-choice",
      question: "",
      points: 10,
      options: ["", "", "", ""],
      correctAnswer: 0,
    })
  }

  const removeQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index))
  }

  const updateOption = (index: number, value: string) => {
    const newOptions = [...(currentQuestion.options || [])]
    newOptions[index] = value
    setCurrentQuestion({ ...currentQuestion, options: newOptions })
  }

  const getAssessmentTypeLabel = (type: string) => type.charAt(0).toUpperCase() + type.slice(1)

  const getAssessmentTypeBadge = (type: string) => {
    const badges = {
      quiz: "bg-blue-100 dark:bg-blue-500/15 text-blue-700 dark:text-blue-400",
      assignment: "bg-green-100 dark:bg-green-500/15 text-green-700 dark:text-green-400",
      test: "bg-purple-100 dark:bg-purple-500/15 text-purple-700 dark:text-purple-400",
    }
    return badges[type as keyof typeof badges] || "bg-gray-100 dark:bg-gray-500/15 text-gray-700 dark:text-gray-400"
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">Assessments</h2>
          <p className="text-muted-foreground">Create and manage quizzes, assignments, and tests</p>
        </div>
        <Dialog
          open={isCreateOpen || !!editingAssessment}
          onOpenChange={(open) => {
            setIsCreateOpen(open)
            if (!open) {
              setEditingAssessment(null)
              resetForm()
            }
          }}
        >
          <DialogTrigger asChild>
            <Button className="bg-blue-600 text-white hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Create Assessment
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingAssessment ? "Edit Assessment" : "Create New Assessment"}</DialogTitle>
              <DialogDescription>Add assessment details and questions</DialogDescription>
            </DialogHeader>
            <div className="space-y-6">
              <div className="grid gap-4">
                <div>
                  <Label htmlFor="assessment-type">Assessment Type</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value: any) => setFormData({ ...formData, type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="quiz">Quiz (Timed in minutes)</SelectItem>
                      <SelectItem value="assignment">Assignment (Deadline)</SelectItem>
                      <SelectItem value="test">Test (Long timed assessment)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="assessment-title">Title</Label>
                  <Input
                    id="assessment-title"
                    placeholder="e.g., Python Basics Quiz"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="assessment-description">Description</Label>
                  <Textarea
                    id="assessment-description"
                    placeholder="Brief description of the assessment"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                {formData.type === "assignment" ? (
                  <div>
                    <Label htmlFor="due-date">Due Date</Label>
                    <Input
                      id="due-date"
                      type="datetime-local"
                      value={formData.dueDate}
                      onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    />
                  </div>
                ) : (
                  <div>
                    <Label htmlFor="time-limit">Time Limit (minutes)</Label>
                    <Input
                      id="time-limit"
                      type="number"
                      min="5"
                      value={formData.timeLimit}
                      onChange={(e) => setFormData({ ...formData, timeLimit: Number.parseInt(e.target.value) })}
                    />
                  </div>
                )}
                {formData.type === "quiz" && (
                  <label className="flex items-start gap-3 rounded-lg border p-4">
                    <input
                      type="checkbox"
                      className="mt-1"
                      checked={formData.leaderboardEnabled}
                      onChange={(e) => setFormData({ ...formData, leaderboardEnabled: e.target.checked })}
                    />
                    <span>
                      <span className="block font-medium">Show leaderboard</span>
                      <span className="block text-sm text-muted-foreground">
                        Students can compare everyone&apos;s latest and first-attempt scores.
                      </span>
                    </span>
                  </label>
                )}
                <label className="flex items-start gap-3 rounded-lg border p-4">
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={formData.locked}
                    onChange={(e) => setFormData({ ...formData, locked: e.target.checked })}
                  />
                  <span>
                    <span className="block font-medium">Lock assessment</span>
                    <span className="block text-sm text-muted-foreground">
                      Students can see it, but cannot open or submit it.
                    </span>
                  </span>
                </label>
                <label className="flex items-start gap-3 rounded-lg border p-4">
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={formData.hidden}
                    onChange={(e) => setFormData({ ...formData, hidden: e.target.checked })}
                  />
                  <span>
                    <span className="block font-medium">Hide assessment</span>
                    <span className="block text-sm text-muted-foreground">
                      Removes it from every student view and blocks direct links.
                    </span>
                  </span>
                </label>
                <div>
                  <Label htmlFor="assessment-password">
                    {editingAssessment?.passwordProtected ? "Replace Access Password" : "Access Password (Optional)"}
                  </Label>
                  <Input
                    id="assessment-password"
                    type="password"
                    minLength={4}
                    maxLength={128}
                    placeholder={editingAssessment?.passwordProtected ? "Leave blank to keep current password" : "At least 4 characters"}
                    value={formData.password}
                    disabled={formData.removePassword}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Students must enter this in addition to any course password.
                  </p>
                  {editingAssessment?.passwordProtected && (
                    <label className="mt-2 flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={formData.removePassword}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            removePassword: e.target.checked,
                            password: e.target.checked ? "" : formData.password,
                          })
                        }
                      />
                      Remove assessment password
                    </label>
                  )}
                </div>
              </div>

              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">Questions ({questions.length})</h3>

                {questions.map((q, index) => {
                  const isEditing = editingQuestionIndex === index
                  return (
                    <Card
                      key={q.id ?? index}
                      className={`mb-3 ${isEditing ? "border-blue-500 ring-1 ring-blue-200 dark:ring-blue-500/30" : ""}`}
                    >
                      <CardContent className="p-4">
                        {isEditing ? (
                          <div className="space-y-4">
                            <div className="flex items-center justify-between">
                              <span className="font-semibold">Editing Q{index + 1}</span>
                              <span className="text-xs text-muted-foreground">
                                Save or cancel before editing another question
                              </span>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label>Question Type</Label>
                                <Select
                                  value={questionDraft.type}
                                  onValueChange={(value: any) =>
                                    setQuestionDraft({ ...questionDraft, type: value })
                                  }
                                >
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="multiple-choice">Multiple Choice</SelectItem>
                                    <SelectItem value="text">Text Answer</SelectItem>
                                    <SelectItem value="file">File Upload</SelectItem>
                                    <SelectItem value="ordered-list">Ordered List</SelectItem>
                                    <SelectItem value="memory-verse">Memory Scripture</SelectItem>
                                    <SelectItem value="spelling">Spelling</SelectItem>
                                    <SelectItem value="multi-select">Pick Several</SelectItem>
                                    <SelectItem value="matching">Drag &amp; Drop Matching</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div>
                                <Label>Points</Label>
                                <Input
                                  type="number"
                                  min="1"
                                  value={questionDraft.points ?? 1}
                                  onChange={(e) =>
                                    setQuestionDraft({
                                      ...questionDraft,
                                      points: Number.parseInt(e.target.value) || 1,
                                    })
                                  }
                                />
                              </div>
                            </div>
                            <div>
                              <Label>Question</Label>
                              <MathTextarea
                                value={questionDraft.question || ""}
                                onChange={(e) =>
                                  setQuestionDraft({ ...questionDraft, question: e.target.value })
                                }
                              />
                            </div>
                            {questionDraft.type === "multiple-choice" && (
                              <>
                                <div>
                                  <Label>Options</Label>
                                  <div className="space-y-2">
                                    {(questionDraft.options ?? ["", "", "", ""]).map((opt, i) => (
                                      <div key={i} className="flex items-center gap-2">
                                        <span className="text-sm w-6">{String.fromCharCode(65 + i)}.</span>
                                        <MathInput
                                          placeholder={`Option ${i + 1}`}
                                          value={opt}
                                          onChange={(e) => updateDraftOption(i, e.target.value)}
                                        />
                                      </div>
                                    ))}
                                  </div>
                                </div>
                                <div>
                                  <Label>Correct Answer</Label>
                                  <Select
                                    value={(questionDraft.correctAnswer ?? 0).toString()}
                                    onValueChange={(value) =>
                                      setQuestionDraft({
                                        ...questionDraft,
                                        correctAnswer: Number.parseInt(value),
                                      })
                                    }
                                  >
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {(questionDraft.options ?? []).map((_, i) => (
                                        <SelectItem key={i} value={i.toString()}>
                                          Option {String.fromCharCode(65 + i)}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div>
                                  <Label>Explanation (Optional)</Label>
                                  <MathTextarea
                                    value={questionDraft.explanation ?? ""}
                                    onChange={(e) =>
                                      setQuestionDraft({ ...questionDraft, explanation: e.target.value })
                                    }
                                  />
                                </div>
                              </>
                            )}
                            {questionDraft.type === "file" && (
                              <div>
                                <Label>Accepted File Types</Label>
                                <Input
                                  placeholder="e.g., .py, .java, .pdf"
                                  value={questionDraft.acceptedFileTypes?.join(", ") ?? ""}
                                  onChange={(e) =>
                                    setQuestionDraft({
                                      ...questionDraft,
                                      acceptedFileTypes: e.target.value
                                        .split(",")
                                        .map((s) => s.trim())
                                        .filter(Boolean),
                                    })
                                  }
                                />
                              </div>
                            )}
                            {questionDraft.type === "memory-verse" && (
                              <div>
                                <Label>Correct Wording</Label>
                                <Textarea
                                  className="min-h-28"
                                  placeholder="Enter the scripture exactly as it should be spelled"
                                  value={questionDraft.correctText ?? ""}
                                  onChange={(e) =>
                                    setQuestionDraft({ ...questionDraft, correctText: e.target.value })
                                  }
                                />
                                <p className="mt-1 text-xs text-muted-foreground">
                                  Grading ignores capitalization and punctuation, but checks spelling and word order.
                                </p>
                              </div>
                            )}
                            {questionDraft.type === "ordered-list" && (
                              <div className="space-y-4">
                                <div>
                                  <Label>Correct Answers in Order</Label>
                                  <Textarea
                                    className="min-h-32"
                                    placeholder={"Genesis\nExodus\nLeviticus"}
                                    value={questionDraft.correctAnswers?.join("\n") ?? ""}
                                    onChange={(e) =>
                                      setQuestionDraft({
                                        ...questionDraft,
                                        correctAnswers: e.target.value.split("\n"),
                                      })
                                    }
                                  />
                                  <p className="mt-1 text-xs text-muted-foreground">Enter one answer per line.</p>
                                </div>
                                <div>
                                  <Label>Student Hint (Optional)</Label>
                                  <Input
                                    placeholder="e.g., Type the next book…"
                                    value={questionDraft.orderedListHint ?? ""}
                                    onChange={(e) =>
                                      setQuestionDraft({
                                        ...questionDraft,
                                        orderedListHint: e.target.value,
                                      })
                                    }
                                  />
                                  <p className="mt-1 text-xs text-muted-foreground">
                                    Shown inside the answer field. The default is “Type the next item…”
                                  </p>
                                </div>
                              </div>
                            )}
                            {questionDraft.type === "multi-select" && (
                              <>
                                <MultiSelectOptionsEditor
                                  options={questionDraft.options ?? ["", "", "", ""]}
                                  correctOptions={questionDraft.correctOptions ?? []}
                                  onChange={({ options, correctOptions }) =>
                                    setQuestionDraft({ ...questionDraft, options, correctOptions })
                                  }
                                />
                                <div>
                                  <Label>Explanation (Optional)</Label>
                                  <MathTextarea
                                    value={questionDraft.explanation ?? ""}
                                    onChange={(e) =>
                                      setQuestionDraft({ ...questionDraft, explanation: e.target.value })
                                    }
                                  />
                                </div>
                              </>
                            )}
                            {questionDraft.type === "matching" && (
                              <>
                                <MatchingPairsEditor
                                  question={questionDraft}
                                  onChange={(fields) => setQuestionDraft({ ...questionDraft, ...fields })}
                                />
                                <div>
                                  <Label>Explanation (Optional)</Label>
                                  <MathTextarea
                                    value={questionDraft.explanation ?? ""}
                                    onChange={(e) =>
                                      setQuestionDraft({ ...questionDraft, explanation: e.target.value })
                                    }
                                  />
                                </div>
                              </>
                            )}
                            {questionDraft.type === "spelling" && (
                              <div>
                                <Label>Accepted Answers</Label>
                                <Textarea
                                  className="min-h-28"
                                  placeholder={"Joseph of Arimathea\nJoseph"}
                                  value={questionDraft.correctAnswers?.join("\n") ?? ""}
                                  onChange={(e) =>
                                    setQuestionDraft({
                                      ...questionDraft,
                                      correctAnswers: e.target.value.split("\n"),
                                    })
                                  }
                                />
                                <p className="mt-1 text-xs text-muted-foreground">
                                  Enter one accepted answer per line, such as a full name and a short name. Capitalization is ignored; spelling and punctuation must match.
                                </p>
                              </div>
                            )}
                            <div className="flex justify-end gap-2">
                              <Button variant="outline" onClick={cancelEditQuestion}>
                                Cancel
                              </Button>
                              <Button onClick={saveEditQuestion}>
                                <Check className="w-4 h-4 mr-2" />
                                Save Question
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="font-semibold">Q{index + 1}:</span>
                                <span className="text-xs bg-blue-100 dark:bg-blue-500/15 text-blue-700 dark:text-blue-400 px-2 py-1 rounded">{q.type}</span>
                                <span className="text-xs text-muted-foreground">{q.points} points</span>
                              </div>
                              <p className="text-sm whitespace-pre-wrap"><MathText text={q.question} /></p>
                              {q.type === "multiple-choice" && (
                                <div className="mt-2 space-y-1">
                                  {q.options?.map((opt, i) => (
                                    <div key={i} className="text-xs flex items-center gap-2">
                                      <span className={i === q.correctAnswer ? "text-green-600 dark:text-green-400 font-semibold" : ""}>
                                        {String.fromCharCode(65 + i)}. {opt}
                                      </span>
                                      {i === q.correctAnswer && <span className="text-green-600 dark:text-green-400">(Correct)</span>}
                                    </div>
                                  ))}
                                </div>
                              )}
                              {q.type === "matching" && (
                                <div className="mt-2 space-y-1 text-xs">
                                  {q.matchPrompts?.map((prompt, i) => (
                                    <div key={i}>
                                      {prompt} →{" "}
                                      <span className="text-green-600 dark:text-green-400 font-semibold">
                                        {q.options?.[q.correctMatches?.[i] ?? -1]}
                                      </span>
                                    </div>
                                  ))}
                                  {(q.options?.length ?? 0) > (q.matchPrompts?.length ?? 0) && (
                                    <div className="text-muted-foreground">
                                      Extra answers:{" "}
                                      {q.options?.filter((_, i) => !q.correctMatches?.includes(i)).join(", ")}
                                    </div>
                                  )}
                                </div>
                              )}
                              {q.type === "multi-select" && (
                                <div className="mt-2 space-y-1">
                                  {q.options?.map((opt, i) => {
                                    const isCorrect = q.correctOptions?.includes(i) ?? false
                                    return (
                                      <div key={i} className="text-xs flex items-center gap-2">
                                        <span className={isCorrect ? "text-green-600 dark:text-green-400 font-semibold" : ""}>
                                          {String.fromCharCode(65 + i)}. {opt}
                                        </span>
                                        {isCorrect && <span className="text-green-600 dark:text-green-400">(Correct)</span>}
                                      </div>
                                    )
                                  })}
                                </div>
                              )}
                              {q.type === "file" && q.acceptedFileTypes && q.acceptedFileTypes.length > 0 && (
                                <p className="mt-2 text-xs text-muted-foreground">
                                  Accepts: {q.acceptedFileTypes.join(", ")}
                                </p>
                              )}
                              {q.type === "memory-verse" && q.correctText && (
                                <p className="mt-2 text-xs text-green-700 dark:text-green-400">Correct wording: {q.correctText}</p>
                              )}
                              {q.type === "ordered-list" && q.correctAnswers && (
                                <p className="mt-2 text-xs text-green-700 dark:text-green-400">
                                  {q.answerLayout === "paired" ? "Correct pairs: " : "Correct order: "}
                                  {q.correctAnswers.join(q.answerLayout === "paired" ? "; " : " → ")}
                                </p>
                              )}
                              {q.type === "spelling" && q.correctAnswers && (
                                <p className="mt-2 text-xs text-green-700 dark:text-green-400">
                                  Accepted answers: {q.correctAnswers.join("; ")}
                                </p>
                              )}
                              {q.explanation && (
                                <p className="mt-2 text-xs text-muted-foreground italic">
                                  Explanation: {q.explanation}
                                </p>
                              )}
                            </div>
                            <div className="flex flex-col items-center gap-1 ml-2">
                              <div className="flex gap-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  title="Move up"
                                  disabled={editingQuestionIndex !== null || index === 0}
                                  onClick={() => moveQuestion(index, -1)}
                                >
                                  <ChevronUp className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  title="Move down"
                                  disabled={editingQuestionIndex !== null || index === questions.length - 1}
                                  onClick={() => moveQuestion(index, 1)}
                                >
                                  <ChevronDown className="w-4 h-4" />
                                </Button>
                              </div>
                              <div className="flex gap-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  title="Edit question"
                                  disabled={editingQuestionIndex !== null}
                                  onClick={() => startEditQuestion(index)}
                                >
                                  <Pencil className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  title="Remove question"
                                  disabled={editingQuestionIndex !== null}
                                  onClick={() => removeQuestion(index)}
                                >
                                  <X className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )
                })}

                <Card className="bg-muted/50">
                  <CardHeader>
                    <CardTitle className="text-base">Add New Question</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="question-type">Question Type</Label>
                        <Select
                          value={currentQuestion.type}
                          onValueChange={(value: any) => setCurrentQuestion({ ...currentQuestion, type: value })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="multiple-choice">Multiple Choice</SelectItem>
                            <SelectItem value="text">Text Answer</SelectItem>
                            <SelectItem value="file">File Upload</SelectItem>
                            <SelectItem value="ordered-list">Ordered List</SelectItem>
                            <SelectItem value="memory-verse">Memory Scripture</SelectItem>
                            <SelectItem value="spelling">Spelling</SelectItem>
                            <SelectItem value="multi-select">Pick Several</SelectItem>
                            <SelectItem value="matching">Drag &amp; Drop Matching</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="question-points">Points</Label>
                        <Input
                          id="question-points"
                          type="number"
                          min="1"
                          value={currentQuestion.points}
                          onChange={(e) =>
                            setCurrentQuestion({ ...currentQuestion, points: Number.parseInt(e.target.value) })
                          }
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="question-text">Question</Label>
                      <MathTextarea
                        id="question-text"
                        placeholder="Enter your question"
                        value={currentQuestion.question}
                        onChange={(e) => setCurrentQuestion({ ...currentQuestion, question: e.target.value })}
                      />
                    </div>

                    {currentQuestion.type === "multiple-choice" && (
                      <>
                        <div>
                          <Label>Options</Label>
                          <div className="space-y-2">
                            {currentQuestion.options?.map((opt, i) => (
                              <div key={i} className="flex items-center gap-2">
                                <span className="text-sm w-6">{String.fromCharCode(65 + i)}.</span>
                                <MathInput
                                  placeholder={`Option ${i + 1}`}
                                  value={opt}
                                  onChange={(e) => updateOption(i, e.target.value)}
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="correct-answer">Correct Answer</Label>
                          <Select
                            value={currentQuestion.correctAnswer?.toString()}
                            onValueChange={(value) =>
                              setCurrentQuestion({ ...currentQuestion, correctAnswer: Number.parseInt(value) })
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {currentQuestion.options?.map((_, i) => (
                                <SelectItem key={i} value={i.toString()}>
                                  Option {String.fromCharCode(65 + i)}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="explanation">Explanation (Optional)</Label>
                          <MathTextarea
                            id="explanation"
                            placeholder="Explain the correct answer"
                            value={currentQuestion.explanation || ""}
                            onChange={(e) => setCurrentQuestion({ ...currentQuestion, explanation: e.target.value })}
                          />
                        </div>
                      </>
                    )}

                    {currentQuestion.type === "file" && (
                      <div>
                        <Label htmlFor="accepted-types">Accepted File Types</Label>
                        <Input
                          id="accepted-types"
                          placeholder="e.g., .py, .java, .pdf"
                          value={currentQuestion.acceptedFileTypes?.join(", ") || ""}
                          onChange={(e) =>
                            setCurrentQuestion({
                              ...currentQuestion,
                              acceptedFileTypes: e.target.value.split(",").map((s) => s.trim()),
                            })
                          }
                        />
                      </div>
                    )}

                    {currentQuestion.type === "memory-verse" && (
                      <div>
                        <Label htmlFor="correct-text">Correct Wording</Label>
                        <Textarea
                          id="correct-text"
                          className="min-h-28"
                          placeholder="Enter the scripture exactly as it should be spelled"
                          value={currentQuestion.correctText ?? ""}
                          onChange={(e) =>
                            setCurrentQuestion({ ...currentQuestion, correctText: e.target.value })
                          }
                        />
                        <p className="mt-1 text-xs text-muted-foreground">
                          Grading ignores capitalization and punctuation, but checks spelling and word order.
                        </p>
                      </div>
                    )}

                    {currentQuestion.type === "ordered-list" && (
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="correct-answers">Correct Answers in Order</Label>
                          <Textarea
                            id="correct-answers"
                            className="min-h-32"
                            placeholder={"Genesis\nExodus\nLeviticus"}
                            value={currentQuestion.correctAnswers?.join("\n") ?? ""}
                            onChange={(e) =>
                              setCurrentQuestion({
                                ...currentQuestion,
                                correctAnswers: e.target.value.split("\n"),
                              })
                            }
                          />
                          <p className="mt-1 text-xs text-muted-foreground">Enter one answer per line.</p>
                        </div>
                        <div>
                          <Label htmlFor="ordered-list-hint">Student Hint (Optional)</Label>
                          <Input
                            id="ordered-list-hint"
                            placeholder="e.g., Type the next book…"
                            value={currentQuestion.orderedListHint ?? ""}
                            onChange={(e) =>
                              setCurrentQuestion({
                                ...currentQuestion,
                                orderedListHint: e.target.value,
                              })
                            }
                          />
                          <p className="mt-1 text-xs text-muted-foreground">
                            Shown inside the answer field. The default is “Type the next item…”
                          </p>
                        </div>
                      </div>
                    )}
                    {currentQuestion.type === "multi-select" && (
                      <>
                        <MultiSelectOptionsEditor
                          options={currentQuestion.options ?? ["", "", "", ""]}
                          correctOptions={currentQuestion.correctOptions ?? []}
                          onChange={({ options, correctOptions }) =>
                            setCurrentQuestion({ ...currentQuestion, options, correctOptions })
                          }
                        />
                        <div>
                          <Label htmlFor="multi-select-explanation">Explanation (Optional)</Label>
                          <MathTextarea
                            id="multi-select-explanation"
                            placeholder="Explain the correct answers"
                            value={currentQuestion.explanation || ""}
                            onChange={(e) => setCurrentQuestion({ ...currentQuestion, explanation: e.target.value })}
                          />
                        </div>
                      </>
                    )}
                    {currentQuestion.type === "matching" && (
                      <>
                        <MatchingPairsEditor
                          question={currentQuestion}
                          onChange={(fields) => setCurrentQuestion({ ...currentQuestion, ...fields })}
                        />
                        <div>
                          <Label htmlFor="matching-explanation">Explanation (Optional)</Label>
                          <MathTextarea
                            id="matching-explanation"
                            placeholder="Explain the correct matches"
                            value={currentQuestion.explanation || ""}
                            onChange={(e) => setCurrentQuestion({ ...currentQuestion, explanation: e.target.value })}
                          />
                        </div>
                      </>
                    )}
                    {currentQuestion.type === "spelling" && (
                      <div>
                        <Label htmlFor="accepted-spellings">Accepted Answers</Label>
                        <Textarea
                          id="accepted-spellings"
                          className="min-h-28"
                          placeholder={"Joseph of Arimathea\nJoseph"}
                          value={currentQuestion.correctAnswers?.join("\n") ?? ""}
                          onChange={(e) =>
                            setCurrentQuestion({
                              ...currentQuestion,
                              correctAnswers: e.target.value.split("\n"),
                            })
                          }
                        />
                        <p className="mt-1 text-xs text-muted-foreground">
                          Enter one accepted answer per line, such as a full name and a short name. Capitalization is ignored; spelling and punctuation must match.
                        </p>
                      </div>
                    )}

                    <Button
                      onClick={addQuestion}
                      variant="outline"
                      className="w-full bg-transparent"
                      disabled={editingQuestionIndex !== null}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Question
                    </Button>
                  </CardContent>
                </Card>
              </div>

              {editingQuestionIndex !== null && (
                <p className="text-xs text-amber-600 dark:text-amber-400 text-center">
                  Save or cancel the open question edit before saving the assessment.
                </p>
              )}
              <Button
                onClick={editingAssessment ? handleUpdate : handleCreate}
                className="w-full"
                disabled={editingQuestionIndex !== null}
              >
                {editingAssessment ? "Save Changes" : "Create Assessment"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {assessments.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <ClipboardList className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No assessments yet</h3>
              <p className="text-muted-foreground">Create your first assessment to get started</p>
            </CardContent>
          </Card>
        ) : (
          assessments.map((assessment) => (
            <Card key={assessment._id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-3">
                      <CardTitle>{assessment.title}</CardTitle>
                      <span
                        className={`text-xs px-3 py-1 rounded-full font-medium ${getAssessmentTypeBadge(assessment.type)}`}
                      >
                        {getAssessmentTypeLabel(assessment.type)}
                      </span>
                      <LockStatusBadge locked={assessment.locked ?? false} />
                      <LockStatusBadge locked={assessment.passwordProtected} label="Password" />
                      <HiddenStatusBadge hidden={assessment.hidden ?? false} />
                      {assessment.type === "quiz" && assessment.leaderboardEnabled && (
                        <span title="Leaderboard enabled"><Trophy className="w-4 h-4 text-amber-500" /></span>
                      )}
                    </div>
                    <CardDescription className="mt-1">{assessment.description}</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" onClick={() => openEdit(assessment)}>
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="icon" onClick={() => handleDelete(assessment._id)}>
                      <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-6 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="w-4 h-4" />
                    <span>{assessment.questions.length} questions</span>
                  </div>
                  {assessment.type === "assignment" && assessment.dueDate ? (
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>Due: {new Date(assessment.dueDate).toLocaleDateString()}</span>
                    </div>
                  ) : assessment.timeLimit ? (
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      <span>{assessment.timeLimit} minutes</span>
                    </div>
                  ) : null}
                  <span className="text-xs">Created {new Date(assessment.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="mt-4 border-t pt-3">
                  <ItemViews activity={activity} itemType="assessment" itemId={assessment._id} />
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
