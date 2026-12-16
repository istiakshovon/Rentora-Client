"use client"

import { ChevronDown } from "lucide-react"

import { normalizeRole, ROLE_OPTIONS } from "@/lib/users"
import type { Role } from "@/lib/types"

const ROLE_STYLES: Record<Role, string> = {
  Admin: "bg-brand text-white",
  Owner: "bg-brand-soft text-brand",
  Customer: "bg-[#f2f4ec] text-[#5b675a]",
}

type RoleSelectProps = {
  value: Role
  onChange: (role: Role) => void
  disabled?: boolean
  userName?: string
  className?: string
}

/** Compact role picker shared by the table and the manage dialog. */
export function RoleSelect({
  value,
  onChange,
  disabled = false,
  userName,
  className = "",
}: RoleSelectProps) {
  return (
    <span className={`relative inline-flex items-center ${className}`}>
      <select
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(normalizeRole(event.target.value))}
        aria-label={userName ? `Change role for ${userName}` : "Change role"}
        className={`cursor-pointer appearance-none rounded-full border-0 py-2 pr-9 pl-4 text-xs font-extrabold transition outline-none disabled:cursor-wait disabled:opacity-60 ${ROLE_STYLES[value]}`}
      >
        {ROLE_OPTIONS.map((role) => (
          <option key={role} value={role} className="bg-white text-ink">
            {role}
          </option>
        ))}
      </select>

      <ChevronDown
        size={14}
        aria-hidden="true"
        className="pointer-events-none absolute right-3"
      />
    </span>
  )
}
