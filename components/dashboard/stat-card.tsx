import type { LucideIcon } from "lucide-react"

type StatCardProps = {
  label: string
  value: string | number
  hint?: string
  icon?: LucideIcon
  tone?: "green" | "amber" | "blue" | "rose"
}

const TONE_STYLES = {
  green: "bg-brand-soft text-brand",
  amber: "bg-[#fdf1dc] text-[#9a5a06]",
  blue: "bg-[#e7eef7] text-[#275a8a]",
  rose: "bg-[#fde8e6] text-[#b42318]",
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "green",
}: StatCardProps) {
  return (
    <div className="rounded-[20px] border border-line bg-white px-5 py-4 shadow-[0_1px_2px_rgba(23,99,49,0.04),0_10px_28px_-22px_rgba(23,99,49,0.25)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-bold text-ink-muted">{label}</p>
          <p className="mt-1 truncate text-2xl font-extrabold text-brand sm:text-3xl">
            {value}
          </p>
          {hint ? (
            <p className="mt-1 text-xs font-semibold text-ink-muted">{hint}</p>
          ) : null}
        </div>

        {Icon ? (
          <span
            className={`grid size-11 shrink-0 place-items-center rounded-2xl ${TONE_STYLES[tone]}`}
          >
            <Icon size={20} />
          </span>
        ) : null}
      </div>
    </div>
  )
}
