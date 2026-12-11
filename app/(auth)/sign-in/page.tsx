"use client"

import { useRouter } from "next/navigation"

import { useRentora } from "@/components/rentora-provider"
import { AuthPage, type AuthFormData } from "../_components/auth-page"

export default function SignInPage() {
  const router = useRouter()
  const { signIn, showToast } = useRentora()

  async function handleSignIn(data: AuthFormData) {
    const result = await signIn(data.email, data.password)

    showToast(result.message)

    if (result.ok) {
      // Return to the page that asked for sign-in, when it is a local path.
      const callbackUrl = new URLSearchParams(window.location.search).get(
        "callbackUrl"
      )
      const destination =
        callbackUrl &&
        callbackUrl.startsWith("/") &&
        !callbackUrl.startsWith("//")
          ? callbackUrl
          : "/"

      router.push(destination)
      router.refresh()
    }
  }

  return <AuthPage mode="signin" onSubmit={handleSignIn} />
}
