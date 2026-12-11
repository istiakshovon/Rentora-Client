import { redirect } from "next/navigation"

import { getCurrentSession } from "@/lib/session"

type EquipmentLayoutProps = {
  children: React.ReactNode
  params: Promise<{ id: string }>
}

/**
 * Guard the whole details segment before the loading skeleton is streamed, so
 * signed-out visitors get a real redirect instead of a partial page.
 */
export default async function EquipmentDetailsLayout({
  children,
  params,
}: EquipmentLayoutProps) {
  const { id } = await params
  const session = await getCurrentSession()

  if (!session?.user) {
    redirect(
      `/sign-in?callbackUrl=${encodeURIComponent(`/browse-products/${id}`)}`
    )
  }

  return children
}
