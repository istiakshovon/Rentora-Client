"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { ArrowLeft } from "lucide-react"

import { RentoraLogo } from "@/components/rentora-logo"
import { readBookingDraft } from "@/lib/booking-draft"
import type { BookingDraft } from "@/lib/types"
import { PaymentActions } from "./payment-actions"
import { PaymentStatus } from "./payment-status"
import { PaymentSummary } from "./payment-summary"

type PaymentContentProps = {
  /** Stripe sends the customer back with `?canceled=true`. */
  canceled: boolean
}

export function PaymentContent({ canceled }: PaymentContentProps) {
  const [draft, setDraft] = useState<BookingDraft | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setDraft(readBookingDraft())
    setIsLoaded(true)
  }, [])
  /* eslint-enable react-hooks/set-state-in-effect */

  return (
    <div className="min-h-screen bg-cream text-ink">
      <header className="border-b border-line bg-cream/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-[960px] items-center justify-between gap-4 px-5 md:px-8">
          <Link href="/" aria-label="Rentora BD home">
            <RentoraLogo />
          </Link>

          <Link
            href="/browse-products"
            className="inline-flex items-center gap-2 rounded-full border border-brand px-4 py-2.5 text-sm font-bold text-brand transition hover:bg-brand-soft"
          >
            <ArrowLeft size={16} />
            Back to equipment
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[720px] px-5 py-10 md:px-8">
        <h1 className="text-3xl font-extrabold tracking-tight">
          Review your booking
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Check the details below, then continue to secure payment.
        </p>

        {canceled ? (
          <div className="mt-6">
            <PaymentStatus variant="canceled" />
          </div>
        ) : null}

        {!isLoaded ? (
          <p className="mt-8 rounded-2xl border border-line bg-white px-5 py-8 text-center text-sm text-ink-muted">
            Loading your booking…
          </p>
        ) : draft ? (
          <>
            <PaymentSummary draft={draft} />
            <PaymentActions draft={draft} />
          </>
        ) : (
          <div className="mt-8 rounded-[24px] border border-dashed border-[#dce5d5] bg-white px-6 py-12 text-center">
            <p className="text-sm text-ink-muted">
              No booking details found. Start a booking from an equipment page.
            </p>
            <Link
              href="/browse-products"
              className="mt-5 inline-flex rounded-full bg-brand px-6 py-3 text-sm font-bold text-white transition hover:bg-brand-dark"
            >
              Browse equipment
            </Link>
          </div>
        )}

        {draft ? (
          <Link
            href={`/browse-products/${draft.equipmentId}`}
            className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-brand hover:underline"
          >
            <ArrowLeft size={16} />
            Back to {draft.equipmentName}
          </Link>
        ) : null}
      </main>
    </div>
  )
}
