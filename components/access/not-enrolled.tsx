import Link from "next/link"
import { UserRoundX } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

interface NotEnrolledProps {
  course: { name: string; code: string }
}

// Shown instead of a course, or anything in it, to a student who is not enrolled in the course.
export function NotEnrolled({ course }: NotEnrolledProps) {
  return (
    <div className="container mx-auto max-w-xl px-4 py-12">
      <Card>
        <CardContent className="py-12 text-center">
          <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
            <UserRoundX className="size-6" />
          </div>
          <p className="text-sm font-medium text-muted-foreground">{course.code}</p>
          <h1 className="mt-1 text-xl font-semibold">You&apos;re not enrolled in {course.name}</h1>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            Your tutor enrols you in your courses. Once they do, you can open its notes and take its assessments here.
          </p>
          <Button asChild variant="outline" className="mt-6">
            <Link href="/dashboard">Back to dashboard</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
