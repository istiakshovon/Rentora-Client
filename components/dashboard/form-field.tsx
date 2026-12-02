import type { ReactNode } from "react"
import { cn } from "cn"

export const dashboardFieldClass =
  "h-12 rounded-xl border border-line bg-cream px-4 text-sm font-medium text-ink outline-none placeholder:text-ink-muted focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/15"

type FormFieldProps = {
  label: string
  className?: string
  children: ReactNode
}

export function FormField({ label, className, children }: FormFieldProps) {
  return (
    <label className={cn("grid gap-2 text-sm font-bold text-ink", className)}>
      {label}
      {children}
    </label>
  )
}
