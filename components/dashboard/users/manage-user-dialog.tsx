"use client"

import { useEffect } from "react"
import { X } from "lucide-react"

import { RoleSelect } from "@/components/dashboard/users/role-select"
import { formatRegistrationDate } from "@/lib/users"
import type { AdminUser, Role } from "@/lib/types"

const ROLE_HINTS: Record<Role, string> = {
  Customer: "Can browse and rent equipment.",
  Owner: "Can list and manage their own equipment.",
  Admin: "Has full access to the dashboard.",
}

type ManageUserDialogProps = {
  user: AdminUser | null
  isUpdating: boolean
  onClose: () => void
  onRoleChange: (user: AdminUser, role: Role) => void
}

function initials(name: string) {
  return name.trim().charAt(0).toUpperCase() || "?"
}

export function ManageUserDialog({
  user,
  isUpdating,
  onClose,
  onRoleChange,
}: ManageUserDialogProps) {
  useEffect(() => {
    if (!user) {
      return
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose()
      }
    }

    window.addEventListener("keydown", handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [user, onClose])

  if (!user) {
    return null
  }

  const name = user.name?.trim() || "N/A"

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="manage-user-title"
    >
      <div
        className="absolute inset-0 bg-[#18231b]/55 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-md rounded-t-[28px] bg-cream p-6 shadow-2xl sm:rounded-[28px] sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="grid size-12 shrink-0 place-items-center rounded-full bg-brand-soft text-base font-extrabold text-brand"
            >
              {initials(name)}
            </span>
            <div className="min-w-0">
              <h2
                id="manage-user-title"
                className="truncate text-lg font-extrabold tracking-tight"
              >
                {name}
              </h2>
              <p className="truncate text-xs text-ink-muted">
                {user.email?.trim() || "N/A"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close manage user dialog"
            className="rounded-full border border-line bg-white p-2 text-ink-muted transition hover:bg-brand-soft hover:text-brand"
          >
            <X size={16} />
          </button>
        </div>

        <p className="mt-4 text-xs leading-5 text-ink-muted">
          Review this account or change what the user can access. Role changes
          are saved immediately.
        </p>

        <div className="mt-5 space-y-3">
          <div className="rounded-2xl border border-line bg-white px-4 py-3">
            <p className="text-[11px] font-extrabold tracking-[0.08em] text-ink-muted uppercase">
              Role
            </p>
            <div className="mt-2">
              <RoleSelect
                value={user.role}
                disabled={isUpdating}
                userName={name}
                onChange={(role) => onRoleChange(user, role)}
              />
            </div>
            <p className="mt-2 text-xs text-ink-muted">
              {ROLE_HINTS[user.role]}
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-white px-4 py-3">
            <p className="text-[11px] font-extrabold tracking-[0.08em] text-ink-muted uppercase">
              Registration date
            </p>
            <p className="mt-1 text-sm font-bold text-ink">
              {formatRegistrationDate(user.createdAt)}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full rounded-full border border-line bg-white px-6 py-3 text-sm font-extrabold text-ink transition hover:bg-brand-soft"
        >
          Close
        </button>
      </div>
    </div>
  )
}
