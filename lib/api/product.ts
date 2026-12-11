import { API_BASE_URL } from "@/lib/api/config"
import type { EquipmentApiRecord } from "@/lib/types"

export const getProduct = async (query = "") => {
  const url = query
    ? `${API_BASE_URL}/products?${query}`
    : `${API_BASE_URL}/products`
  const res = await fetch(url, { cache: "no-store" })

  if (!res.ok) {
    throw new Error(`Failed to fetch products: ${res.status}`)
  }

  return res.json()
}

export async function getProductById(
  id: string
): Promise<EquipmentApiRecord | null> {
  const res = await fetch(
    `${API_BASE_URL}/products/${encodeURIComponent(id)}`,
    {
      cache: "no-store",
    }
  )

  // The backend uses 400 for a malformed id and 404 for a missing product.
  if (res.status === 400 || res.status === 404) {
    return null
  }

  if (!res.ok) {
    throw new Error(`Failed to fetch product: ${res.status}`)
  }

  return (await res.json()) as EquipmentApiRecord
}
