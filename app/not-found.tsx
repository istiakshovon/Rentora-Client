import Link from "next/link"
import { Compass, Home } from "lucide-react"

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-cream px-5 py-14 text-center text-ink">
      <section className="w-full max-w-[560px] rounded-[28px] border border-[#eeede5] bg-white p-7 shadow-[0_4px_15px_rgba(40,55,35,0.045)] md:p-10">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-brand-soft text-brand">
          <Compass size={30} aria-hidden="true" />
        </span>

        <p className="mt-5 text-xs font-extrabold tracking-[.2em] text-brand uppercase">
          404
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
          Page not found
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-ink-muted">
          The page you are looking for does not exist or may have been moved.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-extrabold text-white transition hover:bg-brand-dark"
          >
            <Home size={16} />
            Back to home
          </Link>
          <Link
            href="/browse-products"
            className="inline-flex items-center gap-2 rounded-full border border-brand px-6 py-3 text-sm font-extrabold text-brand transition hover:bg-brand-soft"
          >
            Browse equipment
          </Link>
        </div>
      </section>
    </div>
  )
}
