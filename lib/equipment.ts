import type { EquipmentCondition, RentalType } from "@/lib/types"

export const EQUIPMENT_CATEGORIES = [
  "Cameras",
  "Electronics",
  "Tools",
  "Camping",
  "Sports",
  "Vehicles",
  "Event Gear",
] as const

export const RENTAL_TYPES: RentalType[] = ["Daily", "Weekly", "Monthly"]

export const EQUIPMENT_CONDITIONS: EquipmentCondition[] = [
  "New",
  "Like new",
  "Good",
  "Fair",
]
