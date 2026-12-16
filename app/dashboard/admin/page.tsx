import Link from "next/link"
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  Package,
  User,
  Users,
  Wallet,
} from "lucide-react"

import { DashboardCard } from "@/components/dashboard/dashboard-card"
import { MonthlyChart } from "@/components/dashboard/monthly-chart"
import { PageHeader } from "@/components/dashboard/page-header"
import { StatCard } from "@/components/dashboard/stat-card"
import { getAdminAnalytics } from "@/lib/actions/analytics"
import { getSession } from "@/lib/core/server"
import { formatPrice } from "@/lib/format"
import type { AdminAnalytics } from "@/lib/types"

const QUICK_LINKS = [
  {
    href: "/dashboard/admin/users",
    title: "Manage users",
    description: "Change roles and review registered accounts.",
    icon: Users,
  },
  {
    href: "/dashboard/admin/equipment",
    title: "All equipment",
    description: "Approve, reject, edit or delete listings.",
    icon: Package,
  },
  {
    href: "/dashboard/admin/rentals",
    title: "All rentals",
    description: "Manage booking and payment statuses.",
    icon: CalendarDays,
  },
  {
    href: "/dashboard/admin/profile",
    title: "My profile",
    description: "Update your photo, phone and address.",
    icon: User,
  },
]

export default async function AdminDashboardPage() {
  const session = await getSession()

  let analytics: AdminAnalytics | null = null
  let loadError = ""

  try {
    analytics = await getAdminAnalytics()
  } catch (error) {
    console.error("Failed to load admin analytics:", error)
    loadError =
      "Could not load platform analytics right now. Check the backend connection and try again."
  }

  const bookingData = (analytics?.monthlyBookings ?? []).map((point) => ({
    label: point.label || point.month,
    value: point.bookings,
  }))
  const revenueData = (analytics?.monthlyBookings ?? []).map((point) => ({
    label: point.label || point.month,
    value: point.revenue,
  }))

  return (
    <div className="mx-auto max-w-[1300px]">
      <PageHeader
        title={`Admin overview${session?.user?.name ? `, ${session.user.name}` : ""}`}
        subtitle="Platform-wide users, equipment, bookings and revenue analytics."
      />

      {loadError ? (
        <p className="mb-5 rounded-2xl bg-[#fdf1dc] px-5 py-4 text-sm font-semibold text-[#9a5a06]">
          {loadError}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total users"
          value={analytics?.totalUsers ?? 0}
          hint="Customers, owners and admins"
          icon={Users}
        />
        <StatCard
          label="Total equipment"
          value={analytics?.totalEquipment ?? 0}
          hint="All listings in the database"
          icon={Package}
          tone="blue"
        />
        <StatCard
          label="Total bookings"
          value={analytics?.totalBookings ?? 0}
          hint="All rental applications"
          icon={CalendarDays}
          tone="blue"
        />
        <StatCard
          label="Pending approvals"
          value={analytics?.pendingApprovals ?? 0}
          hint="Equipment waiting for review"
          icon={Clock3}
          tone="amber"
        />
        <StatCard
          label="Completed rentals"
          value={analytics?.completedRentals ?? 0}
          hint="Finished bookings"
          icon={CheckCircle2}
          tone="blue"
        />
        <StatCard
          label="Total revenue"
          value={formatPrice(analytics?.totalRevenue ?? 0)}
          hint="All paid booking totals"
          icon={Wallet}
        />
        <StatCard
          label="Payments recorded"
          value={analytics?.totalPayments ?? 0}
          hint="Verified Stripe payments"
          icon={CreditCard}
          tone="green"
        />
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-2">
        <MonthlyChart
          title="Monthly bookings"
          subtitle="Number of rental bookings created per month."
          data={bookingData}
          format="number"
        />
        <MonthlyChart
          title="Monthly revenue"
          subtitle="Booking totals grouped by month from the backend."
          data={revenueData}
          format="currency"
        />
      </div>

      <DashboardCard className="mt-6">
        <h2 className="text-base font-extrabold text-ink">Admin shortcuts</h2>
        <p className="mt-1 text-xs text-ink-muted">
          Jump to the most common moderation and management tasks.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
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
  )
}
