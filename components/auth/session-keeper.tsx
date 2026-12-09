"use client"

import { useEffect } from "react"
import { authClient } from "@/lib/auth-client"

// Extends the signed-in session from the browser, so the renewed cookie is
// saved. The server only renews a session on POST /get-session
// (deferSessionRefresh in convex/auth.ts); the session check every page makes
// is a GET, which says `needsRefresh` once the session is a day old.
// Better Auth sends that POST itself when the tab regains focus, but not on
// the first load, which is when most visits need it.
export function SessionKeeper() {
  const { data } = authClient.useSession()
  const needsRefresh = Boolean((data as { needsRefresh?: boolean } | null)?.needsRefresh)

  useEffect(() => {
    if (!needsRefresh) return
    authClient.$fetch("/get-session", { method: "POST" }).catch(() => {})
  }, [needsRefresh])

  return null
}
