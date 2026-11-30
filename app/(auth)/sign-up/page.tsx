"use client"

import { useRouter } from "next/navigation"

import { useRentora } from "@/components/rentora-provider"
import { AuthPage, type AuthFormData } from "../_components/auth-page"

export default function SignUpPage() {
  const router = useRouter()
  const { signUp, showToast } = useRentora()

  async function handleSignUp(data: AuthFormData) {
    // `signUp` sends name, email, password and the chosen role to better-auth.
    const result = await signUp(data.name, data.email, data.password, data.role)

    showToast(result.message)

    if (result.ok) {
      router.push("/")
      router.refresh()
    }
  }

  return <AuthPage mode="signup" onSubmit={handleSignUp} />
}
