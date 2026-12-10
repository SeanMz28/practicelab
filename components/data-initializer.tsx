"use client"

import { useEffect, useRef } from "react"
import { useMutation, useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { dummyCourses, dummyNotes, dummyAssessments } from "@/lib/dummy-data"

// The APM2611 items were first seeded as "Week 1 Day 1: …" and are now "Week 1 Part 1: …".
// Passing the old title lets the seed rename the live item instead of adding a second copy.
function apmPreviousTitles(title: string): string[] | undefined {
  const match = /^Week (\d+) Part (\d+): /.exec(title)
  return match ? [title.replace(match[0], `Week ${match[1]} Day ${match[2]}: `)] : undefined
}

export function DataInitializer() {
  const seedIfEmpty = useMutation(api.seed.seedIfEmpty)
  const ensureCourseWithAssessment = useMutation(api.seed.ensureCourseWithAssessment)
  const ensureCourseWithNote = useMutation(api.seed.ensureCourseWithNote)
  const ensureProfile = useMutation(api.users.ensureProfile)
  const me = useQuery(api.users.me)
  const profileEnsured = useRef(false)
  const hasRun = useRef(false)

  useEffect(() => {
    if (profileEnsured.current) return
    if (!me) return
    profileEnsured.current = true
    ensureProfile().catch((err) => console.error("ensureProfile failed", err))
  }, [me, ensureProfile])

  useEffect(() => {
    if (hasRun.current) return
    hasRun.current = true

    seedIfEmpty({
      courses: dummyCourses.map((c) => ({
        legacyId: c.id,
        name: c.name,
        code: c.code,
        description: c.description,
        color: c.color,
      })),
      notes: dummyNotes.map((n) => ({
        legacyCourseId: n.courseId,
        title: n.title,
        content: n.content,
        createdAt: n.createdAt,
        updatedAt: n.updatedAt,
      })),
      assessments: dummyAssessments.map((a) => ({
        legacyCourseId: a.courseId,
        title: a.title,
        description: a.description,
        type: a.type,
        questions: a.questions,
        timeLimit: a.timeLimit,
        dueDate: a.dueDate,
        createdAt: a.createdAt,
      })),
    })
      .then(async () => {
        const pcCourse = dummyCourses.find((c) => c.code === "COMS3008A")
        const pcTest = dummyAssessments.find(
          (a) => a.courseId === pcCourse?.id && a.title === "Practice Test 1",
        )
        if (pcCourse && pcTest) {
          await ensureCourseWithAssessment({
            course: {
              name: pcCourse.name,
              code: pcCourse.code,
              description: pcCourse.description,
              color: pcCourse.color,
            },
            assessment: {
              title: pcTest.title,
              description: pcTest.description,
              type: pcTest.type,
              questions: pcTest.questions,
              timeLimit: pcTest.timeLimit,
              dueDate: pcTest.dueDate,
              createdAt: pcTest.createdAt,
            },
          })
        }

        const cyberCourse = dummyCourses.find((c) => c.code === "CYBR401")
        if (cyberCourse) {
          const cyberQuizzes = dummyAssessments.filter((a) => a.courseId === cyberCourse.id)
          for (const quiz of cyberQuizzes) {
            await ensureCourseWithAssessment({
              course: {
                name: cyberCourse.name,
                code: cyberCourse.code,
                description: cyberCourse.description,
                color: cyberCourse.color,
              },
              assessment: {
                title: quiz.title,
                description: quiz.description,
                type: quiz.type,
                questions: quiz.questions,
                timeLimit: quiz.timeLimit,
                dueDate: quiz.dueDate,
                createdAt: quiz.createdAt,
              },
            })
          }
        }

        const bibleCourse = dummyCourses.find((c) => c.code === "BIBLE101")
        if (bibleCourse) {
          const bibleNotes = dummyNotes.filter((note) => note.courseId === bibleCourse.id)
          for (const note of bibleNotes) {
            await ensureCourseWithNote({
              course: {
                name: bibleCourse.name,
                code: bibleCourse.code,
                description: bibleCourse.description,
                color: bibleCourse.color,
              },
              note: {
                title: note.title,
                content: note.content,
                createdAt: note.createdAt,
                updatedAt: note.updatedAt,
              },
            })
          }

          const bibleQuizzes = dummyAssessments.filter((a) => a.courseId === bibleCourse.id)
          for (const quiz of bibleQuizzes) {
            await ensureCourseWithAssessment({
              course: {
                name: bibleCourse.name,
                code: bibleCourse.code,
                description: bibleCourse.description,
                color: bibleCourse.color,
              },
              assessment: {
                title: quiz.title,
                description: quiz.description,
                type: quiz.type,
                questions: quiz.questions,
                timeLimit: quiz.timeLimit,
                dueDate: quiz.dueDate,
                createdAt: quiz.createdAt,
              },
            })
          }
        }

        const mathsCourse = dummyCourses.find((c) => c.code === "MATH4")
        const mathsQuiz = dummyAssessments.find(
          (a) => a.courseId === mathsCourse?.id && a.title === "Graphs and Data Handling",
        )
        if (mathsCourse && mathsQuiz) {
          await ensureCourseWithAssessment({
            course: {
              name: mathsCourse.name,
              code: mathsCourse.code,
              description: mathsCourse.description,
              color: mathsCourse.color,
            },
            assessment: {
              title: mathsQuiz.title,
              description: mathsQuiz.description,
              type: mathsQuiz.type,
              questions: mathsQuiz.questions,
              timeLimit: mathsQuiz.timeLimit,
              dueDate: mathsQuiz.dueDate,
              createdAt: mathsQuiz.createdAt,
            },
          })
        }

        const deCourse = dummyCourses.find((c) => c.code === "APM2611")
        if (deCourse) {
          const deNotes = dummyNotes.filter((note) => note.courseId === deCourse.id)
          for (const note of deNotes) {
            await ensureCourseWithNote({
              course: {
                name: deCourse.name,
                code: deCourse.code,
                description: deCourse.description,
                color: deCourse.color,
              },
              note: {
                title: note.title,
                content: note.content,
                createdAt: note.createdAt,
                updatedAt: note.updatedAt,
              },
              previousTitles: apmPreviousTitles(note.title),
            })
          }

          const deQuizzes = dummyAssessments.filter((a) => a.courseId === deCourse.id)
          for (const quiz of deQuizzes) {
            await ensureCourseWithAssessment({
              course: {
                name: deCourse.name,
                code: deCourse.code,
                description: deCourse.description,
                color: deCourse.color,
              },
              assessment: {
                title: quiz.title,
                description: quiz.description,
                type: quiz.type,
                questions: quiz.questions,
                timeLimit: quiz.timeLimit,
                dueDate: quiz.dueDate,
                hidden: quiz.hidden,
                createdAt: quiz.createdAt,
              },
              previousTitles: apmPreviousTitles(quiz.title),
            })
          }
        }

        const dmCourse = dummyCourses.find((c) => c.code === "MAT2612")
        if (dmCourse) {
          const course = {
            name: dmCourse.name,
            code: dmCourse.code,
            description: dmCourse.description,
            color: dmCourse.color,
          }
          for (const note of dummyNotes.filter((n) => n.courseId === dmCourse.id)) {
            await ensureCourseWithNote({
              course,
              note: {
                title: note.title,
                content: note.content,
                hidden: note.hidden,
                createdAt: note.createdAt,
                updatedAt: note.updatedAt,
              },
            })
          }
          for (const assignment of dummyAssessments.filter((a) => a.courseId === dmCourse.id)) {
            await ensureCourseWithAssessment({
              course,
              assessment: {
                title: assignment.title,
                description: assignment.description,
                type: assignment.type,
                questions: assignment.questions,
                timeLimit: assignment.timeLimit,
                dueDate: assignment.dueDate,
                hidden: assignment.hidden,
                createdAt: assignment.createdAt,
              },
            })
          }
        }
      })
      .catch((err) => {
        console.error("Seed failed", err)
      })
  }, [seedIfEmpty, ensureCourseWithAssessment, ensureCourseWithNote])

  return null
}
