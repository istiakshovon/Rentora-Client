import Image from "next/image"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { CalendarDays, Package, Pencil } from "lucide-react"

import { DashboardCard } from "@/components/dashboard/dashboard-card"
import { PageHeader } from "@/components/dashboard/page-header"
import {
  BookingStatusBadge,
  PaymentStatusBadge,
  formatRentalPeriod,
  summarizeRentalAmount,
} from "@/components/dashboard/rental-badges"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { getRentals } from "@/lib/actions/rentals"
import { getProductById } from "@/lib/api/product"
import { getSession } from "@/lib/core/server"
import { normalizeEquipment } from "@/lib/equipment"
import { formatPrice } from "@/lib/format"
import type { Rental } from "@/lib/types"

type OwnerProductDetailsPageProps = {
  params: Promise<{ id: string }>
}

function formatDate(value?: string) {
  if (!value) {
    return "N/A"
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return "N/A"
  }

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

function formatListedDate(value?: string) {
  if (!value) {
    return "N/A"
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

export default async function OwnerProductDetailsPage({
  params,
}: OwnerProductDetailsPageProps) {
  const { id } = await params
  const session = await getSession()

  if (!session?.user?.id) {
    redirect("/sign-in")
  }

  const raw = await getProductById(id).catch(() => null)

  if (!raw) {
    notFound()
  }

  const equipment = normalizeEquipment(raw)
  const isOwner =
    String(equipment.ownerid ?? "") === session.user.id ||
    (session.user.email
      ? String(equipment.owner ?? "").includes(session.user.email)
      : false)

  if (!isOwner) {
    redirect("/unauthorized")
  }

  let bookings: Rental[] = []

  try {
    bookings = (await getRentals(
      `productId=${encodeURIComponent(id)}&paymentStatus=paid`
    )) as Rental[]
  } catch (error) {
    console.error("Failed to load bookings for equipment:", error)
  }

  const earnings = bookings.reduce(
    (sum, booking) => sum + (Number(booking.total) || 0),
    0
  )
  const recentBookings = bookings.slice(0, 5)

  return (
    <div className="mx-auto max-w-[1300px]">
      <PageHeader
        title={equipment.name || "Equipment details"}
        subtitle="Review the listing information and paid bookings for this equipment."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/dashboard/owner/products/${equipment._id}/edit`}
              className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-brand-dark"
            >
              <Pencil size={15} />
              Edit
            </Link>
            <Link
              href={`/dashboard/owner/products/${equipment._id}/bookings`}
              className="inline-flex items-center gap-2 rounded-full border border-brand px-5 py-2.5 text-sm font-extrabold text-brand transition hover:bg-brand-soft"
            >
              <CalendarDays size={15} />
              Bookings
            </Link>
          </div>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <DashboardCard>
          <div className="grid gap-5 sm:grid-cols-[220px_1fr]">
            {equipment.image ? (
              <Image
                src={equipment.image}
                alt={equipment.name || "Equipment image"}
                width={520}
                height={390}
                unoptimized
                className="aspect-[4/3] w-full rounded-2xl border border-line bg-brand-soft object-cover"
              />
            ) : (
              <span className="grid aspect-[4/3] place-items-center rounded-2xl bg-brand-soft text-brand">
                <Package size={42} />
              </span>
            )}

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={equipment.status} />
                <span className="rounded-full bg-cream px-3 py-1 text-xs font-extrabold text-ink-muted">
                  {equipment.category || "Uncategorized"}
                </span>
              </div>

              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-ink">
                {equipment.name}
              </h2>

              <p className="mt-2 text-xl font-black text-brand">
                {formatPrice(equipment.price)} /{" "}
                {equipment.rentalType === "Weekly"
                  ? "week"
                  : equipment.rentalType === "Monthly"
                    ? "month"
                    : "day"}
              </p>

              <p className="mt-3 text-sm leading-6 text-ink-muted">
                {equipment.description || "No description provided."}
              </p>

              {equipment.rentalTerms ? (
                <div className="mt-4 rounded-2xl border border-line bg-cream px-4 py-3">
                  <p className="text-xs font-extrabold text-ink">
                    Rental terms
                  </p>
                  <p className="mt-1 text-xs leading-5 text-ink-muted">
                    {equipment.rentalTerms}
                  </p>
                </div>
              ) : null}
            </div>
          </div>
        </DashboardCard>

        <DashboardCard>
          <h2 className="text-base font-extrabold text-ink">
            Listing summary
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Performance and stored details for this item.
          </p>

          <div className="mt-4 grid grid-cols-3 gap-2">
            <div className="rounded-2xl bg-brand-soft px-3 py-3 text-center">
              <p className="text-lg font-black text-brand">
                {equipment.quantity}
              </p>
              <p className="text-[11px] font-bold text-ink-muted">In stock</p>
            </div>
            <div className="rounded-2xl bg-brand-soft px-3 py-3 text-center">
              <p className="text-lg font-black text-brand">
                {bookings.length}
              </p>
              <p className="text-[11px] font-bold text-ink-muted">Bookings</p>
            </div>
            <div className="rounded-2xl bg-brand-soft px-3 py-3 text-center">
              <p className="truncate text-sm font-black text-brand">
                {formatPrice(earnings)}
              </p>
              <p className="text-[11px] font-bold text-ink-muted">Earnings</p>
            </div>
          </div>

          <dl className="mt-4 grid gap-3 text-sm">
            {[
              ["Brand", equipment.brand || "N/A"],
              ["Model", equipment.model || "N/A"],
              ["Location", equipment.location || "N/A"],
              ["Condition", equipment.condition || "N/A"],
              ["Rental type", equipment.rentalType || "Daily"],
              ["Owner", equipment.owner || "N/A"],
              ["Listed", formatDate(equipment.createdAt)],
              ["Last updated", formatListedDate(equipment.updatedAt)],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex items-start justify-between gap-3 border-b border-line pb-3 last:border-b-0 last:pb-0"
              >
                <dt className="font-bold text-ink-muted">{label}</dt>
                <dd className="text-right font-semibold text-ink">{value}</dd>
              </div>
            ))}
          </dl>
        </DashboardCard>
      </div>

      <DashboardCard className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-ink">
              Recent bookings
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              Latest paid bookings for this equipment.
            </p>
          </div>
          <Link
            href={`/dashboard/owner/products/${equipment._id}/bookings`}
            className="rounded-full border border-brand px-4 py-2 text-xs font-extrabold text-brand transition hover:bg-brand-soft"
          >
            View all bookings
          </Link>
        </div>

        {recentBookings.length === 0 ? (
          <p className="mt-5 rounded-2xl border border-dashed border-line bg-cream px-5 py-8 text-center text-sm text-ink-muted">
            No paid bookings for this equipment yet.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-line">
            {recentBookings.map((booking) => (
              <li
                key={booking._id}
                className="flex flex-wrap items-start justify-between gap-3 py-3.5"
              >
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-ink">
                    {booking.userName || "Customer"}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    {formatRentalPeriod(booking.startDate, booking.endDate)} ·{" "}
                    {summarizeRentalAmount(booking.total)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <PaymentStatusBadge status={booking.paymentStatus} />
                  <BookingStatusBadge status={booking.status} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </DashboardCard>

      <Link
        href="/dashboard/owner/products"
        className="mt-5 inline-flex text-sm font-bold text-brand hover:underline"
      >
        ← Back to my equipment
      </Link>
    </div>
  )
}
