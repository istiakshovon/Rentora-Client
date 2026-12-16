import Link from "next/link"
import {
  CalendarDays,
  CheckCircle2,
  Heart,
  Hourglass,
  PackageSearch,
  User,
} from "lucide-react"

import { DashboardCard } from "@/components/dashboard/dashboard-card"
import { PageHeader } from "@/components/dashboard/page-header"
import {
  BookingStatusBadge,
  PaymentStatusBadge,
  formatRentalPeriod,
  summarizeRentalAmount,
} from "@/components/dashboard/rental-badges"
import { StatCard } from "@/components/dashboard/stat-card"
import { getFavorites } from "@/lib/actions/favorites"
import { getRentals } from "@/lib/actions/rentals"
import { getSession } from "@/lib/core/server"
import type { Favorite, Rental } from "@/lib/types"

const QUICK_LINKS = [
  {
    href: "/browse-products",
    title: "Browse equipment",
    description: "Find approved rentals across Bangladesh.",
    icon: PackageSearch,
  },
  {
    href: "/dashboard/customer/rentals",
    title: "My rentals",
    description: "Track your booking and payment status.",
    icon: CalendarDays,
  },
  {
    href: "/dashboard/customer/favorites",
    title: "Favorites",
    description: "Open the equipment you saved for later.",
    icon: Heart,
  },
  {
    href: "/dashboard/customer/profile",
    title: "Profile",
    description: "Update your photo, phone and address.",
    icon: User,
  },
]

export default async function CustomerDashboardPage() {
  const session = await getSession()

  let rentals: Rental[] = []
  let favorites: Favorite[] = []
  let loadError = ""

  const [rentalsResult, favoritesResult] = await Promise.allSettled([
    getRentals(),
    getFavorites(),
  ])

  if (rentalsResult.status === "fulfilled") {
    rentals = rentalsResult.value as Rental[]
  } else {
    console.error("Failed to load customer rentals:", rentalsResult.reason)
    loadError = "Could not load your rentals right now."
  }

  if (favoritesResult.status === "fulfilled") {
    favorites = favoritesResult.value
  } else {
    console.error("Failed to load customer favorites:", favoritesResult.reason)
    loadError = loadError
      ? `${loadError} Favorites could not be loaded.`
      : "Could not load your favorites right now."
  }

  const activeRentals = rentals.filter((rental) =>
    ["pending", "confirmed"].includes(String(rental.status ?? "").toLowerCase())
  ).length
  const completedRentals = rentals.filter(
    (rental) => String(rental.status ?? "").toLowerCase() === "completed"
  ).length
  const recentRentals = [...rentals]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime()
    )
    .slice(0, 5)

  return (
    <div className="mx-auto max-w-[1300px]">
      <PageHeader
        title={`Welcome back${session?.user?.name ? `, ${session.user.name}` : ""}`}
        subtitle="Here is a quick overview of your bookings and saved equipment."
      />

      {loadError ? (
        <p className="mb-5 rounded-2xl bg-[#fdf1dc] px-5 py-4 text-sm font-semibold text-[#9a5a06]">
          {loadError}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total bookings"
          value={rentals.length}
          hint="All rental applications"
          icon={CalendarDays}
        />
        <StatCard
          label="Active rentals"
          value={activeRentals}
          hint="Pending or confirmed"
          icon={Hourglass}
          tone="amber"
        />
        <StatCard
          label="Completed rentals"
          value={completedRentals}
          hint="Finished bookings"
          icon={CheckCircle2}
          tone="blue"
        />
        <StatCard
          label="Saved favorites"
          value={favorites.length}
          hint="Equipment you liked"
          icon={Heart}
          tone="rose"
        />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
        <DashboardCard>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-ink">
                Recent rentals
              </h2>
              <p className="mt-1 text-xs text-ink-muted">
                Your latest booking applications and their status.
              </p>
            </div>
            <Link
              href="/dashboard/customer/rentals"
              className="rounded-full border border-brand px-4 py-2 text-xs font-extrabold text-brand transition hover:bg-brand-soft"
            >
              View all rentals
            </Link>
          </div>

          {recentRentals.length === 0 ? (
            <p className="mt-6 rounded-2xl border border-dashed border-line bg-cream px-5 py-10 text-center text-sm text-ink-muted">
              You have not booked any equipment yet.{" "}
              <Link
                href="/browse-products"
                className="font-extrabold text-brand underline"
              >
                Browse equipment
              </Link>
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

        <DashboardCard>
          <h2 className="text-base font-extrabold text-ink">Quick actions</h2>
          <p className="mt-1 text-xs text-ink-muted">
            Jump straight to the most useful pages.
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
    </div>
  )
}
