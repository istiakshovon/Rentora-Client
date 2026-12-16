"use client"

import { useEffect } from "react"

import { clearBookingDraft } from "@/lib/booking-draft"

/** Clears the sessionStorage booking draft once a payment has succeeded. */
export function ClearBookingDraft() {
  useEffect(() => {
    clearBookingDraft()
  }, [])

  return null
}
