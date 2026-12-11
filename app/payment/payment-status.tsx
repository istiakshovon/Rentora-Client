import { AlertCircle, CheckCircle2, type LucideIcon } from "lucide-react"

type PaymentStatusVariant = "canceled" | "success"

const STATUS: Record<
  PaymentStatusVariant,
  {
    icon: LucideIcon
    title: string
    body: string
    className: string
    iconClassName: string
  }
> = {
  canceled: {
    icon: AlertCircle,
    title: "Payment canceled",
    body: "Your card was not charged. Review the booking below and try again when you are ready.",
    className: "border-amber-200 bg-amber-50 text-amber-900",
    iconClassName: "text-amber-600",
  },
  success: {
    icon: CheckCircle2,
    title: "Payment successful",
    body: "Your payment was received. Keep the reference below for your records.",
    className: "border-[#cfe3bd] bg-brand-soft text-brand",
    iconClassName: "text-brand",
  },
}

/** Shared banner for the states Stripe sends the customer back with. */
export function PaymentStatus({ variant }: { variant: PaymentStatusVariant }) {
  const { icon: Icon, title, body, className, iconClassName } = STATUS[variant]

  return (
    <div
      role="status"
      className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 ${className}`}
    >
      <Icon size={18} className={`mt-0.5 shrink-0 ${iconClassName}`} />
      <div>
        <p className="text-sm font-extrabold">{title}</p>
        <p className="mt-0.5 text-xs leading-5">{body}</p>
      </div>
    </div>
  )
}
