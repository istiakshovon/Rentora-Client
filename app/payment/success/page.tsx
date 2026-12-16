import Link from "next/link"
import { redirect } from "next/navigation"
import type { ReactNode } from "react"
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Home,
  XCircle,
  type LucideIcon,
} from "lucide-react"

import { ClearBookingDraft } from "./clear-draft"
import { RentoraLogo } from "@/components/rentora-logo"
import { checkoutVerify } from "@/lib/actions/payment"
import { formatPrice } from "@/lib/format"
import { stripe } from "@/lib/stripe"

type SuccessSearchParams = {
  session_id?: string | string[]
}

type ResultTone = "success" | "error" | "pending"

const TONES: Record<
  ResultTone,
  {
    icon: LucideIcon
    iconBox: string
    iconColor: string
  }
> = {
  success: {
    icon: CheckCircle2,
    iconBox: "bg-brand-soft",
    iconColor: "text-brand",
  },
  error: {
    icon: XCircle,
    iconBox: "bg-[#fde8e6]",
    iconColor: "text-[#b42318]",
  },
  pending: {
    icon: Clock3,
    iconBox: "bg-[#fdf1dc]",
    iconColor: "text-[#9a5a06]",
  },
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "")
}

function ResultCard({
  tone,
  title,
  message,
  children,
  actions,
}: {
  tone: ResultTone
  title: string
  message: string
  children?: ReactNode
  actions?: ReactNode
}) {
  const toneStyle = TONES[tone]
  const Icon = toneStyle.icon

  return (
    <main className="mx-auto max-w-[680px] px-5 py-14 md:px-8">
      <section className="rounded-[28px] border border-[#eeede5] bg-white p-7 text-center shadow-[0_4px_15px_rgba(40,55,35,0.045)] md:p-10">
        <span
          className={`mx-auto grid size-16 place-items-center rounded-full ${toneStyle.iconBox} ${toneStyle.iconColor}`}
        >
          <Icon size={30} aria-hidden="true" />
        </span>

        <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-ink">
          {title}
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-ink-muted">
          {message}
        </p>

        {children}

        {actions ? (
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {actions}
          </div>
        ) : null}
      </section>
    </main>
  )
}

const PRIMARY_LINK =
  "inline-flex items-center justify-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-extrabold text-white transition hover:bg-brand-dark"
const SECONDARY_LINK =
  "inline-flex items-center justify-center gap-2 rounded-full border border-brand px-6 py-3 text-sm font-extrabold text-brand transition hover:bg-brand-soft"

function PaymentShell({ children }: { children: ReactNode }) {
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

      {children}
    </div>
  )
}

export default async function Success({
  searchParams,
}: {
  searchParams: Promise<SuccessSearchParams>
}) {
  const params = await searchParams
  const sessionId = firstValue(params.session_id).trim()

  if (!sessionId) {
    return (
      <PaymentShell>
        <ResultCard
          tone="error"
          title="Missing payment reference"
          message="This link does not include a Stripe checkout session id. If you already completed a payment, open My Rentals to check your booking status."
          actions={
            <>
              <Link href="/dashboard/customer/rentals" className={PRIMARY_LINK}>
                Go to my rentals
              </Link>
              <Link href="/" className={SECONDARY_LINK}>
                <Home size={16} />
                Back to home
              </Link>
            </>
          }
        />
      </PaymentShell>
    )
  }

  let checkoutSession

  try {
    checkoutSession = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["payment_intent"],
    })
  } catch (error) {
    console.error("Failed to retrieve Stripe checkout session:", error)

    return (
      <PaymentShell>
        <ResultCard
          tone="error"
          title="Invalid payment reference"
          message="We could not find that Stripe checkout session. The reference may be incorrect or the session may have expired."
          actions={
            <>
              <Link href="/dashboard/customer/rentals" className={PRIMARY_LINK}>
                Go to my rentals
              </Link>
              <Link href="/browse-products" className={SECONDARY_LINK}>
                Browse equipment
              </Link>
            </>
          }
        />
      </PaymentShell>
    )
  }

  if (checkoutSession.status === "open") {
    redirect("/payment")
  }

  if (
    checkoutSession.status !== "complete" ||
    checkoutSession.payment_status !== "paid"
  ) {
    return (
      <PaymentShell>
        <ResultCard
          tone="pending"
          title="Payment not completed"
          message="Stripe has not confirmed a successful payment for this checkout yet. Your card was not charged. Return to your booking to try the payment again."
          actions={
            <>
              <Link href="/payment" className={PRIMARY_LINK}>
                Return to payment
              </Link>
              <Link href="/dashboard/customer/rentals" className={SECONDARY_LINK}>
                My rentals
              </Link>
            </>
          }
        />
      </PaymentShell>
    )
  }

  const verifyResult = await checkoutVerify(sessionId)
  const alreadyHandled =
    verifyResult.success === true ||
    verifyResult.alreadyRecorded === true ||
    /already|recorded|processed/i.test(String(verifyResult.message ?? ""))

  if (!alreadyHandled) {
    return (
      <PaymentShell>
        <ResultCard
          tone="pending"
          title="Payment received, confirmation pending"
          message={`Stripe reports that the payment succeeded, but we could not update the booking yet${
            verifyResult.message ? ` (${verifyResult.message})` : ""
          }. Please refresh this page in a moment or check My Rentals.`}
          actions={
            <>
              <Link href="/dashboard/customer/rentals" className={PRIMARY_LINK}>
                Check my rentals
              </Link>
              <Link href="/" className={SECONDARY_LINK}>
                <Home size={16} />
                Back to home
              </Link>
            </>
          }
        />
      </PaymentShell>
    )
  }

  const customerEmail =
    checkoutSession.customer_details?.email ||
    checkoutSession.customer_email ||
    null
  const amount =
    typeof checkoutSession.amount_total === "number"
      ? checkoutSession.amount_total / 100
      : null

  return (
    <PaymentShell>
      <ClearBookingDraft />
      <ResultCard
        tone="success"
        title="Payment successful"
        message={`Thanks${
          customerEmail ? `, ${customerEmail}` : ""
        }. Your payment was received and your booking is confirmed.`}
        actions={
          <>
            <Link href="/dashboard/customer/rentals" className={PRIMARY_LINK}>
              View my rentals
            </Link>
            <Link href="/browse-products" className={SECONDARY_LINK}>
              Browse more equipment
            </Link>
          </>
        }
      >
        <div className="mx-auto mt-6 grid max-w-md gap-3 text-left">
          {amount !== null ? (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-cream px-4 py-3 text-sm">
              <span className="font-bold text-ink-muted">Amount paid</span>
              <span className="font-extrabold text-ink">
                {formatPrice(amount)}
              </span>
            </div>
          ) : null}

          {customerEmail ? (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-cream px-4 py-3 text-sm">
              <span className="font-bold text-ink-muted">Receipt email</span>
              <span className="font-extrabold break-all text-ink">
                {customerEmail}
              </span>
            </div>
          ) : null}

          <p className="inline-flex max-w-full justify-center self-center rounded-full border border-line bg-white px-4 py-2 font-mono text-xs break-all text-ink-muted">
            Stripe reference: {checkoutSession.id}
          </p>
        </div>
      </ResultCard>
    </PaymentShell>
  )
}
