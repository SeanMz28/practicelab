import Link from "next/link"
import { redirect } from "next/navigation"
import { isAuthenticated } from "@/lib/auth-server"
import { RegisterForm } from "@/components/auth/register-form"
import { GraduationCap } from "lucide-react"

export default async function RegisterPage() {
  if (await isAuthenticated()) redirect("/dashboard")

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="text-2xl font-bold">Practice Lab</span>
          </Link>
          <h1 className="text-3xl font-bold mb-2">Join Practice Lab</h1>
          <p className="text-muted-foreground">Use Google to get started in a few seconds</p>
        </div>

        <RegisterForm />

        <p className="text-center text-sm text-muted-foreground mt-6">
          Already have an account?{" "}
          <Link href="/sign-in" className="text-primary hover:underline font-medium">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  )
}
