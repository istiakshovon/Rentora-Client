import type { Metadata } from "next"

import { BrowseProductsPage } from "@/components/browse-products-page"
import { getProduct } from "@/lib/api/product"
import type { Equipment } from "@/lib/types"

export const metadata: Metadata = {
  title: "All Equipment — Rentora BD",
  description: "Browse approved rental equipment from owners across Bangladesh.",
}

type BrowseProductsSearchParams = {
  name?: string | string[]
  search?: string | string[]
  location?: string | string[]
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "")
}

function isApproved(item: Equipment) {
  return String(item.status).toLowerCase() === "approved"
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<BrowseProductsSearchParams>
}) {
  const params = await searchParams

  let equipment: Equipment[] = []
  let loadError = ""

  try {
    // Load approved listings from the backend (MongoDB) on the server.
    const data = await getProduct("status=Approved")
    const list: Equipment[] = Array.isArray(data) ? data : []

    equipment = list.filter(isApproved)
  } catch (error) {
    console.error("Failed to load products from the server:", error)
    loadError = "Could not load equipment from the server. Please try again later."
  }

  // `search` is accepted too, so older links keep working.
  const initialName = firstValue(params.name) || firstValue(params.search)

  return (
    <BrowseProductsPage
      initialEquipment={equipment}
      initialName={initialName}
      initialLocation={firstValue(params.location)}
      loadError={loadError}
    />
  )
}
