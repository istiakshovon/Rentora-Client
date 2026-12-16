import type {
  Equipment,
  EquipmentApiRecord,
  EquipmentCondition,
  EquipmentStatus,
  RentalType,
} from "@/lib/types"

export const EQUIPMENT_CATEGORIES = [
  "Construction Equipment",
  "Photography Equipment",
  "Vehicles & Transportation",
  "Agriculture Equipment",
  "Electronics",
  "Event Equipment",
] as const

export const RENTAL_TYPES: RentalType[] = ["Daily", "Weekly", "Monthly"]

export const EQUIPMENT_CONDITIONS: EquipmentCondition[] = [
  "New",
  "Like new",
  "Good",
  "Fair",
]

export function normalizeEquipmentStatus(value: unknown): EquipmentStatus {
  const status = String(value ?? "").toLowerCase()

  if (status === "approved") {
    return "Approved"
  }

  if (status === "rejected") {
    return "Rejected"
  }

  return "Pending"
}

/**
 * API records can contain string prices/quantities and missing optional fields.
 * Normalising once keeps cards, tables and detail pages safe to render.
 */
export function normalizeEquipment(
  item: EquipmentApiRecord | Equipment
): Equipment {
  const raw = item as Equipment
  const rentalType: RentalType =
    raw.rentalType === "Weekly" || raw.rentalType === "Monthly"
      ? raw.rentalType
      : "Daily"

  return {
    ...raw,
    price: Number(raw.price) || 0,
    quantity: Number(raw.quantity) || 0,
    status: normalizeEquipmentStatus(raw.status),
    rentalType,
  }
}
