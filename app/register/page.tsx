import Link from "next/link"
import { redirect } from "next/navigation"
import { isAuthenticated } from "@/lib/auth-server"
import { RegisterForm } from "@/components/auth/register-form"
import { AuthShell } from "@/components/auth/auth-shell"

export default async function RegisterPage() {
  if (await isAuthenticated()) redirect("/dashboard")

  return (
    <AuthShell
      title="Join Practice Lab"
      subtitle="Use Google to get started in a few seconds"
      footer={
        <>
          Already have an account?{" "}
          <Link href="/sign-in" className="font-medium text-primary hover:underline">
            Sign in here
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthShell>
  )
}
