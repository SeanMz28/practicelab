import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { CourseGrid } from "@/components/courses/course-grid"
import { StatsCards } from "@/components/dashboard/stats-cards"
import { RecentActivity } from "@/components/dashboard/recent-activity"
import { WelcomeBanner } from "@/components/dashboard/welcome-banner"

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <DashboardHeader />

      <main className="container mx-auto flex-1 space-y-8 px-4 py-6 sm:py-8">
        <WelcomeBanner />

        <StatsCards />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <section className="lg:col-span-2">
            <h2 className="mb-4 text-xl font-bold tracking-tight sm:text-2xl">Your courses</h2>
            <CourseGrid />
          </section>

          <section>
            <h2 className="mb-4 text-xl font-bold tracking-tight sm:text-2xl">Recent activity</h2>
            <RecentActivity />
          </section>
        </div>
      </main>
    </div>
  )
}
