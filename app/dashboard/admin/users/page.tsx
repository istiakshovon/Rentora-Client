"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { Search } from "lucide-react"

import { useRentora } from "@/components/rentora-provider"
import { DashboardFooter } from "@/components/dashboard/dashboard-footer"
import { PageHeader } from "@/components/dashboard/page-header"
import { ManageUserDialog } from "@/components/dashboard/users/manage-user-dialog"
import { UserStatCard } from "@/components/dashboard/users/user-stat-card"
import { UsersTable } from "@/components/dashboard/users/users-table"
import { Input } from "@/components/ui/input"
import { getUsers, updateUserRole } from "@/lib/api/user"
import { useSession } from "@/lib/auth-client"
import { normalizeRole, ROLE_OPTIONS } from "@/lib/users"
import type { AdminUser, Role } from "@/lib/types"

type RoleFilter = "All" | Role

const ROLE_FILTERS: RoleFilter[] = ["All", ...ROLE_OPTIONS]

export default function AdminUsersPage() {
  const { showToast } = useRentora()
  const { data: session } = useSession()

  const [users, setUsers] = useState<AdminUser[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [reloadToken, setReloadToken] = useState(0)

  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("All")

  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null)
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null)

  useEffect(() => {
    let cancelled = false

    async function fetchUsers() {
      try {
        const data = await getUsers()

        if (!cancelled) {
          setUsers(
            data.map((user) => ({
              ...user,
              role: normalizeRole(user.role),
            }))
          )
          setError("")
        }
      } catch (fetchError) {
        console.error("Failed to fetch users:", fetchError)

        if (!cancelled) {
          setUsers([])
          setError("Could not load users. Please try again.")
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    fetchUsers()

    return () => {
      cancelled = true
    }
  }, [reloadToken])

  const stats = useMemo(() => {
    const counts: Record<Role, number> = {
      Customer: 0,
      Owner: 0,
      Admin: 0,
    }

    for (const user of users) {
      counts[user.role] += 1
    }

    return {
      total: users.length,
      customers: counts.Customer,
      owners: counts.Owner,
      admins: counts.Admin,
    }
  }, [users])

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase()

    return users.filter((user) => {
      const matchesRole = roleFilter === "All" || user.role === roleFilter
      const matchesQuery =
        !query ||
        String(user.name ?? "")
          .toLowerCase()
          .includes(query) ||
        String(user.email ?? "")
          .toLowerCase()
          .includes(query)

      return matchesRole && matchesQuery
    })
  }, [users, search, roleFilter])

  const handleRoleChange = useCallback(
    async (user: AdminUser, role: Role) => {
      if (user.role === role) {
        return
      }

      setUpdatingUserId(user._id)

      try {
        const updated = await updateUserRole(user._id, role)
        const nextUser: AdminUser = {
          ...user,
          ...updated,
          role: normalizeRole(updated.role),
        }

        setUsers((current) =>
          current.map((item) => (item._id === user._id ? nextUser : item))
        )
        setSelectedUser((current) =>
          current?._id === user._id ? nextUser : current
        )
        showToast(`${nextUser.name || "User"} is now ${nextUser.role}.`)
      } catch (updateError) {
        console.error("Failed to update user role:", updateError)
        showToast(
          updateError instanceof Error
            ? updateError.message
            : "Could not update the role. Please try again."
        )
      } finally {
        setUpdatingUserId(null)
      }
    },
    [showToast]
  )

  const closeManageDialog = useCallback(() => {
    setSelectedUser(null)
  }, [])

  function retry() {
    setIsLoading(true)
    setError("")
    setReloadToken((current) => current + 1)
  }

  const emptyMessage =
    users.length === 0
      ? "No registered users yet."
      : "No users match your filters."

  return (
    <div className="mx-auto max-w-[1300px]">
      <div className="mb-3 h-1 w-10 rounded-full bg-brand" />

      <PageHeader
        title="All Users"
        subtitle="Every account registered on Rentora BD. Change roles or manage individual users."
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <UserStatCard
          label="Total users"
          value={stats.total}
          isLoading={isLoading}
        />
        <UserStatCard
          label="Customers"
          value={stats.customers}
          isLoading={isLoading}
        />
        <UserStatCard
          label="Owners"
          value={stats.owners}
          isLoading={isLoading}
        />
        <UserStatCard
          label="Admins"
          value={stats.admins}
          isLoading={isLoading}
        />
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="relative w-full max-w-md">
          <Search
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-muted"
          />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or email..."
            aria-label="Search users by name or email"
            className="h-12 rounded-full border-line bg-white pr-4 pl-11 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {ROLE_FILTERS.map((filter) => {
            const isActive = roleFilter === filter

            return (
              <button
                key={filter}
                type="button"
                onClick={() => setRoleFilter(filter)}
                aria-pressed={isActive}
                className={`rounded-full border px-5 py-2 text-sm font-bold transition ${
                  isActive
                    ? "border-brand bg-brand text-white"
                    : "border-line bg-white text-ink-muted hover:border-brand hover:text-brand"
                }`}
              >
                {filter}
              </button>
            )
          })}
        </div>
      </div>

      <UsersTable
        users={filteredUsers}
        isLoading={isLoading}
        error={error}
        currentUserId={session?.user?.id}
        updatingUserId={updatingUserId}
        emptyMessage={emptyMessage}
        onRetry={retry}
        onRoleChange={handleRoleChange}
        onManage={setSelectedUser}
      />

      <DashboardFooter onSocialClick={showToast} />

      <ManageUserDialog
        user={selectedUser}
        isUpdating={Boolean(
          selectedUser && updatingUserId === selectedUser._id
        )}
        onClose={closeManageDialog}
        onRoleChange={handleRoleChange}
      />
    </div>
  )
}
