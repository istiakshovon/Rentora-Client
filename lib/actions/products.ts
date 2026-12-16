"use server"

import { API_BASE_URL } from "@/lib/api/config"
import { protectedMutation } from "@/lib/core/server"
import type { EquipmentStatus } from "@/lib/types"

async function readJson<T>(response: Response): Promise<T> {
  const data = (await response.json().catch(() => null)) as
    | (T & { message?: string })
    | null

  if (!response.ok) {
    throw new Error(
      data?.message || `Request failed with status ${response.status}`
    )
  }

  return data as T
}

/** Create a listing as an Owner. The backend forces status Pending. */
export const createproducts = async (data: Record<string, unknown>) => {
  const res = await protectedMutation(`${API_BASE_URL}/products`, "POST", data)
  return readJson<{ insertedId?: string }>(res)
}

/** Update a listing. Owners own listings; Admin can update any listing. */
export const updateProduct = async (
  productId: string,
  data: Record<string, unknown>
) => {
  const res = await protectedMutation(
    `${API_BASE_URL}/products/${encodeURIComponent(productId)}`,
    "PATCH",
    data
  )
  return readJson<{ success?: boolean; product?: unknown }>(res)
}

/** Approve / reject / reset a listing. Admin only on the backend. */
export const updateProductStatus = async (
  productId: string,
  status: EquipmentStatus
) => {
  const res = await protectedMutation(
    `${API_BASE_URL}/products/${encodeURIComponent(productId)}/status`,
    "PATCH",
    { status }
  )
  return readJson<{ success?: boolean; product?: unknown }>(res)
}

/** Delete a listing. Owners can delete their own; Admin can delete any. */
export const deleteProduct = async (productId: string) => {
  const res = await protectedMutation(
    `${API_BASE_URL}/products/${encodeURIComponent(productId)}`,
    "DELETE"
  )
  return readJson<{ deletedCount?: number; success?: boolean }>(res)
}
