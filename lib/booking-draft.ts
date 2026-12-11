import type { BookingDraft } from "@/lib/types"

/** The booking hand-off between the details page and the payment page. */
export const BOOKING_DRAFT_KEY = "rentora:bookingDraft"

function isBookingDraft(value: unknown): value is BookingDraft {
  if (!value || typeof value !== "object") {
    return false
  }

  const draft = value as Partial<Record<keyof BookingDraft, unknown>>

  return (
    typeof draft.equipmentId === "string" &&
    typeof draft.equipmentName === "string" &&
    typeof draft.rentalType === "string" &&
    typeof draft.startDate === "string" &&
    typeof draft.endDate === "string" &&
    typeof draft.quantity === "number" &&
    typeof draft.total === "number"
  )
}

/** Read the draft saved after the booking form, or null when there is none. */
export function readBookingDraft(): BookingDraft | null {
  if (typeof window === "undefined") {
    return null
  }

  try {
    const saved = window.sessionStorage.getItem(BOOKING_DRAFT_KEY)

    if (!saved) {
      return null
    }

    const parsed: unknown = JSON.parse(saved)

    return isBookingDraft(parsed) ? parsed : null
  } catch {
    return null
  }
}

/** Save the draft before navigating to the payment step. */
export function saveBookingDraft(draft: BookingDraft) {
  if (typeof window === "undefined") {
    return
  }

  try {
    window.sessionStorage.setItem(BOOKING_DRAFT_KEY, JSON.stringify(draft))
  } catch {
    // Storage can be blocked in private mode, so fail quietly.
  }
}

/** Remove the draft after a payment has been completed or abandoned. */
export function clearBookingDraft() {
  if (typeof window === "undefined") {
    return
  }

  try {
    window.sessionStorage.removeItem(BOOKING_DRAFT_KEY)
  } catch {
    // Storage can be blocked in private mode, so fail quietly.
  }
}
