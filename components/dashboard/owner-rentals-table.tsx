"use client"

import { useRouter } from "next/navigation"
import { useMemo, useState, type ReactNode } from "react"
import { Search } from "lucide-react"

import { DashboardCard } from "@/components/dashboard/dashboard-card"
import { DashboardFooter } from "@/components/dashboard/dashboard-footer"
import {
  BookingStatusBadge,
  displayNumber,
  displayText,
  formatRentalPeriod,
  PaymentStatusBadge,
  summarizeRentalAmount,
  summarizeRentalDuration,
} from "@/components/dashboard/rental-badges"
import { Input } from "@/components/ui/input"
import { useRentora } from "@/components/rentora-provider"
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

type OwnerRentalsTableProps = {
  rentals: Rental[]
  error?: string
  emptyMessage?: string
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

export function OwnerRentalsTable({
  rentals,
  error = "",
  emptyMessage = "No one has rented your equipment yet.",
}: OwnerRentalsTableProps) {
  const router = useRouter()
  const { showToast } = useRentora()
  const [search, setSearch] = useState("")

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase()

    if (!query) {
      return rentals
    }

    return rentals.filter((rental) =>
      [rental.userName, rental.userEmail, rental.productName, rental.contactNumber]
        .map((value) => String(value ?? "").toLowerCase())
        .some((value) => value.includes(query))
    )
  }, [rentals, search])

  return (
    <>
      <DashboardCard>
        <div className="relative max-w-md">
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-muted"
          />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by customer or equipment"
            aria-label="Search rentals"
            className="h-12 rounded-full border-line bg-cream pr-4 pl-10 text-sm"
          />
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
                {rentals.length === 0 ? (
                  <TableMessage>{emptyMessage}</TableMessage>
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
                          <b className="font-bold text-ink">
                            {displayText(rental.productName)}
                          </b>
                          <p className="text-xs text-ink-muted">
                            {rental.rentalType || "Daily"} rental
                          </p>
                        </td>

                        <td className="border-b border-line px-5 py-4">
                          <p className="font-bold text-ink">
                            {formatRentalPeriod(
                              rental.startDate,
                              rental.endDate
                            )}
                          </p>
                          <p className="text-xs text-ink-muted">
                            {summarizeRentalDuration(rental.days)}
                          </p>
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
