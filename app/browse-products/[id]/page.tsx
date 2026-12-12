import { notFound, redirect } from "next/navigation"

import { EquipmentDetails } from "./equipment-details"
import { getProduct, getProductById } from "@/lib/api/product"
import { getCurrentSession } from "@/lib/session"
import type {
  DetailsUser,
  Equipment,
  EquipmentApiRecord,
  RentalType,
  Role,
} from "@/lib/types"

type EquipmentDetailsPageProps = {
  params: Promise<{ id: string }>
}

function toRole(value: unknown): Role {
  const role = typeof value === "string" ? value.toLowerCase() : ""

  if (role === "owner") {
    return "Owner"
  }

  if (role === "admin") {
    return "Admin"
  }

  return "Customer"
}

function isApproved(item: { status?: string }) {
  return String(item.status).toLowerCase() === "approved"
}

function normalizeProduct(raw: EquipmentApiRecord): Equipment {
  const rentalType: RentalType =
    raw.rentalType === "Weekly" || raw.rentalType === "Monthly"
      ? raw.rentalType
      : "Daily"

  return {
    ...raw,
    price: Number(raw.price) || 0,
    quantity: Number(raw.quantity) || 0,
    rentalType,
  }
}

export default async function EquipmentDetailsPage({
  params,
}: EquipmentDetailsPageProps) {
  const { id } = await params
  // The layout already guards this route; `getCurrentSession` is cached, so
  // this call reuses the same request-scoped session without a second query.
  const session = await getCurrentSession()

  if (!session?.user) {
    redirect(
      `/sign-in?callbackUrl=${encodeURIComponent(`/browse-products/${id}`)}`
    )
  }

  const rawProduct = await getProductById(id)

  if (!rawProduct || !isApproved(rawProduct)) {
    notFound()
  }

  const equipment = normalizeProduct(rawProduct)

  let related: Equipment[] = []

  try {
    const data = await getProduct("status=Approved")

    if (Array.isArray(data)) {
      related = (data as EquipmentApiRecord[])
        .filter((item) => item._id !== equipment._id && isApproved(item))
        .slice(0, 3)
        .map(normalizeProduct)
    }
  } catch (error) {
    // Related items are optional; the details page still works without them.
    console.error("Failed to load related equipment:", error)
  }

  const user: DetailsUser = {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    role: toRole((session.user as { role?: unknown }).role),
  }

  return (
    <EquipmentDetails equipment={equipment} user={user} related={related} />
  )
}
