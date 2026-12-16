import { CustomerFavoritesTable } from "@/components/dashboard/customer-favorites-table"
import { PageHeader } from "@/components/dashboard/page-header"
import { getFavorites } from "@/lib/actions/favorites"
import type { Favorite } from "@/lib/types"

export default async function CustomerFavoritesPage() {
  let favorites: Favorite[] = []
  let loadError = ""

  try {
    favorites = await getFavorites()
  } catch (error) {
    console.error("Failed to load customer favorites:", error)
    loadError = "Could not load your favorites. Please try again."
  }

  return (
    <div className="mx-auto max-w-[1300px]">
      <PageHeader
        title="Favorites"
        subtitle="Equipment you saved from the catalog."
      />
      <CustomerFavoritesTable favorites={favorites} error={loadError} />
    </div>
  )
}
