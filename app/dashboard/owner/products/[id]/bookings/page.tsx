"use client"

import { useEffect, useMemo, useState, type ReactNode } from "react"

import { DashboardCard } from "@/components/dashboard/dashboard-card"
import { DashboardFooter } from "@/components/dashboard/dashboard-footer"
import { PageHeader } from "@/components/dashboard/page-header"
import { Input } from "@/components/ui/input"
import { getRentals } from "@/lib/api/product"
import { formatBookingDate } from "@/lib/booking"
import { getSession } from "@/lib/core/server"
import { formatPrice, plural } from "@/lib/format"
import type { Rental } from "@/lib/types"

const HEADINGS = [
  "Customer Information",
  "Equipment",
  "Rental Duration",
  "Required Quantity",
  "Booking Amount",
  "Payment Status",
  "Booking Status",
]

const GREEN_BADGE = "bg-brand-soft text-brand"
const YELLOW_BADGE = "bg-[#fdf1dc] text-[#9a5a06]"
const NEUTRAL_BADGE = "bg-[#f1f2ed] text-ink-muted"

function displayText(value: string | null | undefined) {
  return value && value.trim() ? value : "N/A"
}

function displayNumber(value: number | string | null | undefined) {
  if (value === null || value === undefined || value === "") {
    return null
  }

  const number = Number(value)

  return Number.isFinite(number) ? number : null
}

function paymentBadge(status: string | null | undefined) {
  const key = status?.toLowerCase()

  if (key === "paid") {
    return { label: "Paid", className: GREEN_BADGE }
  }

  if (key === "unpaid") {
    return { label: "Unpaid", className: YELLOW_BADGE }
  }

  return { label: displayText(status), className: NEUTRAL_BADGE }
}

function bookingBadge(status: string | null | undefined) {
  const key = status?.toLowerCase()

  if (key === "confirmed") {
    return { label: "Confirmed", className: GREEN_BADGE }
  }

  if (key === "pending") {
    return { label: "Pending", className: YELLOW_BADGE }
  }

  return { label: displayText(status), className: NEUTRAL_BADGE }
}

function Badge({ label, className }: { label: string; className: string }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-extrabold whitespace-nowrap ${className}`}
    >
      {label}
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

export default function OwnerRentalsPage() {
  const [search, setSearch] = useState("")
  const [rentals, setRentals] = useState<Rental[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function fetchRentals() {
      try {
        const session = await getSession()

        if (!session?.user?.id) {
          return
        }

        const data = await getRentals(
          `ownerid=${session.user.id}&paymentStatus=paid`
        )

        if (!cancelled) {
          setRentals(Array.isArray(data) ? data : [])
          setError("")
        }
      } catch (fetchError) {
        console.error("Failed to fetch owner rentals:", fetchError)

        if (!cancelled) {
          setRentals([])
          setError("Could not load rentals. Please try again.")
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    fetchRentals()

    return () => {
      cancelled = true
    }
  }, [reloadToken])

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase()

    if (!query) {
      return rentals
    }

    return rentals.filter(
      (rental) =>
        String(rental.userName ?? "")
          .toLowerCase()
          .includes(query) ||
        String(rental.productName ?? "")
          .toLowerCase()
          .includes(query)
    )
  }, [rentals, search])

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
        subtitle="Paid rentals customers have made for your equipment."
      />

      <DashboardCard>
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by customer or equipment"
          aria-label="Search rentals"
          className="h-12 max-w-md rounded-full border-line bg-cream px-5 text-sm"
        />

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[1000px] border-separate border-spacing-0 text-left text-sm">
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
                <TableMessage>Loading rentals...</TableMessage>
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
              ) : rentals.length === 0 ? (
                <TableMessage>
                  No one has rented your equipment yet
                </TableMessage>
              ) : rows.length === 0 ? (
                <TableMessage>No rentals match your search.</TableMessage>
              ) : (
                rows.map((rental, index) => {
                  const days = displayNumber(rental.days)
                  const quantity = displayNumber(rental.quantity)
                  const total = displayNumber(rental.total)
                  const payment = paymentBadge(rental.paymentStatus)
                  const booking = bookingBadge(rental.status)

                  return (
                    <tr
                      key={rental._id || index}
                      className="transition hover:bg-brand-soft/30"
                    >
                      <td className="border-b border-line px-5 py-4">
                        <div className="min-w-56">
                          <p className="font-bold text-ink">
                            {displayText(rental.userName)}
                          </p>
                          <p className="text-xs text-ink-muted">
                            {displayText(rental.userEmail)}
                          </p>
                          <p className="text-xs text-ink-muted">
                            {displayText(rental.contactNumber)}
                          </p>
                          <p className="text-xs leading-5 text-ink-muted">
                            {displayText(rental.deliveryAddress)}
                          </p>
                        </div>
                      </td>

                      <td className="border-b border-line px-5 py-4">
                        <span className="flex min-w-40 items-center">
                          <b className="font-bold text-ink">
                            {displayText(rental.productName)}
                          </b>
                        </span>
                      </td>

                      <td className="border-b border-line px-5 py-4">
                        <p className="font-bold text-ink">
                          {rental.startDate
                            ? formatBookingDate(rental.startDate)
                            : "N/A"}{" "}
                          –{" "}
                          {rental.endDate
                            ? formatBookingDate(rental.endDate)
                            : "N/A"}
                        </p>
                        <p className="text-xs text-ink-muted">
                          {days === null ? "N/A" : plural(days, "day")}
                        </p>
                      </td>

                      <td className="border-b border-line px-5 py-4 font-bold text-ink">
                        {quantity === null ? "N/A" : quantity}
                      </td>

                      <td className="border-b border-line px-5 py-4 font-bold text-ink">
                        {total === null ? "N/A" : formatPrice(total)}
                      </td>

                      <td className="border-b border-line px-5 py-4">
                        <Badge
                          label={payment.label}
                          className={payment.className}
                        />
                      </td>

                      <td className="border-b border-line px-5 py-4">
                        <Badge
                          label={booking.label}
                          className={booking.className}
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
