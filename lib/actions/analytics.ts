"use server"

import { API_BASE_URL } from "@/lib/api/config"
import { authFetch } from "@/lib/core/server"
import type { AdminAnalytics, OwnerAnalytics } from "@/lib/types"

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

function safeNumber(value: unknown) {
  const number = Number(value)
  return Number.isFinite(number) ? number : 0
}

/** Admin overview analytics aggregated on the backend. */
export async function getAdminAnalytics(): Promise<AdminAnalytics> {
  const response = await authFetch(`${API_BASE_URL}/analytics/admin`)
  const data = await readJson<Partial<AdminAnalytics>>(response)

  return {
    totalUsers: safeNumber(data.totalUsers),
    totalEquipment: safeNumber(data.totalEquipment),
    totalBookings: safeNumber(data.totalBookings),
    pendingApprovals: safeNumber(data.pendingApprovals),
    completedRentals: safeNumber(data.completedRentals),
    totalRevenue: safeNumber(data.totalRevenue),
    totalPayments: safeNumber(data.totalPayments),
    monthlyBookings: Array.isArray(data.monthlyBookings)
      ? data.monthlyBookings.map((point) => ({
          month: String(point.month ?? ""),
          label: String(point.label ?? point.month ?? ""),
          bookings: safeNumber(point.bookings),
          revenue: safeNumber(point.revenue),
        }))
      : [],
  }
}

/** Owner business analytics aggregated on the backend from the token owner. */
export async function getOwnerAnalytics(): Promise<OwnerAnalytics> {
  const response = await authFetch(`${API_BASE_URL}/analytics/owner`)
  const data = await readJson<
    Partial<OwnerAnalytics> & { totalListed?: unknown }
  >(response)

  return {
    totalEquipment: safeNumber(data.totalEquipment ?? data.totalListed),
    pendingEquipment: safeNumber(data.pendingEquipment),
    totalBookings: safeNumber(data.totalBookings),
    completedRentals: safeNumber(data.completedRentals),
    totalEarnings: safeNumber(data.totalEarnings),
    monthlyEarnings: Array.isArray(data.monthlyEarnings)
      ? data.monthlyEarnings.map((point) => ({
          month: String(point.month ?? ""),
          label: String(point.label ?? point.month ?? ""),
          bookings: safeNumber(point.bookings),
          earnings: safeNumber(point.earnings),
        }))
      : [],
  }
}
