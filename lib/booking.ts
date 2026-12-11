import type { RentalType } from "@/lib/types"

export const RENTAL_UNIT_DAYS: Record<RentalType, number> = {
  Daily: 1,
  Weekly: 7,
  Monthly: 30,
}

export const RENTAL_UNIT_LABEL: Record<RentalType, string> = {
  Daily: "day",
  Weekly: "week",
  Monthly: "month",
}

export type BookingQuote = {
  days: number
  units: number
  rate: number
  subtotal: number
  fee: number
  total: number
}

/** Turn a Date into the YYYY-MM-DD value an <input type="date"> expects. */
export function toISODate(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function addDays(date: Date, days: number) {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

/** Parse YYYY-MM-DD as a local date, not a UTC timestamp. */
export function parseISODate(value: string) {
  const [year, month, day] = value.split("-").map(Number)
  return new Date(year, month - 1, day)
}

export function todayISO() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return toISODate(today)
}

/** Inclusive day count: 1 Jan to 1 Jan is 1 day. */
export function inclusiveDays(start: string, end: string) {
  if (!start || !end) {
    return 0
  }

  const startDate = parseISODate(start)
  const endDate = parseISODate(end)

  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    return 0
  }

  const difference = Math.round(
    (endDate.getTime() - startDate.getTime()) / 86_400_000
  )

  return difference + 1
}

/** One day for Daily, one week for Weekly, 30 days for Monthly. */
export function defaultBookingDates(rentalType: RentalType) {
  const start = addDays(new Date(), 1)
  const end = addDays(start, RENTAL_UNIT_DAYS[rentalType] - 1)

  return {
    startDate: toISODate(start),
    endDate: toISODate(end),
  }
}

export function calculateQuote(
  rate: number,
  rentalType: RentalType,
  days: number,
  quantity: number
): BookingQuote {
  const units = Math.max(1, Math.ceil(days / RENTAL_UNIT_DAYS[rentalType]))
  const safeQuantity = Math.max(1, quantity)
  const subtotal = rate * units * safeQuantity
  const fee = Math.round(subtotal * 0.05)

  return {
    days,
    units,
    rate,
    subtotal,
    fee,
    total: subtotal + fee,
  }
}

export function formatBookingDate(value: string) {
  if (!value) {
    return "—"
  }

  const date = parseISODate(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}
