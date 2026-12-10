import Link from "next/link"
import { redirect } from "next/navigation"
import { isAuthenticated } from "@/lib/auth-server"
import { SignInForm } from "@/components/auth/sign-in-form"
import { AuthShell } from "@/components/auth/auth-shell"

export default async function SignInPage() {
  if (await isAuthenticated()) redirect("/dashboard")

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in or create an account with Google"
      footer={
        <>
          {"New to Practice Lab? "}
          <Link href="/register" className="font-medium text-primary hover:underline">
            Get started
          </Link>
        </>
      }
    >
      <SignInForm />
    </AuthShell>
  )
}
