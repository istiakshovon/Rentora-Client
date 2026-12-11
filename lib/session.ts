import { cache } from "react"
import { headers } from "next/headers"

import { auth } from "@/lib/auth"

/**
 * Read the Better Auth session for the current request.
 *
 * `cache` dedupes the call when a layout and its page both need the session,
 * so the database is only queried once per request.
 */
export const getCurrentSession = cache(async () => {
  return auth.api.getSession({ headers: await headers() })
})
