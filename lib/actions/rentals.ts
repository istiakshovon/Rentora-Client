"use server"

import { API_BASE_URL } from "@/lib/api/config"
import { authFetch, protectedMutation } from "@/lib/core/server"
import type {
  RentalPaymentStatus,
  RentalStatus,
  RentalType,
} from "@/lib/types"

export type RentalApplication = {
  _id: string
  userId: string
  userName: string
  userEmail: string
  productId: string
  productName: string
  owner: string
  ownerid?: string | null
  rentalType: RentalType
  startDate: string
  endDate: string
  days: number
  units: number
  quantity: number
  rate: number
  subtotal: number
  fee: number
  total: number
  contactNumber: string
  deliveryAddress: string
  notes: string
  status: RentalStatus
  paymentStatus: RentalPaymentStatus
  createdAt: string
  updatedAt: string
}

export type CreateRentalApplicationInput = {
  userId: string
  userName: string
  userEmail: string
  productId: string
  startDate: string
  endDate: string
  quantity: number
  contactNumber: string
  deliveryAddress: string
  notes?: string
}

export type CreateRentalApplicationResult = {
  success: boolean
  rentalId: string
  rental: RentalApplication
}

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

/**
 * Submit a rental application. The backend re-prices it from the product and
 * takes the customer identity from the verified token, not from this body.
 */
export async function createRentalApplication(
  input: CreateRentalApplicationInput
): Promise<CreateRentalApplicationResult> {
  const response = await protectedMutation(
    `${API_BASE_URL}/rentals`,
    "POST",
    input
  )
  const data = await readJson<
    Partial<CreateRentalApplicationResult> & { message?: string }
  >(response)

  if (!data?.success) {
    throw new Error(data?.message || "Could not submit your rental application.")
  }

  return data as CreateRentalApplicationResult
}

/** Load rentals visible to the current user/owner/admin. */
export async function getRentals(query = ""): Promise<RentalApplication[]> {
  const url = query
    ? `${API_BASE_URL}/rentals?${query}`
    : `${API_BASE_URL}/rentals`
  const response = await authFetch(url)
  const data = await readJson<unknown>(response)

  return Array.isArray(data) ? (data as RentalApplication[]) : []
}

/** Admin management of a rental's booking and payment status. */
export async function updateRental(
  rentalId: string,
  patch: {
    status?: RentalStatus | string
    paymentStatus?: RentalPaymentStatus | string
  }
): Promise<{ success?: boolean; rental?: RentalApplication }> {
  const response = await protectedMutation(
    `${API_BASE_URL}/rentals/${encodeURIComponent(rentalId)}`,
    "PATCH",
    patch
  )
  return readJson<{ success?: boolean; rental?: RentalApplication }>(response)
}
