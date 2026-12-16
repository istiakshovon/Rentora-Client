import { notFound, redirect } from "next/navigation"

import { EquipmentForm } from "@/components/dashboard/equipment-form"
import { getProductById } from "@/lib/api/product"
import { getSession } from "@/lib/core/server"
import { normalizeEquipment } from "@/lib/equipment"

type EditOwnerProductPageProps = {
  params: Promise<{ id: string }>
}

export default async function EditOwnerProductPage({
  params,
}: EditOwnerProductPageProps) {
  const { id } = await params
  const session = await getSession()

  if (!session?.user?.id) {
    redirect("/sign-in")
  }

  const raw = await getProductById(id).catch(() => null)

  if (!raw) {
    notFound()
  }

  const equipment = normalizeEquipment(raw)
  const isOwner =
    String(equipment.ownerid ?? "") === session.user.id ||
    (session.user.email
      ? String(equipment.owner ?? "").includes(session.user.email)
      : false)

  if (!isOwner) {
    redirect("/unauthorized")
  }

  return (
    <EquipmentForm
      mode="edit"
      initialEquipment={equipment}
      redirectTo="/dashboard/owner/products"
    />
  )
}
