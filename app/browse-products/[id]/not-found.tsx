import Link from "next/link"
import { Package } from "lucide-react"

export default function EquipmentNotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-cream px-5 text-center text-ink">
      <div>
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand-tint text-brand">
          <Package size={28} />
        </span>
        <h1 className="mt-6 text-3xl font-extrabold tracking-tight">
          Equipment not found
        </h1>
        <p className="mt-3 max-w-md text-sm leading-6 text-ink-muted">
          This listing may have been removed, is not approved yet, or the link
          is incorrect.
        </p>
        <Link
          href="/browse-products"
          className="mt-7 inline-flex rounded-full bg-brand px-7 py-3 text-sm font-bold text-white transition hover:bg-brand-dark"
        >
          Browse all equipment
        </Link>
      </div>
    </div>
  )
}
