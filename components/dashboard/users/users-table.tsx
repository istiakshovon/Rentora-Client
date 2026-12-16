"use client"

import type { ReactNode } from "react"

import { RoleSelect } from "@/components/dashboard/users/role-select"
import { formatRegistrationDate } from "@/lib/users"
import type { AdminUser, Role } from "@/lib/types"

const HEADINGS = ["Name", "Email", "Role", "Registration Date", "Actions"]

type UsersTableProps = {
  users: AdminUser[]
  isLoading: boolean
  error: string
  currentUserId?: string
  updatingUserId: string | null
  emptyMessage: string
  onRetry: () => void
  onRoleChange: (user: AdminUser, role: Role) => void
  onManage: (user: AdminUser) => void
}

function TableMessage({ children }: { children: ReactNode }) {
  return (
    <tr>
      <td
        colSpan={HEADINGS.length}
        className="px-6 py-12 text-center text-sm text-ink-muted"
      >
        {children}
      </td>
    </tr>
  )
}

function initials(name: string) {
  return name.trim().charAt(0).toUpperCase() || "?"
}

export function UsersTable({
  users,
  isLoading,
  error,
  currentUserId,
  updatingUserId,
  emptyMessage,
  onRetry,
  onRoleChange,
  onManage,
}: UsersTableProps) {
  return (
    <div className="mt-6 overflow-hidden rounded-[24px] border border-line bg-white shadow-[0_1px_2px_rgba(23,99,49,0.04),0_14px_36px_-24px_rgba(23,99,49,0.25)]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] border-separate border-spacing-0 text-left text-sm">
          <thead>
            <tr>
              {HEADINGS.map((heading) => (
                <th
                  key={heading}
                  className="bg-brand-soft/60 px-6 py-4 text-[11px] font-extrabold tracking-[0.08em] text-ink-muted uppercase"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="[&>tr:last-child>td]:border-b-0">
            {isLoading ? (
              <TableMessage>Loading users...</TableMessage>
            ) : error ? (
              <TableMessage>
                <span className="font-semibold text-rose-600">{error}</span>
                <button
                  type="button"
                  onClick={onRetry}
                  className="mt-3 inline-flex rounded-full bg-brand px-5 py-2 text-xs font-extrabold text-white transition hover:bg-brand-dark"
                >
                  Try again
                </button>
              </TableMessage>
            ) : users.length === 0 ? (
              <TableMessage>{emptyMessage}</TableMessage>
            ) : (
              users.map((user) => {
                const name = user.name?.trim() || "N/A"
                const isCurrentUser = Boolean(
                  currentUserId && user._id === currentUserId
                )
                const isUpdating = updatingUserId === user._id

                return (
                  <tr
                    key={user._id}
                    className="transition hover:bg-brand-soft/30"
                  >
                    <td className="border-b border-line px-6 py-4">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-soft text-sm font-extrabold text-brand"
                        >
                          {initials(name)}
                        </span>

                        <span className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-ink">{name}</span>
                          {isCurrentUser ? (
                            <span className="rounded-md bg-[#eef4e4] px-2 py-0.5 text-[10px] font-extrabold text-[#4b5b43]">
                              You
                            </span>
                          ) : null}
                        </span>
                      </div>
                    </td>

                    <td className="border-b border-line px-6 py-4 text-ink-muted">
                      {user.email?.trim() || "N/A"}
                    </td>

                    <td className="border-b border-line px-6 py-4">
                      <RoleSelect
                        value={user.role}
                        disabled={isUpdating}
                        userName={name}
                        onChange={(role) => onRoleChange(user, role)}
                      />
                    </td>

                    <td className="border-b border-line px-6 py-4 text-ink-muted">
                      {formatRegistrationDate(user.createdAt)}
                    </td>

                    <td className="border-b border-line px-6 py-4">
                      <button
                        type="button"
                        onClick={() => onManage(user)}
                        aria-label={`Manage ${name}`}
                        className="rounded-full border border-brand bg-white px-5 py-2 text-sm font-bold text-brand transition hover:bg-brand-soft"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
