import { API_BASE_URL } from "@/lib/api/config"
import { normalizeEquipment } from "@/lib/equipment"
import type { Equipment } from "@/lib/types"

export type CatalogQuery = {
  name?: string
  search?: string
  location?: string
  category?: string
  rentalType?: string
  minPrice?: string | number
  maxPrice?: string | number
  availability?: string
  status?: string
  sort?: string
  limit?: string | number
}

/** Turn a plain array, `{ data: [...] }` or `{ products: [...] }` into a list. */
export function toEquipmentArray(payload: unknown): Equipment[] {
  if (Array.isArray(payload)) {
    return (payload as Equipment[]).map(normalizeEquipment)
  }

  if (payload && typeof payload === "object") {
    const record = payload as { data?: unknown; products?: unknown }

    if (Array.isArray(record.data)) {
      return (record.data as Equipment[]).map(normalizeEquipment)
    }

    if (Array.isArray(record.products)) {
      return (record.products as Equipment[]).map(normalizeEquipment)
    }
  }

  return []
}

/**
 * Public catalog fetch for home, browse and related equipment pages.
 * It intentionally does not use the session token, so guests can browse.
 */
export async function getPublicProducts(
  query: CatalogQuery = {}
): Promise<Equipment[]> {
  const params = new URLSearchParams()

  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      params.set(key, String(value))
    }
  })

  const queryString = params.toString()
  const url = queryString
    ? `${API_BASE_URL}/products?${queryString}`
    : `${API_BASE_URL}/products`

  const response = await fetch(url, { cache: "no-store" })

  if (!response.ok) {
    throw new Error(`Failed to fetch products: ${response.status}`)
  }

  const payload: unknown = await response.json().catch(() => null)
  return toEquipmentArray(payload)
}
