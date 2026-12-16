"use server"

import { API_BASE_URL } from "@/lib/api/config"
import { authFetch, protectedMutation } from "@/lib/core/server"
import { normalizeEquipment } from "@/lib/equipment"
import type { Favorite } from "@/lib/types"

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

function normalizeFavorites(payload: unknown): Favorite[] {
  if (!Array.isArray(payload)) {
    return []
  }

  return (payload as Favorite[]).map((favorite) => ({
    ...favorite,
    productId: String(favorite.productId ?? favorite.product?._id ?? ""),
    product: favorite.product ? normalizeEquipment(favorite.product) : null,
  }))
}

/** Load all favorites (with equipment details) for the current Customer. */
export async function getFavorites(): Promise<Favorite[]> {
  const response = await authFetch(`${API_BASE_URL}/favorites`)
  const payload = await readJson<unknown>(response)

  return normalizeFavorites(payload)
}

/** Convenience for the equipment details page: only the favorite product ids. */
export async function getFavoriteIds(): Promise<string[]> {
  const favorites = await getFavorites()
  return favorites
    .map((favorite) => favorite.productId)
    .filter((productId) => Boolean(productId))
}

/** Save or remove a favorite for the current Customer. */
export async function setFavoriteAction(
  productId: string,
  favorite: boolean
): Promise<{ favorite: boolean }> {
  const response = favorite
    ? await protectedMutation(`${API_BASE_URL}/favorites`, "POST", { productId })
    : await protectedMutation(
        `${API_BASE_URL}/favorites/${encodeURIComponent(productId)}`,
        "DELETE"
      )

  const data = await readJson<{ success?: boolean; message?: string }>(response)

  if (data?.success === false) {
    throw new Error(data.message || "Could not update your favorites.")
  }

  return { favorite }
}
