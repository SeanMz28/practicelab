import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { StudentGrades } from "@/components/grades/student-grades"

export default function GradesPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <DashboardHeader />

      <main className="container mx-auto flex-1 px-4 py-6 sm:py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight">Your grades</h1>
          <p className="mt-1 text-muted-foreground">Every assessment in your courses, with your scores and progress</p>
        </div>

        <StudentGrades />
      </main>
    </div>
  )
}
