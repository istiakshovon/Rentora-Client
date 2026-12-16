"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  CalendarDays,
  Heart,
  Home,
  LogOut,
  Package,
  Plus,
  User,
  Users,
  type LucideIcon,
} from "lucide-react"

import { RentoraLogo } from "@/components/rentora-logo"
import { useRentora } from "@/components/rentora-provider"
import { UserAvatar } from "@/components/user-avatar"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { useSession } from "@/lib/auth-client"
import type { RoleKey } from "@/lib/types"
import { toRoleKey } from "@/lib/users"

type MenuItem = {
  id: string
  name: string
  url: string
  icon: LucideIcon
}

/**
 * Sidebar menus taken from the dashboard reference.
 * Every role gets its own set of links.
 */
export const menuItemsByRole: Record<RoleKey, MenuItem[]> = {
  customer: [
    { id: "overview", name: "Overview", url: "/dashboard/customer", icon: Home },
    { id: "rentals", name: "My Rentals", url: "/dashboard/customer/rentals", icon: CalendarDays },
    { id: "favorites", name: "Favorites", url: "/dashboard/customer/favorites", icon: Heart },
    { id: "profile", name: "Profile", url: "/dashboard/customer/profile", icon: User },
  ],
  owner: [
    { id: "overview", name: "Overview", url: "/dashboard/owner", icon: Home },
    { id: "add", name: "Add Equipment", url: "/dashboard/owner/products/add", icon: Plus },
    { id: "equipment", name: "My Equipment", url: "/dashboard/owner/products", icon: Package },
    { id: "rentals", name: "Equipment Rentals", url: "/dashboard/owner/rentals", icon: CalendarDays },
    { id: "profile", name: "My Profile", url: "/dashboard/owner/profile", icon: User },
  ],
  admin: [
    { id: "overview", name: "Overview", url: "/dashboard/admin", icon: Home },
    { id: "users", name: "All Users", url: "/dashboard/admin/users", icon: Users },
    { id: "equipment", name: "All Equipment", url: "/dashboard/admin/equipment", icon: Package },
    { id: "rentals", name: "All Rentals", url: "/dashboard/admin/rentals", icon: CalendarDays },
    { id: "profile", name: "My Profile", url: "/dashboard/admin/profile", icon: User },
  ],
}

export function DashboardSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const { signOut } = useRentora()

  const role = toRoleKey(session?.user?.role)
  const items = menuItemsByRole[role] ?? menuItemsByRole.customer
  const userName = session?.user?.name ?? "Guest"
  const userRoleLabel = role.charAt(0).toUpperCase() + role.slice(1)

  async function handleSignOut() {
    await signOut()
    router.push("/")
  }

  return (
    <Sidebar>
      <SidebarHeader className="px-4 pt-4">
        <Link href="/" aria-label="Rentora BD home" className="flex items-center px-2 py-2">
          <RentoraLogo className="h-8 w-auto" />
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <SidebarGroup>
          <SidebarMenu>
            {items.map((item) => {
              const Icon = item.icon
              const isOverview = item.url === `/dashboard/${role}`
              const isActive = isOverview
                ? pathname === item.url
                : pathname.startsWith(item.url)

              return (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton
                    render={<Link href={item.url} />}
                    isActive={isActive}
                    tooltip={item.name}
                  >
                    <Icon />
                    <span>{item.name}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3">
        <div className="flex items-center gap-3 rounded-2xl bg-brand-soft px-3 py-3">
          {isPending ? (
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-tint text-sm font-extrabold text-brand">
              …
            </span>
          ) : (
            <UserAvatar
              name={userName}
              image={session?.user?.image}
              className="size-9 text-sm"
            />
          )}
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-bold">
              {isPending ? "Loading…" : userName}
            </span>
            <span className="block text-xs font-semibold text-ink-muted">
              {userRoleLabel}
            </span>
          </span>
          <button
            type="button"
            onClick={handleSignOut}
            aria-label="Sign out"
            title="Sign out"
            className="grid size-8 place-items-center rounded-full text-ink-muted transition hover:bg-white hover:text-brand"
          >
            <LogOut size={16} />
          </button>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
