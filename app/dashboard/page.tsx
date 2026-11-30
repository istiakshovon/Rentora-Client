"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"

import { useSession } from "@/lib/auth-client"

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

    const role = session.user.role?.toLowerCase() ?? "customer"
    router.replace(`/dashboard/${role}`)
  }, [isPending, router, session])

  return <p className="text-sm text-ink-muted">Loading your dashboard…</p>
}
