"use server"

import { API_BASE_URL } from "@/lib/api/config"
import { authFetch, protectedMutation } from "@/lib/core/server"
import type { AdminUser, Role } from "@/lib/types"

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

export const getUsers = async (): Promise<AdminUser[]> => {
  const res = await authFetch(`${API_BASE_URL}/users`)
  const data = await readJson<unknown>(res)

  return Array.isArray(data) ? (data as AdminUser[]) : []
}

export const updateUserRole = async (
  userId: string,
  role: Role
): Promise<AdminUser> => {
  const res = await protectedMutation(
    `${API_BASE_URL}/users/${encodeURIComponent(userId)}/role`,
    "PATCH",
    { role }
  )

  const data = await readJson<{ user?: AdminUser }>(res)

  if (!data?.user) {
    throw new Error("The backend did not return the updated user.")
  }

  return data.user
}
