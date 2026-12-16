import Link from "next/link"

import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"

// Dashboard pages read the session and live bookings, so never prerender them.
export const dynamic = "force-dynamic"

import { DashboardSidebar } from "../components/DashboardSidebar"

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <SidebarProvider>
      <DashboardSidebar />
      <SidebarInset className="bg-cream">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-line bg-cream/90 px-4 backdrop-blur md:px-8">
          <SidebarTrigger />
          <span className="text-sm font-bold text-ink-muted">Dashboard</span>
          <Link
            href="/"
            className="ml-auto rounded-full border border-line bg-white px-4 py-2 text-xs font-extrabold text-brand transition hover:bg-brand-soft"
          >
            Back to site
          </Link>
        </header>
        <div className="p-4 md:p-8">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default DashboardLayout
