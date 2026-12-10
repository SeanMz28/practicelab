/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as access from "../access.js";
import type * as assessments from "../assessments.js";
import type * as attempts from "../attempts.js";
import type * as auth from "../auth.js";
import type * as cleanup from "../cleanup.js";
import type * as courses from "../courses.js";
import type * as enrolments from "../enrolments.js";
import type * as files from "../files.js";
import type * as http from "../http.js";
import type * as notes from "../notes.js";
import type * as resources from "../resources.js";
import type * as seed from "../seed.js";
import type * as users from "../users.js";
import type * as views from "../views.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  access: typeof access;
  assessments: typeof assessments;
  attempts: typeof attempts;
  auth: typeof auth;
  cleanup: typeof cleanup;
  courses: typeof courses;
  enrolments: typeof enrolments;
  files: typeof files;
  http: typeof http;
  notes: typeof notes;
  resources: typeof resources;
  seed: typeof seed;
  users: typeof users;
  views: typeof views;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  betterAuth: import("@convex-dev/better-auth/_generated/component.js").ComponentApi<"betterAuth">;
};
