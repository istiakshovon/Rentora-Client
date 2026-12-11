import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { PaymentContent } from "./payment-content"
import { getCurrentSession } from "@/lib/session"

export const metadata: Metadata = {
  title: "Payment — Rentora BD",
  description: "Review your booking before the payment step.",
}

type PaymentSearchParams = {
  canceled?: string | string[]
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "")
}

export default async function PaymentPage({
  searchParams,
}: {
  searchParams: Promise<PaymentSearchParams>
}) {
  const session = await getCurrentSession()

  if (!session?.user) {
    redirect("/sign-in?callbackUrl=/payment")
  }

  const params = await searchParams
  const canceled = Boolean(firstValue(params.canceled))

  if (canceled) {
    console.log(
      "Order canceled -- continue to shop around and check out when you're ready."
    )
  }

  return <PaymentContent canceled={canceled} />
}
