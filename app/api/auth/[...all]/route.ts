import { handler } from "@/lib/auth-server"

export const { GET } = handler

// Better Auth's browser client sends some POSTs with no body, such as the
// session renewal POST /get-session (sent by SessionKeeper, and by the client
// itself when a tab regains focus). Better Auth running on Convex rejects
// those with 415 "Content-Type is required", and the client then treats the
// user as signed out. An empty JSON object means the same thing and is accepted.
export async function POST(request: Request) {
  const body = await request.clone().arrayBuffer()
  if (body.byteLength > 0) return handler.POST(request)

  const headers = new Headers(request.headers)
  headers.set("content-type", "application/json")
  return handler.POST(new Request(request.url, { method: "POST", headers, body: "{}" }))
}
