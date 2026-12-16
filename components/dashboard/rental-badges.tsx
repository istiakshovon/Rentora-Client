import { formatBookingDate } from "@/lib/booking"
import { formatPrice, plural } from "@/lib/format"

const GREEN_BADGE = "bg-brand-soft text-brand"
const YELLOW_BADGE = "bg-[#fdf1dc] text-[#9a5a06]"
const RED_BADGE = "bg-[#fde8e6] text-[#b42318]"
const BLUE_BADGE = "bg-[#e7eef7] text-[#275a8a]"
const NEUTRAL_BADGE = "bg-[#f1f2ed] text-ink-muted"

export function displayText(value: string | null | undefined) {
  return value && String(value).trim() ? String(value) : "N/A"
}

export function displayNumber(value: number | string | null | undefined) {
  if (value === null || value === undefined || value === "") {
    return null
  }

  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

export function formatRentalPeriod(startDate?: string, endDate?: string) {
  if (!startDate && !endDate) {
    return "N/A"
  }

  return `${startDate ? formatBookingDate(startDate) : "N/A"} – ${
    endDate ? formatBookingDate(endDate) : "N/A"
  }`
}

export function summarizeRentalDuration(
  daysValue: number | string | null | undefined
) {
  const days = displayNumber(daysValue)
  return days === null ? "N/A" : plural(days, "day")
}

export function summarizeRentalAmount(
  totalValue: number | string | null | undefined
) {
  const total = displayNumber(totalValue)
  return total === null ? "N/A" : formatPrice(total)
}

type BadgeStyle = {
  label: string
  className: string
}

export function paymentBadge(status: string | null | undefined): BadgeStyle {
  const key = String(status ?? "").toLowerCase()

  if (key === "paid") {
    return { label: "Paid", className: GREEN_BADGE }
  }

  if (key === "unpaid") {
    return { label: "Unpaid", className: YELLOW_BADGE }
  }

  if (key === "refunded") {
    return { label: "Refunded", className: BLUE_BADGE }
  }

  return { label: displayText(status), className: NEUTRAL_BADGE }
}

export function bookingBadge(status: string | null | undefined): BadgeStyle {
  const key = String(status ?? "").toLowerCase()

  if (key === "confirmed" || key === "completed") {
    return {
      label: key === "confirmed" ? "Confirmed" : "Completed",
      className: GREEN_BADGE,
    }
  }

  if (key === "pending") {
    return { label: "Pending", className: YELLOW_BADGE }
  }

  if (key === "rejected" || key === "cancelled") {
    return {
      label: key === "rejected" ? "Rejected" : "Cancelled",
      className: RED_BADGE,
    }
  }

  return { label: displayText(status), className: NEUTRAL_BADGE }
}

export function RentalBadge({
  label,
  className,
}: {
  label: string
  className: string
}) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-extrabold whitespace-nowrap ${className}`}
    >
      {label}
    </span>
  )
}

export function PaymentStatusBadge({ status }: { status?: string | null }) {
  const badge = paymentBadge(status)
  return <RentalBadge label={badge.label} className={badge.className} />
}

export function BookingStatusBadge({ status }: { status?: string | null }) {
  const badge = bookingBadge(status)
  return <RentalBadge label={badge.label} className={badge.className} />
}
