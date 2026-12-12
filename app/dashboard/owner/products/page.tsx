"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import { Eye, Pencil } from "lucide-react"

import { DeleteProductDailog } from "@/app/components/DeleteProductDailog"
import { DashboardCard } from "@/components/dashboard/dashboard-card"
import { DashboardFooter } from "@/components/dashboard/dashboard-footer"
import { EquipmentTable } from "@/components/dashboard/equipment-table"
import { IconButton } from "@/components/dashboard/icon-button"
import { PageHeader } from "@/components/dashboard/page-header"
import { Input } from "@/components/ui/input"
import { getProduct } from "@/lib/api/product"
import type { Equipment } from "@/lib/types"
import { getSession } from "@/lib/core/server"

export default function ManageProductsPage() {
  const router = useRouter()

  const [search, setSearch] = useState("")
  const [products, setProducts] = useState<Equipment[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const session = await getSession()
        if (!session?.user?.id) return

        const data = await getProduct(`ownerid=${session.user.id}`)
        setProducts(data || [])
      } catch (error) {
        console.error("Failed to fetch products:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchProducts()
  }, [])

  function handleProductDeleted(deletedId: string) {
    setProducts((current) =>
      current.filter((product) => product._id !== deletedId)
    )
  }

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase()

    return products.filter(
      (item) =>
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query)
    )
  }, [products, search])

  function showToast(message: string) {
    alert(message)
  }

  function renderActions(item: Equipment) {
    return (
      <>
        <IconButton
          onClick={() =>
            router.push(`/dashboard/owner/products/${item._id}/bookings`)
          }
          aria-label={`View ${item.name} rentals`}
        >
          <Eye size={16} />
        </IconButton>

        <IconButton
          onClick={() =>
            showToast(`Editing ${item.name} is not connected yet.`)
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
    <div className="mx-auto max-w-[1300px]">
      <PageHeader
        title="My equipment"
        subtitle="Everything you have listed."
        action={
          <Link
            href="/dashboard/owner/products/add"
            className="rounded-full bg-brand px-6 py-3 text-sm font-extrabold text-white transition hover:bg-brand-dark"
          >
            Add equipment
          </Link>
        }
      />

      <DashboardCard>
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search this table"
          aria-label="Search this table"
          className="h-12 max-w-md rounded-full border-line bg-cream px-5 text-sm"
        />

        <EquipmentTable
          equipment={rows}
          isLoading={isLoading}
          renderActions={renderActions}
        />
      </DashboardCard>

      <DashboardFooter onSocialClick={showToast} />
    </div>
  )
}
