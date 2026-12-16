import { OwnerRentalsTable } from "@/components/dashboard/owner-rentals-table"
import { PageHeader } from "@/components/dashboard/page-header"
import { getRentals } from "@/lib/actions/rentals"
import type { Rental } from "@/lib/types"

export default async function OwnerRentalsPage() {
  let rentals: Rental[] = []
  let loadError = ""

  try {
    rentals = (await getRentals("paymentStatus=paid")) as Rental[]
  } catch (error) {
    console.error("Failed to load owner rentals:", error)
    loadError = "Could not load rentals. Please try again."
  }

  return (
    <div className="mx-auto max-w-[1300px]">
      <PageHeader
        title="Equipment Rentals"
        subtitle="Paid rentals customers have made for your equipment."
      />
      <OwnerRentalsTable rentals={rentals} error={loadError} />
    </div>
  )
}
