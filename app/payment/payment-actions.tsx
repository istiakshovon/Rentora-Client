import { CreditCard, Lock } from "lucide-react"

import { formatPrice } from "@/lib/format"
import type { BookingDraft } from "@/lib/types"

/**
 * Stripe entry point.
 *
 * The form posts the booking draft to `app/api/checkout_sessions/route.ts`.
 * That route owns the Stripe secret key and is the only place that should talk
 * to Stripe. When wiring it up:
 *
 * 1. Read `booking` from the submitted form data and rebuild the line items
 *    from the server-side prices (never trust the total sent by the browser).
 * 2. Add `cancel_url: ${origin}/payment?canceled=true` beside `success_url`.
 * 3. Put the booking id in the Checkout Session metadata so the success page
 *    and webhook can find it.
 */
export function PaymentActions({ draft }: { draft: BookingDraft }) {
  return (
    <section
      className="mt-6 rounded-[24px] border border-[#eeede5] bg-white p-6 shadow-[0_4px_15px_rgba(40,55,35,0.045)] md:p-8"
      aria-labelledby="payment-h"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
          <CreditCard size={18} />
        </span>
        <div>
          <h2 id="payment-h" className="text-sm font-extrabold">
            Payment
          </h2>
          <p className="mt-1 text-xs leading-5 text-ink-muted">
            You will be redirected to Stripe&apos;s secure checkout to pay{" "}
            {formatPrice(draft.total)}.
          </p>
        </div>
      </div>

      <form action="/api/checkout_sessions" method="POST" className="mt-5">
        <input
          type="hidden"
          name="booking"
          value={JSON.stringify(draft)}
          readOnly
        />
        <button
          type="submit"
          role = "link"
          className="flex w-full items-center justify-center gap-2 rounded-full bg-brand px-6 py-4 text-[15px] font-extrabold text-white transition hover:bg-brand-dark"
        >
          <Lock size={16} />
          Pay {formatPrice(draft.total)} securely
        </button>
      </form>

      <p className="mt-3 text-center text-[11px] text-ink-muted">
        Your booking is confirmed after Stripe reports a successful payment.
      </p>
    </section>
  )
}
