import { createAuthClient } from "better-auth/react"
import { inferAdditionalFields } from "better-auth/client/plugins"
import { adminClient } from "better-auth/client/plugins"
import type { auth } from "./auth"

/** One shared better-auth client for the whole app. */
export const authClient = createAuthClient({
  // Teaches the client about the custom `role` field on the user.
  baseURL: process.env.BETTER_AUTH_URL,
  plugins: [inferAdditionalFields<typeof auth>(), adminClient()],
})

export const {signIn, signUp, useSession} = authClient;
