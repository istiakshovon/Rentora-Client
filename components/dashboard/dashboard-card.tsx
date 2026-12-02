import type { ReactNode } from "react"
import { cn } from "cn"

type DashboardCardProps = {
  className?: string
  children: ReactNode
}

export function DashboardCard({ className, children }: DashboardCardProps) {
  return (
    <section
      className={cn(
        "rounded-[28px] border border-line bg-white p-4 shadow-[0_1px_2px_rgba(23,99,49,.05),0_10px_28px_-14px_rgba(23,99,49,.18)] md:p-5",
        className,
      )}
    >
      {children}
    </section>
  )
}
