import type { EquipmentStatus } from "@/lib/types"

const STATUS_STYLES: Record<EquipmentStatus, string> = {
  Approved: "bg-brand-soft text-brand",
  Pending: "bg-[#fdf1dc] text-[#9a5a06]",
  Rejected: "bg-[#fde8e6] text-[#b42318]",
}

export function StatusBadge({ status }: { status: EquipmentStatus }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-extrabold ${STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  )
}
