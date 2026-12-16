import { CustomerRentalsTable } from "@/components/dashboard/customer-rentals-table"
import { PageHeader } from "@/components/dashboard/page-header"
import { getRentals } from "@/lib/actions/rentals"
import type { Rental } from "@/lib/types"

export default async function CustomerRentalsPage() {
  let rentals: Rental[] = []
  let loadError = ""

  try {
    rentals = (await getRentals()) as Rental[]
  } catch (error) {
    console.error("Failed to load customer rentals:", error)
    loadError = "Could not load your rentals. Please try again."
  }

  return (
    <div className="mx-auto max-w-[1300px]">
      <PageHeader
        title="My Rentals"
        subtitle="Every equipment booking you have submitted."
      />
      <CustomerRentalsTable rentals={rentals} error={loadError} />
    </div>
  )
}
