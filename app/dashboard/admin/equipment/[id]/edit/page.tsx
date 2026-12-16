import { notFound } from "next/navigation"

import { EquipmentForm } from "@/components/dashboard/equipment-form"
import { getProductById } from "@/lib/api/product"
import { normalizeEquipment } from "@/lib/equipment"

type EditAdminProductPageProps = {
  params: Promise<{ id: string }>
}

export default async function EditAdminProductPage({
  params,
}: EditAdminProductPageProps) {
  const { id } = await params
  const raw = await getProductById(id).catch(() => null)

  if (!raw) {
    notFound()
  }

  const equipment = normalizeEquipment(raw)

  return (
    <EquipmentForm
      mode="edit"
      initialEquipment={equipment}
      redirectTo="/dashboard/admin/equipment"
    />
  )
}
