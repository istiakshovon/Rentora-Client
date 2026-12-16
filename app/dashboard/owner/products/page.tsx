import Link from "next/link"
import { redirect } from "next/navigation"

import { PageHeader } from "@/components/dashboard/page-header"
import { MyEquipmentTable } from "@/components/dashboard/my-equipment-table"
import { getProduct } from "@/lib/api/product"
import { getSession } from "@/lib/core/server"
import type { Equipment } from "@/lib/types"

export default async function ManageProductsPage() {
  const session = await getSession()

  if (!session?.user?.id) {
    redirect("/sign-in")
  }

  let products: Equipment[] = []
  let loadError = ""

  try {
    products = await getProduct(
      `ownerid=${encodeURIComponent(session.user.id)}`
    )
  } catch (error) {
    console.error("Failed to fetch products:", error)
    loadError = "Could not load your equipment. Please try again."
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

      <MyEquipmentTable products={products} error={loadError} />
    </div>
  )
}
