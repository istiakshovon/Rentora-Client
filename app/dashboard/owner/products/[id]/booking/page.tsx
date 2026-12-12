"use client"

import Image from "next/image"
import { useEffect, useMemo, useState, type ReactNode } from "react"

import { DashboardCard } from "@/components/dashboard/dashboard-card"
import { DashboardFooter } from "@/components/dashboard/dashboard-footer"
import { PageHeader } from "@/components/dashboard/page-header"
import { Input } from "@/components/ui/input"
import { API_BASE_URL } from "@/lib/api/config"
import { inclusiveDays, parseISODate } from "@/lib/booking"
import { formatPrice, plural } from "@/lib/format"

type OwnerBooking = {
  id: string
  customerName: string
  customerEmail: string
  customerPhone: string
  customerAddress: string
  equipmentName: string
  equipmentImage: string
  startDate: string
  endDate: string
  days: number | null
  quantity: number | null
  amount: number | null
  paymentStatus: string
  bookingStatus: string
}

type BadgeTone = "green" | "amber" | "red" | "blue" | "neutral"

const HEADINGS = [
  "Customer Information",
  "Equipment Information",
  "Rental Duration",
  "Required Quantity",
  "Booking Amount",
  "Payment Status",
  "Booking Status",
]

const BADGE_TONE: Record<BadgeTone, string> = {
  green: "bg-brand-soft text-brand",
  amber: "bg-[#fdf1dc] text-[#9a5a06]",
  red: "bg-[#fde8e6] text-[#b42318]",
  blue: "bg-[#e7eef7] text-[#275a8a]",
  neutral: "bg-[#f1f2ed] text-ink-muted",
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {}
}

function firstText(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) {
      return value.trim()
    }

    if (typeof value === "number" && Number.isFinite(value)) {
      return String(value)
    }
  }

  return ""
}

function firstNumber(...values: unknown[]): number | null {
  for (const value of values) {
    if (value === null || value === undefined || value === "") {
      continue
    }

    const number = Number(value)

    if (Number.isFinite(number)) {
      return number
    }
  }

  return null
}

function readBookingList(data: unknown): unknown[] {
  if (Array.isArray(data)) {
    return data
  }

  const record = asRecord(data)

  for (const key of ["bookings", "rentals", "data", "results"]) {
    if (Array.isArray(record[key])) {
      return record[key] as unknown[]
    }
  }

  return []
}

function normalizeBooking(value: unknown, index: number): OwnerBooking {
  const row = asRecord(value)
  const customer = asRecord(
    row.customerInfo ?? row.customer ?? row.user ?? row.renter
  )
  const equipment = asRecord(row.equipmentInfo ?? row.equipment ?? row.product)

  const startDate = firstText(
    row.startDate,
    row.start_date,
    row.rentalStartDate,
    row.rental_start_date,
    row.from
  )
  const endDate = firstText(
    row.endDate,
    row.end_date,
    row.rentalEndDate,
    row.rental_end_date,
    row.to
  )
  const explicitDays = firstNumber(
    row.days,
    row.dayCount,
    row.day_count,
    row.totalDays,
    row.total_days
  )
  const computedDays =
    startDate && endDate
      ? inclusiveDays(startDate.slice(0, 10), endDate.slice(0, 10))
      : 0

  return {
    id:
      firstText(row._id, row.id, row.bookingId, row.booking_id) ||
      `booking-${index}`,
    customerName: firstText(
      customer.name,
      row.customerName,
      row.customer_name,
      row.userName,
      row.user_name
    ),
    customerEmail: firstText(
      customer.email,
      row.customerEmail,
      row.customer_email,
      row.userEmail,
      row.user_email
    ),
    customerPhone: firstText(
      customer.phone,
      customer.contactNumber,
      row.customerPhone,
      row.customer_phone,
      row.phone,
      row.contactNumber,
      row.contact_number
    ),
    customerAddress: firstText(
      customer.address,
      row.customerAddress,
      row.customer_address,
      row.deliveryAddress,
      row.delivery_address,
      row.address
    ),
    equipmentName: firstText(
      equipment.name,
      row.equipmentName,
      row.equipment_name,
      row.productName,
      row.product_name
    ),
    equipmentImage: firstText(
      equipment.image,
      row.equipmentImage,
      row.equipment_image,
      row.productImage,
      row.product_image,
      row.image
    ),
    startDate,
    endDate,
    days: explicitDays ?? (computedDays > 0 ? computedDays : null),
    quantity: firstNumber(
      row.quantity,
      row.qty,
      row.requiredQuantity,
      row.required_quantity,
      row.units
    ),
    amount: firstNumber(
      row.amount,
      row.total,
      row.bookingAmount,
      row.booking_amount,
      row.totalAmount,
      row.total_amount
    ),
    paymentStatus: firstText(
      row.paymentStatus,
      row.payment_status,
      row.payment
    ),
    bookingStatus: firstText(row.bookingStatus, row.booking_status, row.status),
  }
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function paymentBadge(value: string): { label: string; tone: BadgeTone } {
  const key = value.trim().toLowerCase()

  if (key === "paid") {
    return { label: "Paid", tone: "green" }
  }

  if (key === "unpaid" || key === "pending") {
    return { label: "Unpaid", tone: "amber" }
  }

  return { label: value ? capitalize(value) : "N/A", tone: "neutral" }
}

function bookingBadge(value: string): { label: string; tone: BadgeTone } {
  const key = value.trim().toLowerCase()

  if (key === "confirmed" || key === "approved") {
    return { label: "Confirmed", tone: "green" }
  }

  if (key === "completed" || key === "complete") {
    return { label: "Completed", tone: "blue" }
  }

  if (key === "cancelled" || key === "canceled") {
    return { label: "Cancelled", tone: "red" }
  }

  return { label: value ? capitalize(value) : "N/A", tone: "neutral" }
}

function formatDate(value: string) {
  if (!value) {
    return "N/A"
  }

  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value)
  const date = dateOnly ? parseISODate(value) : new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

function Badge({ label, tone }: { label: string; tone: BadgeTone }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-extrabold whitespace-nowrap ${BADGE_TONE[tone]}`}
    >
      {label}
    </span>
  )
}

function EquipmentThumb({ name, image }: { name: string; image: string }) {
  if (image) {
    return (
      <Image
        src={image}
        alt={name || "Equipment image"}
        width={48}
        height={48}
        unoptimized
        className="size-12 shrink-0 rounded-xl bg-brand-soft object-cover"
      />
    )
  }

  return (
    <span
      aria-hidden="true"
      className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-soft text-sm font-extrabold text-brand"
    >
      {name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  )
}

function TableMessage({ children }: { children: ReactNode }) {
  return (
    <tr>
      <td
        colSpan={HEADINGS.length}
        className="px-5 py-10 text-center text-sm text-ink-muted"
      >
        {children}
      </td>
    </tr>
  )
}

export default function ProductsBookingPage() {
  const [search, setSearch] = useState("")
  const [bookings, setBookings] = useState<OwnerBooking[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function loadBookings() {
      try {
        const response = await fetch(`${API_BASE_URL}/bookings/owner`, {
          credentials: "include",
          cache: "no-store",
        })

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`)
        }

        const data: unknown = await response.json()
        const list = readBookingList(data)

        if (!cancelled) {
          setBookings(list.map(normalizeBooking))
          setError("")
        }
      } catch (loadError) {
        console.error("Failed to fetch owner bookings:", loadError)

        if (!cancelled) {
          setBookings([])
          setError("Could not load bookings. Please try again.")
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    loadBookings()

    return () => {
      cancelled = true
    }
  }, [reloadToken])

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase()

    if (!query) {
      return bookings
    }

    return bookings.filter(
      (booking) =>
        booking.customerName.toLowerCase().includes(query) ||
        booking.equipmentName.toLowerCase().includes(query)
    )
  }, [bookings, search])

  function showToast(message: string) {
    alert(message)
  }

  function retry() {
    setIsLoading(true)
    setError("")
    setReloadToken((current) => current + 1)
  }

  return (
    <div className="mx-auto max-w-[1300px]">
      <PageHeader
        title="My Equipment Rental"
        subtitle="Bookings customers have made for your equipment."
      />

      <DashboardCard>
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by customer or equipment"
          aria-label="Search bookings"
          className="h-12 max-w-md rounded-full border-line bg-cream px-5 text-sm"
        />

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[1100px] border-separate border-spacing-0 text-left text-sm">
            <thead>
              <tr>
                {HEADINGS.map((heading) => (
                  <th
                    key={heading}
                    className="bg-brand-soft px-5 py-4 text-xs font-extrabold text-ink-muted first:rounded-l-2xl last:rounded-r-2xl"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="[&>tr:last-child>td]:border-b-0">
              {isLoading ? (
                <TableMessage>Loading bookings...</TableMessage>
              ) : error ? (
                <TableMessage>
                  <span className="font-semibold text-rose-600">{error}</span>
                  <button
                    type="button"
                    onClick={retry}
                    className="mt-3 inline-flex rounded-full bg-brand px-5 py-2 text-xs font-extrabold text-white transition hover:bg-brand-dark"
                  >
                    Try again
                  </button>
                </TableMessage>
              ) : bookings.length === 0 ? (
                <TableMessage>
                  No one has rented your equipment yet
                </TableMessage>
              ) : rows.length === 0 ? (
                <TableMessage>No bookings match your search.</TableMessage>
              ) : (
                rows.map((booking) => {
                  const payment = paymentBadge(booking.paymentStatus)
                  const bookingStatus = bookingBadge(booking.bookingStatus)

                  return (
                    <tr
                      key={booking.id}
                      className="transition hover:bg-brand-soft/30"
                    >
                      <td className="border-b border-line px-5 py-4">
                        <div className="min-w-56">
                          <p className="font-bold text-ink">
                            {booking.customerName || "N/A"}
                          </p>
                          <p className="text-xs text-ink-muted">
                            {booking.customerEmail || "N/A"}
                          </p>
                          <p className="text-xs text-ink-muted">
                            {booking.customerPhone || "N/A"}
                          </p>
                          <p className="text-xs leading-5 text-ink-muted">
                            {booking.customerAddress || "N/A"}
                          </p>
                        </div>
                      </td>

                      <td className="border-b border-line px-5 py-4">
                        <span className="flex min-w-48 items-center gap-3">
                          <EquipmentThumb
                            name={booking.equipmentName}
                            image={booking.equipmentImage}
                          />
                          <b className="font-bold text-ink">
                            {booking.equipmentName || "N/A"}
                          </b>
                        </span>
                      </td>

                      <td className="border-b border-line px-5 py-4">
                        <p className="font-bold text-ink">
                          {formatDate(booking.startDate)} –{" "}
                          {formatDate(booking.endDate)}
                        </p>
                        <p className="text-xs text-ink-muted">
                          {booking.days === null
                            ? "N/A"
                            : plural(booking.days, "day")}
                        </p>
                      </td>

                      <td className="border-b border-line px-5 py-4 font-bold text-ink">
                        {booking.quantity === null ? "N/A" : booking.quantity}
                      </td>

                      <td className="border-b border-line px-5 py-4 font-bold text-ink">
                        {booking.amount === null
                          ? "N/A"
                          : formatPrice(booking.amount)}
                      </td>

                      <td className="border-b border-line px-5 py-4">
                        <Badge label={payment.label} tone={payment.tone} />
                      </td>

                      <td className="border-b border-line px-5 py-4">
                        <Badge
                          label={bookingStatus.label}
                          tone={bookingStatus.tone}
                        />
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </DashboardCard>

      <DashboardFooter onSocialClick={showToast} />
    </div>
  )
}
