import { HomePage } from "@/components/home-page"
import { getPublicProducts } from "@/lib/api/catalog"
import type { Equipment } from "@/lib/types"

// Featured equipment is live from the database and can change on every visit.
export const dynamic = "force-dynamic"

export default async function Page() {
  let featuredEquipment: Equipment[] = []
  let loadError = ""

  try {
    // Featured section is DB-driven: only approved listings, newest first, max 6.
    featuredEquipment = await getPublicProducts({
      status: "Approved",
      sort: "recent",
      limit: 6,
    })
  } catch (error) {
    console.error("Failed to load featured equipment:", error)
    loadError =
      "Could not load featured equipment from the server. Please try again later."
  }

  return (
    <HomePage featuredEquipment={featuredEquipment} loadError={loadError} />
  )
}
