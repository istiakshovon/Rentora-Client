import { AdminEquipmentTable } from "@/components/dashboard/admin-equipment-table"
import { PageHeader } from "@/components/dashboard/page-header"
import { getProduct } from "@/lib/api/product"
import type { Equipment } from "@/lib/types"

export default async function AdminEquipmentPage() {
  let products: Equipment[] = []
  let loadError = ""

  try {
    products = await getProduct()
  } catch (error) {
    console.error("Failed to load all equipment:", error)
    loadError = "Could not load equipment. Please try again."
  }

  return (
    <div className="mx-auto max-w-[1300px]">
      <PageHeader
        title="All Equipment"
        subtitle="Review every listing, approve or reject submissions, and edit details."
      />
      <AdminEquipmentTable products={products} error={loadError} />
    </div>
  )
}
