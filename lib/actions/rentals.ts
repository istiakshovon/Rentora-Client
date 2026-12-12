import { API_BASE_URL } from "@/lib/api/config"
import type { RentalType } from "@/lib/types"

export type RentalStatus = "pending" | "approved" | "rejected" | "cancelled"
export type RentalPaymentStatus = "unpaid" | "paid" | "refunded"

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

/** Submit a rental application. The server re-prices it from the product. */
export async function createRentalApplication(
  input: CreateRentalApplicationInput
): Promise<CreateRentalApplicationResult> {
  const response = await fetch(`${API_BASE_URL}/rentals`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  })

  const data = (await response.json().catch(() => null)) as
    (Partial<CreateRentalApplicationResult> & { message?: string }) | null

  if (!response.ok || !data?.success) {
    throw new Error(
      data?.message || "Could not submit your rental application."
    )
  }

  return data as CreateRentalApplicationResult
}

/** Load rental applications, optionally filtered by user, owner or product. */
export async function getRentals(query = "") {
  const url = query
    ? `${API_BASE_URL}/rentals?${query}`
    : `${API_BASE_URL}/rentals`
  const response = await fetch(url, { cache: "no-store" })

  if (!response.ok) {
    throw new Error(`Failed to fetch rentals: ${response.status}`)
  }

  return (await response.json()) as RentalApplication[]
}
