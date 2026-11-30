"use client"

import { CheckCircle2 } from "lucide-react"

import { useRentora } from "@/components/rentora-provider"

export function Toast() {
  const { toast } = useRentora()

  if (!toast) {
    return null
  }

  return (
    <div
      role="status"
      className="fade-in fixed right-5 bottom-5 z-50 flex max-w-[calc(100vw-2.5rem)] items-center gap-2.5 rounded-2xl bg-ink px-4 py-3 text-xs font-semibold text-white shadow-xl"
    >
      <CheckCircle2 size={16} className="text-[#72b84a]" />
      <span>{toast}</span>
    </div>
  )
}
