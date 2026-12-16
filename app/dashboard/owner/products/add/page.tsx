import { EquipmentForm } from "@/components/dashboard/equipment-form"

export default function AddProductPage() {
  return <EquipmentForm mode="create" redirectTo="/dashboard/owner/products" />
}
