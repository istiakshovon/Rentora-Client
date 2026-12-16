import type { Role, RoleKey } from "@/lib/types"

export const ROLE_OPTIONS: Role[] = ["Customer", "Owner", "Admin"]

/** Match the role values used by the rest of the app. */
export function normalizeRole(value: unknown): Role {
  const role = typeof value === "string" ? value.toLowerCase() : ""

  if (role === "owner") {
    return "Owner"
  }

  if (role === "admin") {
    return "Admin"
  }

  return "Customer"
}

/** Role path segment used by the `/dashboard/[role]` routes. */
export function toRoleKey(value: unknown): RoleKey {
  return normalizeRole(value).toLowerCase() as RoleKey
}

/** Format a registration timestamp as "02 Nov 2026". */
export function formatRegistrationDate(value?: string) {
  if (!value) {
    return "N/A"
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return "N/A"
  }

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}
