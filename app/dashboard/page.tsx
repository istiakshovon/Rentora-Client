"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"

import { useSession } from "@/lib/auth-client"
import { toRoleKey } from "@/lib/users"

export default function DashboardPage() {
  const router = useRouter()
  const { data: session, isPending } = useSession()

  useEffect(() => {
    if (isPending) {
      return
    }

    if (!session?.user) {
      router.replace("/sign-in")
      return
    }

    router.replace(`/dashboard/${toRoleKey(session.user.role)}`)
  }, [isPending, router, session])

  return <p className="text-sm text-ink-muted">Loading your dashboard…</p>
}
