import { Calendar, MapPin, Package, Phone, type LucideIcon } from "lucide-react"

import { formatBookingDate } from "@/lib/booking"
import { formatPrice } from "@/lib/format"
import type { BookingDraft } from "@/lib/types"

function SummaryTile({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-line bg-cream px-4 py-3.5">
      <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-tint text-brand">
        <Icon size={17} />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-ink-muted">{label}</p>
        <p className="mt-0.5 text-sm font-extrabold">{children}</p>
      </div>
    </div>
  )
}

/** Read-only booking details. The payment step only needs to display these. */
export function PaymentSummary({ draft }: { draft: BookingDraft }) {
  return (
    <div className="mt-8 overflow-hidden rounded-[24px] border border-[#eeede5] bg-white shadow-[0_4px_15px_rgba(40,55,35,0.045)]">
      <div className="border-b border-line p-6 md:p-8">
        <p className="text-xs font-bold text-brand">
          {draft.rentalType} rental
        </p>
        <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight">
          {draft.equipmentName}
        </h2>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <SummaryTile icon={Calendar} label="Rental dates">
            {formatBookingDate(draft.startDate)} –{" "}
            {formatBookingDate(draft.endDate)}
          </SummaryTile>

          <SummaryTile icon={Package} label="Quantity">
            {draft.quantity} {draft.quantity === 1 ? "unit" : "units"} ·{" "}
            {draft.days} {draft.days === 1 ? "day" : "days"}
          </SummaryTile>

          <SummaryTile icon={Phone} label="Contact number">
            {draft.contactNumber}
          </SummaryTile>

          <SummaryTile icon={MapPin} label="Delivery address">
            {draft.deliveryAddress}
          </SummaryTile>
        </div>

        {draft.notes ? (
          <p className="mt-3 rounded-2xl border border-line bg-cream px-4 py-3 text-xs leading-5 text-[#5d695f]">
            <span className="font-extrabold text-ink">Notes: </span>
            {draft.notes}
          </p>
        ) : null}
      </div>

      <div className="p-6 md:p-8">
        <h3 className="text-sm font-extrabold">Price summary</h3>

        <dl className="mt-3 space-y-2.5 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-[#5d695f]">
              {formatPrice(draft.rate)} × {draft.units}{" "}
              {draft.units === 1 ? "period" : "periods"} × {draft.quantity}
            </dt>
            <dd className="font-bold">{formatPrice(draft.subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-[#5d695f]">Service fee (5%)</dt>
            <dd className="font-bold">{formatPrice(draft.fee)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-3 border-t border-line pt-3">
            <dt className="font-extrabold">Total</dt>
            <dd className="text-2xl font-black text-brand">
              {formatPrice(draft.total)}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  )
}
