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
      router.push("/")
      router.refresh()
    }
  }

  return <AuthPage mode="signin" onSubmit={handleSignIn} />
}
