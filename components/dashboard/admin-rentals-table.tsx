"use client"

import { useRouter } from "next/navigation"
import { useMemo, useState, type ReactNode } from "react"
import { Search } from "lucide-react"

import { DashboardCard } from "@/components/dashboard/dashboard-card"
import { DashboardFooter } from "@/components/dashboard/dashboard-footer"
import {
  displayNumber,
  displayText,
  formatRentalPeriod,
  summarizeRentalAmount,
  summarizeRentalDuration,
} from "@/components/dashboard/rental-badges"
import { Input } from "@/components/ui/input"
import { useRentora } from "@/components/rentora-provider"
import { updateRental } from "@/lib/actions/rentals"
import type {
  Rental,
  RentalPaymentStatus,
  RentalStatus,
} from "@/lib/types"

const HEADINGS = [
  "Customer Information",
  "Equipment",
  "Rental Duration",
  "Quantity",
  "Amount",
  "Payment Status",
  "Booking Status",
]

const RENTAL_STATUSES: RentalStatus[] = [
  "pending",
  "confirmed",
  "completed",
  "cancelled",
  "rejected",
]

const PAYMENT_STATUSES: RentalPaymentStatus[] = ["unpaid", "paid", "refunded"]

const RENTAL_STATUS_STYLES: Record<string, string> = {
  pending: "bg-[#fdf1dc] text-[#9a5a06]",
  confirmed: "bg-brand-soft text-brand",
  completed: "bg-[#e7eef7] text-[#275a8a]",
  cancelled: "bg-[#fde8e6] text-[#b42318]",
  rejected: "bg-[#fde8e6] text-[#b42318]",
}

const PAYMENT_STATUS_STYLES: Record<string, string> = {
  unpaid: "bg-[#fdf1dc] text-[#9a5a06]",
  paid: "bg-brand-soft text-brand",
  refunded: "bg-[#e7eef7] text-[#275a8a]",
}

const DEFAULT_SELECT_STYLE = "bg-[#f1f2ed] text-ink-muted"

type StatusOverride = {
  status?: RentalStatus
  paymentStatus?: RentalPaymentStatus
}

type AdminRentalsTableProps = {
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

function readableStatus(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export function AdminRentalsTable({
  rentals,
  error = "",
}: AdminRentalsTableProps) {
  const router = useRouter()
  const { showToast } = useRentora()
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("All")
  const [paymentFilter, setPaymentFilter] = useState("All")
  const [overrides, setOverrides] = useState<Record<string, StatusOverride>>({})
  const [busyId, setBusyId] = useState<string | null>(null)

  const mergedRentals = useMemo(
    () =>
      rentals.map((rental) => {
        const override = overrides[rental._id]

        return override ? { ...rental, ...override } : rental
      }),
    [rentals, overrides]
  )

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase()

    return mergedRentals.filter((rental) => {
      const status = String(rental.status ?? "").toLowerCase()
      const paymentStatus = String(rental.paymentStatus ?? "").toLowerCase()
      const matchesStatus =
        statusFilter === "All" || status === statusFilter.toLowerCase()
      const matchesPayment =
        paymentFilter === "All" || paymentStatus === paymentFilter.toLowerCase()
      const matchesQuery =
        !query ||
        [
          rental.userName,
          rental.userEmail,
          rental.productName,
          rental.contactNumber,
          rental._id,
        ]
          .map((value) => String(value ?? "").toLowerCase())
          .some((value) => value.includes(query))

      return matchesStatus && matchesPayment && matchesQuery
    })
  }, [mergedRentals, search, statusFilter, paymentFilter])

  async function handleUpdate(
    rental: Rental,
    patch: StatusOverride
  ) {
    if (busyId) {
      return
    }

    setBusyId(rental._id)

    try {
      const result = await updateRental(rental._id, patch)

      if (result.success === false) {
        throw new Error("The backend could not update this rental.")
      }

      setOverrides((current) => ({
        ...current,
        [rental._id]: { ...current[rental._id], ...patch },
      }))
      showToast("Rental updated successfully.")
      router.refresh()
    } catch (updateError) {
      showToast(
        updateError instanceof Error
          ? updateError.message
          : "Could not update the rental. Please try again."
      )
    } finally {
      setBusyId(null)
    }
  }

  return (
    <>
      <DashboardCard>
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_190px_190px]">
          <div className="relative">
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-muted"
            />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by customer, email, equipment or id"
              aria-label="Search all rentals"
              className="h-12 rounded-full border-line bg-cream pr-4 pl-10 text-sm"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter by booking status"
            className="h-12 rounded-full border border-line bg-cream px-5 text-sm font-semibold text-ink outline-none focus-visible:border-brand"
          >
            <option value="All">All booking statuses</option>
            {RENTAL_STATUSES.map((status) => (
              <option key={status} value={status}>
                {readableStatus(status)}
              </option>
            ))}
          </select>

          <select
            value={paymentFilter}
            onChange={(event) => setPaymentFilter(event.target.value)}
            aria-label="Filter by payment status"
            className="h-12 rounded-full border border-line bg-cream px-5 text-sm font-semibold text-ink outline-none focus-visible:border-brand"
          >
            <option value="All">All payment statuses</option>
            {PAYMENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {readableStatus(status)}
              </option>
            ))}
          </select>
        </div>

        <p className="mt-4 text-xs font-bold text-ink-muted">
          Showing {rows.length} of {mergedRentals.length} rentals
        </p>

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
            <table className="w-full min-w-[1120px] border-separate border-spacing-0 text-left text-sm">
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
                {mergedRentals.length === 0 ? (
                  <TableMessage>No rentals have been booked yet.</TableMessage>
                ) : rows.length === 0 ? (
                  <TableMessage>
                    No rentals match your search or filters.
                  </TableMessage>
                ) : (
                  rows.map((rental, index) => {
                    const quantity = displayNumber(rental.quantity)
                    const status = String(rental.status ?? "pending").toLowerCase()
                    const paymentStatus = String(
                      rental.paymentStatus ?? "unpaid"
                    ).toLowerCase()
                    const busy = busyId === rental._id

                    return (
                      <tr
                        key={rental._id || index}
                        className="transition hover:bg-brand-soft/30"
                      >
                        <td className="border-b border-line px-5 py-4">
                          <div className="min-w-52">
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
                          <select
                            value={paymentStatus}
                            disabled={busy}
                            onChange={(event) =>
                              handleUpdate(rental, {
                                paymentStatus: event.target
                                  .value as RentalPaymentStatus,
                              })
                            }
                            aria-label={`Payment status for ${displayText(rental.productName)}`}
                            className={`cursor-pointer appearance-none rounded-full border-0 px-3 py-2 text-xs font-extrabold outline-none transition disabled:cursor-wait disabled:opacity-60 ${
                              PAYMENT_STATUS_STYLES[paymentStatus] ??
                              DEFAULT_SELECT_STYLE
                            }`}
                          >
                            {PAYMENT_STATUSES.map((value) => (
                              <option
                                key={value}
                                value={value}
                                className="bg-white text-ink"
                              >
                                {readableStatus(value)}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="border-b border-line px-5 py-4">
                          <select
                            value={status}
                            disabled={busy}
                            onChange={(event) =>
                              handleUpdate(rental, {
                                status: event.target.value as RentalStatus,
                              })
                            }
                            aria-label={`Booking status for ${displayText(rental.productName)}`}
                            className={`cursor-pointer appearance-none rounded-full border-0 px-3 py-2 text-xs font-extrabold outline-none transition disabled:cursor-wait disabled:opacity-60 ${
                              RENTAL_STATUS_STYLES[status] ??
                              DEFAULT_SELECT_STYLE
                            }`}
                          >
                            {RENTAL_STATUSES.map((value) => (
                              <option
                                key={value}
                                value={value}
                                className="bg-white text-ink"
                              >
                                {readableStatus(value)}
                              </option>
                            ))}
                          </select>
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
