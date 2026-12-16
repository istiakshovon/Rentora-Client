import Image from "next/image"
import type { ReactNode } from "react"

import { StatusBadge } from "@/components/dashboard/status-badge"
import { formatPrice } from "@/lib/format"
import type { Equipment } from "@/lib/types"

type EquipmentTableProps = {
  equipment: Equipment[]
  isLoading: boolean
  renderActions: (item: Equipment) => ReactNode
  emptyMessage?: string
}

const HEADINGS = [
  "Equipment Name",
  "Category",
  "Rental Price",
  "Available Quantity",
  "Status",
  "Actions",
]

function TableMessage({ children }: { children: ReactNode }) {
  return (
    <tr>
      <td
        colSpan={HEADINGS.length}
        className="px-5 py-10 text-center text-sm text-ink-muted"
      >
        {children}
      </td>
    </tr>
  )
}

/** First letter of the name, used when an item has no image. */
function initials(name: string) {
  return name.trim().charAt(0).toUpperCase() || "?"
}

export function EquipmentTable({
  equipment,
  isLoading,
  renderActions,
  emptyMessage = "No equipment found.",
}: EquipmentTableProps) {
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[820px] border-separate border-spacing-0 text-left text-sm">
        <thead>
          <tr>
            {HEADINGS.map((heading) => (
              <th
                key={heading}
                className="bg-brand-soft px-5 py-4 text-xs font-extrabold text-ink-muted first:rounded-l-2xl last:rounded-r-2xl"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="[&>tr:last-child>td]:border-b-0">
          {isLoading ? (
            <TableMessage>Loading equipment...</TableMessage>
          ) : equipment.length > 0 ? (
            equipment.map((item) => (
              <tr key={item._id} className="transition hover:bg-brand-soft/30">
                <td className="border-b border-line px-5 py-4">
                  <span className="flex min-w-48 items-center gap-3">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name || "Equipment image"}
                        width={48}
                        height={48}
                        unoptimized
                        className="size-12 shrink-0 rounded-xl bg-brand-soft object-cover"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-soft text-sm font-extrabold text-brand"
                      >
                        {initials(item.name)}
                      </span>
                    )}
                    <b className="font-bold text-ink">{item.name}</b>
                  </span>
                </td>
                <td className="border-b border-line px-5 py-4 text-ink">
                  {item.category}
                </td>
                <td className="border-b border-line px-5 py-4 font-bold text-ink">
                  {formatPrice(item.price)}/{" "}
                  {item.rentalType === "Weekly"
                    ? "week"
                    : item.rentalType === "Monthly"
                      ? "month"
                      : "day"}
                </td>
                <td className="border-b border-line px-5 py-4 font-bold text-ink">
                  {item.quantity}
                </td>
                <td className="border-b border-line px-5 py-4">
                  <StatusBadge status={item.status} />
                </td>
                <td className="border-b border-line px-5 py-4">
                  <span className="flex items-center gap-2">
                    {renderActions(item)}
                  </span>
                </td>
              </tr>
            ))
          ) : (
            <TableMessage>{emptyMessage}</TableMessage>
          )}
        </tbody>
      </table>
    </div>
  )
}
