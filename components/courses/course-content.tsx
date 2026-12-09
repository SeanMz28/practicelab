"use client"

import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FileText, ClipboardList, FolderOpen, Trophy, LockKeyhole } from "lucide-react"
import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import type { Doc } from "@/convex/_generated/dataModel"
import { LeaderboardDialog } from "@/components/assessment/leaderboard-dialog"
import { LockStatusBadge } from "@/components/access/lock-status-badge"

interface CourseContentProps {
  course: Doc<"courses">
}

export function CourseContent({ course }: CourseContentProps) {
  const courseNotes = useQuery(api.notes.listByCourse, { courseId: course._id }) ?? []
  const courseAssessments = useQuery(api.assessments.listSummariesByCourse, { courseId: course._id }) ?? []
  const myDrafts = useQuery(api.attempts.listMyDrafts) ?? []
  const inProgressIds = new Set<string>(myDrafts.map((draft) => draft.assessmentId))
  const resources = useQuery(api.resources.listByCourse, { courseId: course._id }) ?? []
  const resourceCount = resources.length
  const lockedResourceCount = resources.filter((resource) => resource.locked).length

  const getAssessmentTypeBadge = (type: string) => {
    const badges = {
      quiz: { label: "Quiz", color: "bg-blue-100 dark:bg-blue-500/15 text-blue-700 dark:text-blue-400" },
      assignment: { label: "Assignment", color: "bg-green-100 dark:bg-green-500/15 text-green-700 dark:text-green-400" },
      test: { label: "Test", color: "bg-purple-100 dark:bg-purple-500/15 text-purple-700 dark:text-purple-400" },
    }
    return badges[type as keyof typeof badges] || badges.quiz
  }

  return (
    <Tabs defaultValue="notes" className="w-full">
      <TabsList className="mb-6">
        <TabsTrigger value="notes">Notes ({courseNotes.length})</TabsTrigger>
        <TabsTrigger value="assessments">Assessments ({courseAssessments.length})</TabsTrigger>
        <TabsTrigger value="resources">Resources ({resourceCount})</TabsTrigger>
      </TabsList>

      <TabsContent value="notes" className="space-y-4">
        {courseNotes.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No notes available yet</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {courseNotes.map((note) => (
              <Card key={note._id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary" />
                    {note.title}
                    <LockStatusBadge locked={note.locked} />
                    <LockStatusBadge locked={!note.locked && note.passwordLocked} label="Password" />
                  </CardTitle>
                  <CardDescription>Last updated: {new Date(note.updatedAt).toLocaleDateString()}</CardDescription>
                </CardHeader>
                <CardContent>
                  {note.locked ? (
                    <Button disabled>
                      <LockKeyhole className="mr-2 h-4 w-4" />
                      Note Locked
                    </Button>
                  ) : (
                    <Button asChild>
                      <Link href={`/courses/${course._id}/notes/${note._id}`}>
                        {note.passwordLocked ? "Unlock Note" : "Read Note"}
                      </Link>
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </TabsContent>

      <TabsContent value="assessments" className="space-y-4">
        {courseAssessments.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <ClipboardList className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No assessments available yet</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {courseAssessments.map((assessment) => {
              const badge = getAssessmentTypeBadge(assessment.type)
              return (
                <Card key={assessment._id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="flex items-center gap-2 mb-2">
                          <ClipboardList className="w-5 h-5 text-secondary-foreground dark:text-secondary" />
                          {assessment.title}
                          <LockStatusBadge locked={assessment.locked} />
                          <LockStatusBadge locked={!assessment.locked && assessment.passwordLocked} label="Password" />
                          {assessment.leaderboardEnabled && assessment.type === "quiz" && (
                            <Trophy className="w-4 h-4 text-amber-500" />
                          )}
                        </CardTitle>
                        <CardDescription>{assessment.description}</CardDescription>
                      </div>
                      <span className={`text-xs px-3 py-1 rounded-full font-medium ${badge.color}`}>{badge.label}</span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                      <span>{assessment.questionCount} questions</span>
                      {inProgressIds.has(assessment._id) && (
                        <span className="font-medium text-emerald-700 dark:text-emerald-400">In progress</span>
                      )}
                      {assessment.type === "assignment" && assessment.dueDate ? (
                        <span>Due: {new Date(assessment.dueDate).toLocaleDateString()}</span>
                      ) : assessment.timeLimit ? (
                        <span>
                          {assessment.type === "assignment"
                            ? `${assessment.timeLimit} days`
                            : `${assessment.timeLimit} minutes`}
                        </span>
                      ) : null}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {assessment.locked ? (
                        <Button variant="secondary" disabled>
                          <LockKeyhole className="mr-2 h-4 w-4" />
                          {assessment.type.charAt(0).toUpperCase() + assessment.type.slice(1)} Locked
                        </Button>
                      ) : (
                        <Button asChild variant="secondary">
                          <Link href={`/courses/${course._id}/assessments/${assessment._id}`}>
                          {assessment.passwordLocked ? "Unlock" : inProgressIds.has(assessment._id) ? "Continue" : "Start"}{" "}
                          {assessment.type.charAt(0).toUpperCase() + assessment.type.slice(1)}
                          </Link>
                        </Button>
                      )}
                      {!assessment.locked && assessment.type === "quiz" && assessment.leaderboardEnabled && (
                        <LeaderboardDialog
                          assessmentId={assessment._id}
                          assessmentTitle={assessment.title}
                        />
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </TabsContent>

      <TabsContent value="resources" className="space-y-4">
        <Card>
          <CardContent className="py-8">
            <div className="flex items-center justify-center gap-3">
              <FolderOpen className="w-6 h-6 text-primary" />
              <p className="text-muted-foreground">
                {resourceCount > 0 ? `${resourceCount} resource(s) available` : "No resources available yet"}
              </p>
              {lockedResourceCount > 0 && <LockStatusBadge locked label={`${lockedResourceCount} locked`} />}
            </div>
            {resourceCount > 0 && (
              <div className="flex justify-center mt-4">
                <Link href={`/courses/${course._id}/resources`}>
                  <Button>View All Resources</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  )
}
