import { AdminRentalsTable } from "@/components/dashboard/admin-rentals-table"
import { PageHeader } from "@/components/dashboard/page-header"
import { getRentals } from "@/lib/actions/rentals"
import type { Rental } from "@/lib/types"

export default async function AdminRentalsPage() {
  let rentals: Rental[] = []
  let loadError = ""

  try {
    rentals = (await getRentals()) as Rental[]
  } catch (error) {
    console.error("Failed to load all rentals:", error)
    loadError = "Could not load rentals. Please try again."
  }

  return (
    <div className="mx-auto max-w-[1300px]">
      <PageHeader
        title="All Rentals"
        subtitle="Search every booking and update its payment or rental status."
      />
      <AdminRentalsTable rentals={rentals} error={loadError} />
    </div>
  )
}
