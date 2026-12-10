"use client"

import { useEffect, useRef } from "react"
import { useConvexAuth, useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"

/**
 * Records that the signed-in user opened a note or assessment, once per page visit. Pass null
 * until the item has loaded. The server ignores tutors and signed-out visitors.
 */
export function useRecordView(itemType: "note" | "assessment", itemId: string | null) {
  const { isAuthenticated } = useConvexAuth()
  const record = useMutation(api.views.record)
  const recordedId = useRef<string | null>(null)

  useEffect(() => {
    if (!isAuthenticated || !itemId || recordedId.current === itemId) return
    recordedId.current = itemId
    // A view that fails to save must never get in the student's way.
    record({ itemType, itemId }).catch(() => {})
  }, [isAuthenticated, itemType, itemId, record])
}
