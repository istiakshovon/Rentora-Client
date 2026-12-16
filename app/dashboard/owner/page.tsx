import Link from "next/link"
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  Package,
  Plus,
  User,
  Wallet,
} from "lucide-react"

import { DashboardCard } from "@/components/dashboard/dashboard-card"
import { MonthlyChart } from "@/components/dashboard/monthly-chart"
import { PageHeader } from "@/components/dashboard/page-header"
import {
  BookingStatusBadge,
  PaymentStatusBadge,
  formatRentalPeriod,
  summarizeRentalAmount,
} from "@/components/dashboard/rental-badges"
import { StatCard } from "@/components/dashboard/stat-card"
import { getOwnerAnalytics } from "@/lib/actions/analytics"
import { getRentals } from "@/lib/actions/rentals"
import { getSession } from "@/lib/core/server"
import { formatPrice } from "@/lib/format"
import type { OwnerAnalytics, Rental } from "@/lib/types"

const QUICK_LINKS = [
  {
    href: "/dashboard/owner/products/add",
    title: "Add equipment",
    description: "List a new rental item for approval.",
    icon: Plus,
  },
  {
    href: "/dashboard/owner/products",
    title: "My equipment",
    description: "Manage listings, edit details and approvals.",
    icon: Package,
  },
  {
    href: "/dashboard/owner/rentals",
    title: "Equipment rentals",
    description: "Review paid bookings for your gear.",
    icon: CalendarDays,
  },
  {
    href: "/dashboard/owner/profile",
    title: "My profile",
    description: "Update your photo, phone and address.",
    icon: User,
  },
]

export default async function OwnerDashboardPage() {
  const session = await getSession()

  let analytics: OwnerAnalytics | null = null
  let rentals: Rental[] = []
  let loadError = ""

  const [analyticsResult, rentalsResult] = await Promise.allSettled([
    getOwnerAnalytics(),
    getRentals("paymentStatus=paid"),
  ])

  if (analyticsResult.status === "fulfilled") {
    analytics = analyticsResult.value
  } else {
    console.error("Failed to load owner analytics:", analyticsResult.reason)
    loadError = "Could not load your business analytics right now."
  }

  if (rentalsResult.status === "fulfilled") {
    rentals = rentalsResult.value as Rental[]
  } else {
    console.error("Failed to load owner rentals:", rentalsResult.reason)
    loadError = loadError
      ? `${loadError} Recent bookings could not be loaded.`
      : "Could not load your recent bookings right now."
  }

  const monthlyData = (analytics?.monthlyEarnings ?? []).map((point) => ({
    label: point.label || point.month,
    value: point.earnings,
  }))
  const recentRentals = rentals.slice(0, 5)

  return (
    <div className="mx-auto max-w-[1300px]">
      <PageHeader
        title={`Owner overview${session?.user?.name ? `, ${session.user.name}` : ""}`}
        subtitle="Track your equipment, bookings and earnings in one place."
      />

      {loadError ? (
        <p className="mb-5 rounded-2xl bg-[#fdf1dc] px-5 py-4 text-sm font-semibold text-[#9a5a06]">
          {loadError}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
        <StatCard
          label="Total equipment"
          value={analytics?.totalEquipment ?? 0}
          hint="Listings you created"
          icon={Package}
        />
        <StatCard
          label="Pending approval"
          value={analytics?.pendingEquipment ?? 0}
          hint="Awaiting admin review"
          icon={Clock3}
          tone="amber"
        />
        <StatCard
          label="Total bookings"
          value={analytics?.totalBookings ?? 0}
          hint="All rental requests"
          icon={CalendarDays}
          tone="blue"
        />
        <StatCard
          label="Completed rentals"
          value={analytics?.completedRentals ?? 0}
          hint="Successfully finished"
          icon={CheckCircle2}
          tone="blue"
        />
        <StatCard
          label="Total earnings"
          value={formatPrice(analytics?.totalEarnings ?? 0)}
          hint="Paid rental revenue"
          icon={Wallet}
          tone="green"
        />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <MonthlyChart
          title="Monthly earnings"
          subtitle="Paid rental revenue by month from the backend."
          data={monthlyData}
          format="currency"
        />

        <DashboardCard>
          <h2 className="text-base font-extrabold text-ink">Quick actions</h2>
          <p className="mt-1 text-xs text-ink-muted">
            Manage your listings and profile quickly.
          </p>

          <div className="mt-4 grid gap-3">
            {QUICK_LINKS.map((link) => {
              const Icon = link.icon

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center gap-3 rounded-2xl border border-line bg-cream px-4 py-3 transition hover:border-brand hover:bg-brand-soft"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-brand">
                    <Icon size={18} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-extrabold text-ink">
                      {link.title}
                    </span>
                    <span className="block text-xs text-ink-muted">
                      {link.description}
                    </span>
                  </span>
                </Link>
              )
            })}
          </div>
        </DashboardCard>
      </div>

      <DashboardCard className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-base font-extrabold text-ink">
              <CreditCard size={18} className="text-brand" />
              Recent paid bookings
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              The latest payments customers made for your equipment.
            </p>
          </div>
          <Link
            href="/dashboard/owner/rentals"
            className="rounded-full border border-brand px-4 py-2 text-xs font-extrabold text-brand transition hover:bg-brand-soft"
          >
            View all rentals
          </Link>
        </div>

        {recentRentals.length === 0 ? (
          <p className="mt-6 rounded-2xl border border-dashed border-line bg-cream px-5 py-10 text-center text-sm text-ink-muted">
            No paid bookings yet. Once customers pay for your equipment, they
            will show up here.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-line">
            {recentRentals.map((rental) => (
              <li
                key={rental._id}
                className="flex flex-wrap items-start justify-between gap-3 py-3.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold text-ink">
                    {rental.productName || "Equipment rental"}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    {rental.userName || "Customer"} ·{" "}
                    {formatRentalPeriod(rental.startDate, rental.endDate)} ·{" "}
                    {summarizeRentalAmount(rental.total)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <PaymentStatusBadge status={rental.paymentStatus} />
                  <BookingStatusBadge status={rental.status} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </DashboardCard>
    </div>
  )
}
