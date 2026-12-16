import { redirect } from "next/navigation"

type LegacyOwnerBookingPageProps = {
  params: Promise<{ id: string }>
}

/** Old singular `/booking` URL now redirects to the shared bookings page. */
export default async function LegacyOwnerBookingPage({
  params,
}: LegacyOwnerBookingPageProps) {
  const { id } = await params
  redirect(`/dashboard/owner/products/${id}/bookings`)
}
