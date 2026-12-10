"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, XCircle, TrendingUp, Award, Clock, FileText, Download } from "lucide-react"
import { useQuery, useConvex } from "convex/react"
import { api } from "@/convex/_generated/api"
import type { Id } from "@/convex/_generated/dataModel"
import { downloadFromUrl } from "@/lib/download-file"
import { QuizLeaderboard } from "@/components/assessment/quiz-leaderboard"
import { AssessmentDataDisplay } from "@/components/assessment/data-display"
import { MathText } from "@/components/assessment/math-text"
import { ResultsPageLoading } from "@/components/loading/loading-states"
import { NotEnrolled } from "@/components/access/not-enrolled"

interface AssessmentResultsProps {
  courseId: string
  assessmentId: string
  attemptId?: string
}

function displayOrderedAnswer(value: string | number, paired: boolean) {
  if (!paired) return value
  const [thing = "", scripture = ""] = String(value).split("\t")
  return `${thing || "Not answered"} — ${scripture || "Not answered"}`
}

// Mirrors the server's ordered-list grading, which ignores case and punctuation.
function normalizeOrderedAnswer(value: string | number) {
  return String(value)
    .normalize("NFKC")
    .toLocaleLowerCase("en")
    .replace(/\p{Pd}/gu, " ")
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
}

export function AssessmentResults({ courseId, assessmentId, attemptId }: AssessmentResultsProps) {
  const convex = useConvex()
  const attempt = useQuery(
    api.attempts.get,
    attemptId ? { id: attemptId as Id<"assessmentAttempts"> } : "skip",
  )
  const assessment = useQuery(api.assessments.get, { id: assessmentId as Id<"assessments"> })
  const course = useQuery(api.courses.get, { id: courseId as Id<"courses"> })

  const handleDownloadFile = async (file: { storageId: Id<"_storage">; fileName: string }) => {
    const url = await convex.query(api.files.getUrl, { storageId: file.storageId })
    if (!url) {
      alert("File not available")
      return
    }
    try {
      await downloadFromUrl(url, file.fileName)
    } catch (err) {
      alert(`Download failed: ${err instanceof Error ? err.message : "Unknown error"}`)
    }
  }

  if (course && !course.enrolled) {
    return <NotEnrolled course={course} />
  }

  if (!attempt || !assessment || !course) {
    return <ResultsPageLoading />
  }

  const totalPoints = assessment.questions.reduce((acc, q) => acc + q.points, 0)
  const earnedPoints = attempt.answers.reduce((acc, answer) => acc + (answer.pointsAwarded || 0), 0)
  const isPending = attempt.status === "pending"
  const score = attempt.score ?? Math.round((earnedPoints / totalPoints) * 100)
  const isPassing = score >= 70

  return (
    <main className="flex-1 container mx-auto px-4 py-8 max-w-4xl">
      <Card className="mb-8">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4">
            {isPending ? (
              <div className="w-20 h-20 bg-yellow-100 dark:bg-yellow-500/15 rounded-full flex items-center justify-center">
                <Clock className="w-10 h-10 text-yellow-600 dark:text-yellow-400" />
              </div>
            ) : isPassing ? (
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
                <Award className="w-10 h-10 text-primary" />
              </div>
            ) : (
              <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center">
                <TrendingUp className="w-10 h-10 text-muted-foreground" />
              </div>
            )}
          </div>
          <CardTitle className="text-3xl mb-2">
            {isPending ? "Submission Received!" : isPassing ? "Congratulations!" : "Keep Practicing!"}
          </CardTitle>
          <CardDescription className="text-base">
            {isPending
              ? "Your assessment has been submitted and is pending review by your tutor"
              : `You scored ${score}% on ${assessment.title}`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-3 gap-4 mb-6">
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <p className="text-3xl font-bold text-primary">{isPending ? "Pending" : `${score}%`}</p>
              <p className="text-sm text-muted-foreground mt-1">Final Score</p>
            </div>
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <p className="text-3xl font-bold">
                {earnedPoints}/{totalPoints}
              </p>
              <p className="text-sm text-muted-foreground mt-1">Points</p>
            </div>
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <p className="text-3xl font-bold">{isPending ? "Pending" : isPassing ? "Pass" : "Fail"}</p>
              <p className="text-sm text-muted-foreground mt-1">Status</p>
            </div>
          </div>

          {isPending && (
            <div className="bg-yellow-50 dark:bg-yellow-500/10 border border-yellow-200 dark:border-yellow-500/30 rounded-lg p-4 mb-6">
              <p className="text-sm text-yellow-800 dark:text-yellow-300">
                <strong>Note:</strong> Your submission contains questions that require manual grading. You'll receive
                your final score once your tutor has reviewed your work.
              </p>
            </div>
          )}

          <div className="flex gap-3">
            <Link href={`/courses/${course._id}`} className="flex-1">
              <Button variant="outline" className="w-full bg-transparent">
                Back to Course
              </Button>
            </Link>
            <Link href={`/courses/${course._id}/assessments/${assessment._id}`} className="flex-1">
              <Button variant="secondary" className="w-full">
                Retake Assessment
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {assessment.type === "quiz" && assessment.leaderboardEnabled && (
        <QuizLeaderboard assessmentId={assessment._id} />
      )}

      <h2 className="text-2xl font-bold mb-4">Review Your Answers</h2>

      <div className="space-y-6">
        {assessment.questions.map((question, qIndex) => {
          const answer = attempt.answers[qIndex]
          if (!answer) return null
          const isAutoGraded =
            question.type === "multiple-choice" ||
            question.type === "memory-verse" ||
            question.type === "ordered-list" ||
            question.type === "spelling" ||
            question.type === "multi-select" ||
            question.type === "matching"
          const isCorrect = answer.isCorrect

          return (
            <Card
              key={question.id}
              className={isAutoGraded ? (isCorrect ? "border-green-500/50" : "border-red-500/50") : "border-border"}
            >
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="flex-shrink-0 mt-1">
                      {isAutoGraded ? (
                        isCorrect ? (
                          <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400" />
                        ) : (
                          <XCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
                        )
                      ) : (
                        <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                      )}
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-lg mb-2">
                        Question {qIndex + 1}: <MathText text={question.question} />
                      </CardTitle>
                      <div className="flex items-center gap-2">
                        {question.type === "multiple-choice" && (
                          <Badge variant="outline" className="bg-blue-50 dark:bg-blue-500/10">
                            Multiple Choice
                          </Badge>
                        )}
                        {question.type === "text" && (
                          <Badge variant="outline" className="bg-green-50 dark:bg-green-500/10">
                            Written Response
                          </Badge>
                        )}
                        {question.type === "file" && (
                          <Badge variant="outline" className="bg-yellow-50 dark:bg-yellow-500/10">
                            File Upload
                          </Badge>
                        )}
                        {question.type === "ordered-list" && (
                          <Badge variant="outline" className="bg-emerald-50 dark:bg-emerald-500/10">
                            {question.answerLayout === "paired" ? "3-Part Answer" : "In Order"}
                          </Badge>
                        )}
                        {question.type === "memory-verse" && (
                          <Badge variant="outline" className="bg-violet-50 dark:bg-violet-500/10">
                            Memory Scripture
                          </Badge>
                        )}
                        {question.type === "spelling" && (
                          <Badge variant="outline" className="bg-orange-50 dark:bg-orange-500/10">
                            Spelling
                          </Badge>
                        )}
                        {question.type === "matching" && (
                          <Badge variant="outline" className="bg-amber-50 dark:bg-amber-500/10">
                            Drag &amp; Drop
                          </Badge>
                        )}
                        {question.type === "multi-select" && (
                          <Badge variant="outline" className="bg-sky-50 dark:bg-sky-500/10">
                            Pick {question.correctOptions?.length ?? 0}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">
                      {answer.pointsAwarded !== undefined ? answer.pointsAwarded : 0} / {question.points}
                    </p>
                    <p className="text-xs text-muted-foreground">points</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {question.dataDisplay && <AssessmentDataDisplay display={question.dataDisplay} />}
                {question.type === "multiple-choice" && question.options && (
                  <div className="space-y-2">
                    {question.options.map((option, oIndex) => {
                      const isUserAnswer = answer.value === oIndex
                      const isCorrectAnswer = question.correctAnswer === oIndex

                      return (
                        <div
                          key={oIndex}
                          className={`p-3 rounded-lg border-2 ${
                            isCorrectAnswer
                              ? "border-green-500 bg-green-50 dark:bg-green-500/10"
                              : isUserAnswer
                                ? "border-red-500 bg-red-50 dark:bg-red-500/10"
                                : "border-border"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            {isCorrectAnswer && <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />}
                            {isUserAnswer && !isCorrectAnswer && <XCircle className="w-4 h-4 text-red-600 dark:text-red-400" />}
                            <span className={isCorrectAnswer ? "font-semibold" : ""}><MathText text={option} /></span>
                            {isUserAnswer && <span className="ml-auto text-xs text-muted-foreground">Your answer</span>}
                            {isCorrectAnswer && (
                              <span className="ml-auto text-xs text-green-600 dark:text-green-400 font-medium">Correct answer</span>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}

                {question.type === "multi-select" && question.options && (() => {
                  const selected = Array.isArray(answer.value)
                    ? answer.value.filter((item): item is number => typeof item === "number")
                    : []
                  const correctOptions = question.correctOptions ?? []
                  return (
                    <div className="space-y-2">
                      {question.options.map((option, oIndex) => {
                        const isUserAnswer = selected.includes(oIndex)
                        const isCorrectAnswer = correctOptions.includes(oIndex)
                        return (
                          <div
                            key={oIndex}
                            className={`p-3 rounded-lg border-2 ${
                              isCorrectAnswer
                                ? "border-green-500 bg-green-50 dark:bg-green-500/10"
                                : isUserAnswer
                                  ? "border-red-500 bg-red-50 dark:bg-red-500/10"
                                  : "border-border"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              {isCorrectAnswer && isUserAnswer && <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />}
                              {isUserAnswer && !isCorrectAnswer && <XCircle className="w-4 h-4 text-red-600 dark:text-red-400" />}
                              <span className={isCorrectAnswer ? "font-semibold" : ""}><MathText text={option} /></span>
                              {isUserAnswer && isCorrectAnswer && (
                                <span className="ml-auto text-xs text-green-600 dark:text-green-400 font-medium">Your pick · Correct</span>
                              )}
                              {isUserAnswer && !isCorrectAnswer && (
                                <span className="ml-auto text-xs text-muted-foreground">Your pick</span>
                              )}
                              {!isUserAnswer && isCorrectAnswer && (
                                <span className="ml-auto text-xs text-green-600 dark:text-green-400 font-medium">Missed</span>
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )
                })()}

                {question.type === "matching" && question.matchPrompts && (() => {
                  const placed = Array.isArray(answer.value) ? answer.value : []
                  return (
                    <div className="space-y-2">
                      {question.matchPrompts.map((prompt, pIndex) => {
                        const chosen = placed[pIndex]
                        const correctIndex = question.correctMatches?.[pIndex]
                        const chosenText = typeof chosen === "number" && chosen >= 0 ? question.options?.[chosen] : undefined
                        const isMatch = typeof chosen === "number" && chosen === correctIndex
                        return (
                          <div
                            key={pIndex}
                            className={`grid gap-2 rounded-lg border-2 p-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:items-center ${
                              isMatch ? "border-green-500 bg-green-50 dark:bg-green-500/10" : "border-red-500 bg-red-50 dark:bg-red-500/10"
                            }`}
                          >
                            <span className="font-medium"><MathText text={prompt} /></span>
                            <div className="flex flex-wrap items-center gap-2">
                              {isMatch ? (
                                <CheckCircle2 className="w-4 h-4 shrink-0 text-green-600 dark:text-green-400" />
                              ) : (
                                <XCircle className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400" />
                              )}
                              <span>{chosenText !== undefined ? <MathText text={chosenText} /> : "Not answered"}</span>
                              {!isMatch && correctIndex !== undefined && (
                                <span className="text-xs text-green-700 dark:text-green-400 font-medium">
                                  Correct: <MathText text={question.options?.[correctIndex] ?? ""} />
                                </span>
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )
                })()}

                {question.type === "text" && (
                  <div>
                    <h4 className="font-semibold mb-2">Your Answer:</h4>
                    <div className="bg-muted/50 p-4 rounded-lg">
                      <p className="whitespace-pre-wrap">{answer.value as string}</p>
                    </div>
                  </div>
                )}

                {question.type === "memory-verse" && (
                  <div className="space-y-3">
                    <div>
                      <h4 className="font-semibold mb-2">Your Answer:</h4>
                      <div className="bg-muted/50 p-4 rounded-lg">
                        <p className="whitespace-pre-wrap">{answer.value as string}</p>
                      </div>
                    </div>
                    {!answer.isCorrect && question.correctText && (
                      <div>
                        <h4 className="font-semibold mb-2 text-green-700 dark:text-green-400">Correct Wording:</h4>
                        <div className="border border-green-200 dark:border-green-500/30 bg-green-50 dark:bg-green-500/10 p-4 rounded-lg">
                          <p className="whitespace-pre-wrap">{question.correctText}</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {question.type === "spelling" && (
                  <div className="space-y-3">
                    <div>
                      <h4 className="font-semibold mb-2">Your Answer:</h4>
                      <div className="bg-muted/50 p-4 rounded-lg">
                        <p className="whitespace-pre-wrap">{answer.value as string}</p>
                      </div>
                    </div>
                    {!answer.isCorrect && (question.correctAnswers?.length ?? 0) > 0 && (
                      <div>
                        <h4 className="font-semibold mb-2 text-green-700 dark:text-green-400">Accepted Answers:</h4>
                        <ul className="list-disc list-inside rounded-lg border border-green-200 dark:border-green-500/30 bg-green-50 dark:bg-green-500/10 p-4 space-y-1">
                          {question.correctAnswers?.map((item, index) => <li key={index}>{item}</li>)}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {question.type === "ordered-list" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <h4 className="font-semibold mb-2">Your Answer:</h4>
                      <ol className="list-decimal list-inside rounded-lg bg-muted/50 p-4 space-y-1">
                        {(Array.isArray(answer.value) ? answer.value : []).map((item, index) => {
                          const isPaired = question.answerLayout === "paired"
                          const expected = question.correctAnswers?.[index]
                          const isMisplaced =
                            !isPaired &&
                            (expected === undefined ||
                              normalizeOrderedAnswer(item) !== normalizeOrderedAnswer(expected))
                          return (
                            <li key={index} className={isMisplaced ? "text-red-700 dark:text-red-400" : undefined}>
                              {displayOrderedAnswer(item, isPaired)}
                              {isMisplaced && (
                                <>
                                  <XCircle className="ml-1 inline h-4 w-4 align-text-bottom" aria-hidden="true" />
                                  <span className="sr-only"> (wrong position)</span>
                                </>
                              )}
                            </li>
                          )
                        })}
                      </ol>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-2 text-green-700 dark:text-green-400">
                        {question.answerLayout === "paired" ? "Correct Pairs:" : "Correct Order:"}
                      </h4>
                      <ol className="list-decimal list-inside rounded-lg border border-green-200 dark:border-green-500/30 bg-green-50 dark:bg-green-500/10 p-4 space-y-1">
                        {(question.correctAnswers ?? []).map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                      </ol>
                    </div>
                  </div>
                )}

                {question.type === "file" && answer.value && typeof answer.value === "object" && !Array.isArray(answer.value) && (
                  <div>
                    <h4 className="font-semibold mb-2">Your Submission:</h4>
                    <div className="border-2 rounded-lg p-4 bg-muted/20">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <FileText className="w-8 h-8 text-primary" />
                          <div>
                            <p className="font-medium">{(answer.value as any).fileName}</p>
                            <p className="text-sm text-muted-foreground">
                              {((answer.value as any).fileSize / 1024).toFixed(2)} KB
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            handleDownloadFile(
                              answer.value as { storageId: Id<"_storage">; fileName: string },
                            )
                          }
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Download
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {question.explanation &&
                  (question.type === "multiple-choice" ||
                    question.type === "multi-select" ||
                    question.type === "matching") && (
                  <div className="bg-muted/50 p-4 rounded-lg">
                    <p className="text-sm font-semibold mb-1">Explanation:</p>
                    <p className="text-sm text-muted-foreground"><MathText text={question.explanation} /></p>
                  </div>
                )}

                {answer.feedback && (
                  <div className="bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/30 p-4 rounded-lg">
                    <p className="text-sm font-semibold mb-1 text-blue-900 dark:text-blue-200">Tutor Feedback:</p>
                    <p className="text-sm text-blue-800 dark:text-blue-300">{answer.feedback}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>

      {attempt.gradedAt && (
        <Card className="mt-6 bg-muted/30">
          <CardContent className="py-4">
            <p className="text-sm text-muted-foreground text-center">
              Graded on {new Date(attempt.gradedAt).toLocaleDateString()} at{" "}
              {new Date(attempt.gradedAt).toLocaleTimeString()}
            </p>
          </CardContent>
        </Card>
      )}
    </main>
  )
}
