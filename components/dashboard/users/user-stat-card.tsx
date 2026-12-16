import { Skeleton } from "@/components/ui/skeleton"

type UserStatCardProps = {
  label: string
  value: number
  isLoading: boolean
}

export function UserStatCard({ label, value, isLoading }: UserStatCardProps) {
  return (
    <div className="rounded-[20px] border border-line bg-white px-5 py-4 shadow-[0_1px_2px_rgba(23,99,49,0.04),0_10px_28px_-22px_rgba(23,99,49,0.25)]">
      <p className="text-sm font-bold text-ink-muted">{label}</p>

      {isLoading ? (
        <Skeleton className="mt-2 h-8 w-12 bg-brand-soft" />
      ) : (
        <p className="mt-1 text-3xl font-extrabold text-brand">{value}</p>
      )}
    </div>
  )
}
