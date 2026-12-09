import { createClient, type GenericCtx } from "@convex-dev/better-auth"
import { convex } from "@convex-dev/better-auth/plugins"
import { betterAuth } from "better-auth/minimal"
import { components } from "./_generated/api"
import { DataModel } from "./_generated/dataModel"
import { query } from "./_generated/server"
import authConfig from "./auth.config"

const siteUrl = process.env.SITE_URL!

const DAY_SECONDS = 60 * 60 * 24
const SESSION_DAYS = 30

export const authComponent = createClient<DataModel>(components.betterAuth)

export const createAuth = (ctx: GenericCtx<DataModel>) => {
  return betterAuth({
    baseURL: siteUrl,
    database: authComponent.adapter(ctx),
    session: {
      // Stay signed in: a session lasts 30 days from the last day it was used,
      // so anyone who visits at least once a month never has to sign in again.
      expiresIn: SESSION_DAYS * DAY_SECONDS,
      updateAge: DAY_SECONDS,
      // Only a POST to /get-session (sent from the browser by SessionKeeper)
      // extends a session. Without this, the token fetch in the root layout
      // extends it during server rendering, where the new cookie is dropped:
      // the database says 30 more days but the browser's cookie still runs
      // out on its old date, and the user is signed out anyway.
      deferSessionRefresh: true,
    },
    emailAndPassword: {
      enabled: false,
    },
    socialProviders: {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID as string,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      },
    },
    plugins: [convex({ authConfig })],
  })
}

export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    return authComponent.safeGetAuthUser(ctx)
  },
})
