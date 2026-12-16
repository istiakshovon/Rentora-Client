import { API_BASE_URL } from "@/lib/api/config"
import { normalizeEquipment } from "@/lib/equipment"
import type { Equipment, EquipmentApiRecord, Rental } from "@/lib/types"
import { authFetch } from "../core/server"

/** Accept a plain array, `{ data: [...] }` or `{ products: [...] }`. */
function toProductArray(payload: unknown): Equipment[] {
  if (Array.isArray(payload)) {
    return (payload as EquipmentApiRecord[]).map(normalizeEquipment)
  }

  if (payload && typeof payload === "object") {
    const record = payload as { data?: unknown; products?: unknown }

    if (Array.isArray(record.data)) {
      return (record.data as EquipmentApiRecord[]).map(normalizeEquipment)
    }

    if (Array.isArray(record.products)) {
      return (record.products as EquipmentApiRecord[]).map(normalizeEquipment)
    }
  }

  return []
}

export const getProduct = async (query = ""): Promise<Equipment[]> => {
  const url = query
    ? `${API_BASE_URL}/products?${query}`
    : `${API_BASE_URL}/products`
  const res = await authFetch(url)

  if (!res.ok) {
    throw new Error(`Failed to fetch products: ${res.status}`)
  }

  const data: unknown = await res.json().catch(() => null)

  return toProductArray(data)
}

export const getRentals = async (query = ""): Promise<Rental[]> => {
  const url = query
    ? `${API_BASE_URL}/rentals?${query}`
    : `${API_BASE_URL}/rentals`
  const res = await authFetch(url)

  if (!res.ok) {
    throw new Error(`Failed to fetch rentals: ${res.status}`)
  }

  // An empty or unexpected body is treated as "no rentals" instead of crashing.
  const data: unknown = await res.json().catch(() => null)

  return Array.isArray(data) ? (data as Rental[]) : []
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
