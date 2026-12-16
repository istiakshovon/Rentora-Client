"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { CalendarDays, Eye, Pencil } from "lucide-react"

import { DeleteProductDailog } from "@/app/components/DeleteProductDailog"
import { DashboardCard } from "@/components/dashboard/dashboard-card"
import { DashboardFooter } from "@/components/dashboard/dashboard-footer"
import { EquipmentTable } from "@/components/dashboard/equipment-table"
import { IconButton } from "@/components/dashboard/icon-button"
import { Input } from "@/components/ui/input"
import { useRentora } from "@/components/rentora-provider"
import type { Equipment } from "@/lib/types"

type MyEquipmentTableProps = {
  products: Equipment[]
  error?: string
}

/**
 * Client-side search and row actions for the owner's equipment.
 * The product list is fetched on the server and passed in as props.
 */
export function MyEquipmentTable({
  products,
  error = "",
}: MyEquipmentTableProps) {
  const router = useRouter()
  const { showToast } = useRentora()

  const [search, setSearch] = useState("")
  // Keeps deleted rows hidden until the next server refresh replaces `products`.
  const [removedIds, setRemovedIds] = useState<string[]>([])

  const available = useMemo(
    () => products.filter((product) => !removedIds.includes(product._id)),
    [products, removedIds]
  )

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase()

    return available.filter(
      (item) => !query || item.name.toLowerCase().includes(query)
    )
  }, [available, search])

  function handleProductDeleted(deletedId: string) {
    setRemovedIds((current) =>
      current.includes(deletedId) ? current : [...current, deletedId]
    )
  }

  function renderActions(item: Equipment) {
    return (
      <>
        <IconButton
          onClick={() => router.push(`/dashboard/owner/products/${item._id}`)}
          aria-label={`View details for ${item.name}`}
        >
          <Eye size={16} />
        </IconButton>

        <IconButton
          onClick={() =>
            router.push(`/dashboard/owner/products/${item._id}/edit`)
          }
          aria-label={`Edit ${item.name}`}
        >
          <Pencil size={16} />
        </IconButton>

        <IconButton
          onClick={() =>
            router.push(`/dashboard/owner/products/${item._id}/bookings`)
          }
          aria-label={`View bookings for ${item.name}`}
        >
          <CalendarDays size={16} />
        </IconButton>

        <DeleteProductDailog product={item} onDelete={handleProductDeleted} />
      </>
    )
  }

  return (
    <>
      <DashboardCard>
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search this table"
          aria-label="Search this table"
          className="h-12 max-w-md rounded-full border-line bg-cream px-5 text-sm"
        />

        {error ? (
          <p className="mt-4 rounded-2xl bg-[#fdf1dc] px-5 py-4 text-sm font-semibold text-[#9a5a06]">
            {error}
          </p>
        ) : (
          <EquipmentTable
            equipment={rows}
            isLoading={false}
            emptyMessage={
              available.length === 0
                ? "No equipment found."
                : "No equipment matches your search."
            }
            renderActions={renderActions}
          />
        )}
      </DashboardCard>

      <DashboardFooter onSocialClick={showToast} />
    </>
  )
}
