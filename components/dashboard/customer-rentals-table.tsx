"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useMemo, useState, type ReactNode } from "react"
import { Search } from "lucide-react"

import { DashboardCard } from "@/components/dashboard/dashboard-card"
import { DashboardFooter } from "@/components/dashboard/dashboard-footer"
import {
  BookingStatusBadge,
  displayNumber,
  formatRentalPeriod,
  PaymentStatusBadge,
  summarizeRentalAmount,
  summarizeRentalDuration,
} from "@/components/dashboard/rental-badges"
import { Input } from "@/components/ui/input"
import { useRentora } from "@/components/rentora-provider"
import type { Rental } from "@/lib/types"

const HEADINGS = [
  "Equipment",
  "Rental Period",
  "Duration",
  "Quantity",
  "Total Amount",
  "Payment Status",
  "Booking Status",
]

type CustomerRentalsTableProps = {
  rentals: Rental[]
  error?: string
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

export function CustomerRentalsTable({
  rentals,
  error = "",
}: CustomerRentalsTableProps) {
  const router = useRouter()
  const { showToast } = useRentora()
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("All")

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase()

    return rentals.filter((rental) => {
      const status = String(rental.status ?? "").toLowerCase()
      const matchesStatus =
        statusFilter === "All" || status === statusFilter.toLowerCase()
      const matchesQuery =
        !query ||
        [rental.productName, rental._id, rental.owner]
          .map((value) => String(value ?? "").toLowerCase())
          .some((value) => value.includes(query))

      return matchesStatus && matchesQuery
    })
  }, [rentals, search, statusFilter])

  return (
    <>
      <DashboardCard>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-muted"
            />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by equipment or booking id"
              aria-label="Search my rentals"
              className="h-12 rounded-full border-line bg-cream pr-4 pl-10 text-sm"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter rentals by status"
            className="h-12 rounded-full border border-line bg-cream px-5 text-sm font-semibold text-ink outline-none focus-visible:border-brand"
          >
            {["All", "pending", "confirmed", "completed", "cancelled", "rejected"].map(
              (status) => (
                <option key={status} value={status}>
                  {status === "All"
                    ? "All statuses"
                    : status.charAt(0).toUpperCase() + status.slice(1)}
                </option>
              )
            )}
          </select>

          <span className="text-xs font-bold text-ink-muted">
            {rows.length} of {rentals.length}
          </span>
        </div>

        {error ? (
          <div className="mt-4 rounded-2xl bg-[#fdf1dc] px-5 py-4 text-sm font-semibold text-[#9a5a06]">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => router.refresh()}
              className="mt-3 rounded-full bg-brand px-5 py-2 text-xs font-extrabold text-white transition hover:bg-brand-dark"
            >
              Try again
            </button>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[900px] border-separate border-spacing-0 text-left text-sm">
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
                {rentals.length === 0 ? (
                  <TableMessage>
                    You haven&apos;t booked any equipment yet.{" "}
                    <Link
                      href="/browse-products"
                      className="font-extrabold text-brand underline"
                    >
                      Browse equipment
                    </Link>
                  </TableMessage>
                ) : rows.length === 0 ? (
                  <TableMessage>No rentals match your search.</TableMessage>
                ) : (
                  rows.map((rental, index) => {
                    const quantity = displayNumber(rental.quantity)

                    return (
                      <tr
                        key={rental._id || index}
                        className="transition hover:bg-brand-soft/30"
                      >
                        <td className="border-b border-line px-5 py-4">
                          <p className="font-bold text-ink">
                            {rental.productName || "N/A"}
                          </p>
                          <p className="text-xs text-ink-muted">
                            {rental.rentalType || "Daily"} rental
                          </p>
                        </td>

                        <td className="border-b border-line px-5 py-4 font-semibold text-ink">
                          {formatRentalPeriod(
                            rental.startDate,
                            rental.endDate
                          )}
                        </td>

                        <td className="border-b border-line px-5 py-4 text-ink">
                          {summarizeRentalDuration(rental.days)}
                        </td>

                        <td className="border-b border-line px-5 py-4 font-bold text-ink">
                          {quantity === null ? "N/A" : quantity}
                        </td>

                        <td className="border-b border-line px-5 py-4 font-bold text-ink">
                          {summarizeRentalAmount(rental.total)}
                        </td>

                        <td className="border-b border-line px-5 py-4">
                          <PaymentStatusBadge status={rental.paymentStatus} />
                        </td>

                        <td className="border-b border-line px-5 py-4">
                          <BookingStatusBadge status={rental.status} />
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </DashboardCard>

      <DashboardFooter onSocialClick={showToast} />
    </>
  )
}
