"use client"

import { useRouter } from "next/navigation"
import { useMemo, useState } from "react"
import { Pencil, Search } from "lucide-react"

import { DeleteProductDailog } from "@/app/components/DeleteProductDailog"
import { DashboardCard } from "@/components/dashboard/dashboard-card"
import { DashboardFooter } from "@/components/dashboard/dashboard-footer"
import { EquipmentTable } from "@/components/dashboard/equipment-table"
import { IconButton } from "@/components/dashboard/icon-button"
import { useRentora } from "@/components/rentora-provider"
import { Input } from "@/components/ui/input"
import { updateProductStatus } from "@/lib/actions/products"
import type { Equipment, EquipmentStatus } from "@/lib/types"

const STATUS_OPTIONS: EquipmentStatus[] = ["Pending", "Approved", "Rejected"]

const STATUS_SELECT_STYLES: Record<string, string> = {
  Approved: "bg-brand-soft text-brand",
  Pending: "bg-[#fdf1dc] text-[#9a5a06]",
  Rejected: "bg-[#fde8e6] text-[#b42318]",
}

type AdminEquipmentTableProps = {
  products: Equipment[]
  error?: string
}

export function AdminEquipmentTable({
  products,
  error = "",
}: AdminEquipmentTableProps) {
  const router = useRouter()
  const { showToast } = useRentora()
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("All")
  const [removedIds, setRemovedIds] = useState<string[]>([])
  const [statusOverrides, setStatusOverrides] = useState<
    Record<string, EquipmentStatus>
  >({})
  const [busyId, setBusyId] = useState<string | null>(null)

  const available = useMemo(
    () =>
      products
        .filter((product) => !removedIds.includes(product._id))
        .map((product) =>
          statusOverrides[product._id]
            ? { ...product, status: statusOverrides[product._id] }
            : product
        ),
    [products, removedIds, statusOverrides]
  )

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase()

    return available.filter((item) => {
      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter
      const matchesQuery =
        !query ||
        [item.name, item.category, item.brand, item.model, item.location]
          .map((value) => String(value ?? "").toLowerCase())
          .some((value) => value.includes(query))

      return matchesStatus && matchesQuery
    })
  }, [available, search, statusFilter])

  async function handleStatusChange(item: Equipment, status: EquipmentStatus) {
    if (status === item.status || busyId) {
      return
    }

    setBusyId(item._id)

    try {
      const result = await updateProductStatus(item._id, status)

      if (result.success === false) {
        throw new Error("The backend could not update this listing.")
      }

      setStatusOverrides((current) => ({ ...current, [item._id]: status }))
      showToast(`${item.name} marked as ${status}.`)
      router.refresh()
    } catch (updateError) {
      showToast(
        updateError instanceof Error
          ? updateError.message
          : "Could not update the listing status. Please try again."
      )
    } finally {
      setBusyId(null)
    }
  }

  function handleProductDeleted(deletedId: string) {
    setRemovedIds((current) =>
      current.includes(deletedId) ? current : [...current, deletedId]
    )
  }

  function renderActions(item: Equipment) {
    const busy = busyId === item._id

    return (
      <>
        <select
          value={item.status}
          disabled={busy}
          onChange={(event) =>
            handleStatusChange(item, event.target.value as EquipmentStatus)
          }
          aria-label={`Change approval status for ${item.name}`}
          className={`cursor-pointer appearance-none rounded-full border-0 px-3 py-2 text-xs font-extrabold outline-none transition disabled:cursor-wait disabled:opacity-60 ${
            STATUS_SELECT_STYLES[item.status] ?? "bg-[#f1f2ed] text-ink-muted"
          }`}
        >
          {STATUS_OPTIONS.map((status) => (
            <option key={status} value={status} className="bg-white text-ink">
              {status}
            </option>
          ))}
        </select>

        <IconButton
          onClick={() =>
            router.push(`/dashboard/admin/equipment/${item._id}/edit`)
          }
          aria-label={`Edit ${item.name}`}
        >
          <Pencil size={16} />
        </IconButton>

        <DeleteProductDailog product={item} onDelete={handleProductDeleted} />
      </>
    )
  }

  return (
    <>
      <DashboardCard>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-muted"
            />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search equipment"
              aria-label="Search all equipment"
              className="h-12 max-w-md rounded-full border-line bg-cream pr-4 pl-10 text-sm"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter equipment by status"
            className="h-12 rounded-full border border-line bg-cream px-5 text-sm font-semibold text-ink outline-none focus-visible:border-brand"
          >
            <option value="All">All statuses</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <span className="text-xs font-bold text-ink-muted">
            {rows.length} of {available.length}
          </span>
        </div>

        {error ? (
          <div className="mt-4 rounded-2xl bg-[#fdf1dc] px-5 py-4 text-sm font-semibold text-[#9a5a06]">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => router.refresh()}
              className="mt-3 rounded-full bg-brand px-5 py-2 text-xs font-extrabold text-white transition hover:bg-brand-dark"
            >
              Try again
            </button>
          </div>
        ) : (
          <EquipmentTable
            equipment={rows}
            isLoading={false}
            emptyMessage={
              available.length === 0
                ? "No equipment listings yet."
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
