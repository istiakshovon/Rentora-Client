import type { Metadata } from "next"

import { BrowseProductsPage } from "@/components/browse-products-page"
import type { EquipmentFilters } from "@/components/equipment-filters"
import { getPublicProducts } from "@/lib/api/catalog"
import type { Equipment } from "@/lib/types"

export const metadata: Metadata = {
  title: "All Equipment — Rentora BD",
  description: "Browse approved rental equipment from owners across Bangladesh.",
}

type BrowseProductsSearchParams = {
  name?: string | string[]
  search?: string | string[]
  location?: string | string[]
  category?: string | string[]
  type?: string | string[]
  rentalType?: string | string[]
  min?: string | string[]
  minPrice?: string | string[]
  max?: string | string[]
  maxPrice?: string | string[]
  availability?: string | string[]
  sort?: string | string[]
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "")
}

function asFilterValue(value: string, fallback = "all") {
  const trimmed = value.trim()
  return trimmed && trimmed.toLowerCase() !== "all" ? trimmed : fallback
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<BrowseProductsSearchParams>
}) {
  const params = await searchParams

  const filters: EquipmentFilters = {
    name: firstValue(params.name) || firstValue(params.search),
    location: firstValue(params.location),
    category: asFilterValue(firstValue(params.category)),
    type: asFilterValue(
      firstValue(params.type) || firstValue(params.rentalType)
    ),
    min: firstValue(params.minPrice) || firstValue(params.min),
    max: firstValue(params.maxPrice) || firstValue(params.max),
    availability: asFilterValue(firstValue(params.availability)) as
      | "all"
      | "available"
      | "unavailable",
    sort: (["recent", "low", "high"].includes(firstValue(params.sort))
      ? firstValue(params.sort)
      : "recent") as EquipmentFilters["sort"],
  }

  let equipment: Equipment[] = []
  let loadError = ""

  try {
    // Every search, filter and sort is sent to the backend so pagination and
    // large catalogs never depend on downloading every listing to the browser.
    equipment = await getPublicProducts({
      name: filters.name.trim() || undefined,
      location: filters.location.trim() || undefined,
      category: filters.category === "all" ? undefined : filters.category,
      rentalType: filters.type === "all" ? undefined : filters.type,
      minPrice: filters.min.trim() || undefined,
      maxPrice: filters.max.trim() || undefined,
      availability:
        filters.availability === "all" ? undefined : filters.availability,
      sort: filters.sort,
      status: "Approved",
    })
  } catch (error) {
    console.error("Failed to load products from the server:", error)
    loadError =
      "Could not load equipment from the server. Please try again later."
  }

  return (
    <BrowseProductsPage
      initialEquipment={equipment}
      initialFilters={filters}
      loadError={loadError}
    />
  )
}
