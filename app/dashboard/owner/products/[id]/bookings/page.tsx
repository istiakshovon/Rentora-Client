import Link from "next/link"
import { redirect } from "next/navigation"

import { OwnerRentalsTable } from "@/components/dashboard/owner-rentals-table"
import { PageHeader } from "@/components/dashboard/page-header"
import { getRentals } from "@/lib/actions/rentals"
import { getProductById } from "@/lib/api/product"
import { getSession } from "@/lib/core/server"
import type { Rental } from "@/lib/types"

type OwnerProductBookingsPageProps = {
  params: Promise<{ id: string }>
}

export default async function OwnerProductBookingsPage({
  params,
}: OwnerProductBookingsPageProps) {
  const { id } = await params
  const session = await getSession()

  if (!session?.user?.id) {
    redirect("/sign-in")
  }

  const product = await getProductById(id).catch(() => null)

  if (product) {
    const isOwner =
      String(product.ownerid ?? "") === session.user.id ||
      (session.user.email
        ? String(product.owner ?? "").includes(session.user.email)
        : false)

    if (!isOwner) {
      redirect("/unauthorized")
    }
  }

  let rentals: Rental[] = []
  let loadError = ""

  try {
    rentals = (await getRentals(
      `productId=${encodeURIComponent(id)}&paymentStatus=paid`
    )) as Rental[]
  } catch (error) {
    console.error("Failed to load bookings for equipment:", error)
    loadError = "Could not load bookings. Please try again."
  }

  return (
    <div className="mx-auto max-w-[1300px]">
      <PageHeader
        title={
          product?.name ? `Bookings · ${product.name}` : "Equipment bookings"
        }
        subtitle="Paid rentals customers have made for this equipment."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/dashboard/owner/products"
              className="rounded-full border border-line bg-white px-5 py-2.5 text-sm font-extrabold text-ink-muted transition hover:border-brand hover:text-brand"
            >
              My equipment
            </Link>
            <Link
              href="/dashboard/owner/rentals"
              className="rounded-full border border-brand px-5 py-2.5 text-sm font-extrabold text-brand transition hover:bg-brand-soft"
            >
              All rentals
            </Link>
          </div>
        }
      />

      <OwnerRentalsTable
        rentals={rentals}
        error={loadError}
        emptyMessage="No paid bookings for this equipment yet."
      />
    </div>
  )
}
