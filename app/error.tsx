"use client"

import Link from "next/link"
import { useEffect } from "react"
import { AlertTriangle, Home, RotateCcw } from "lucide-react"

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="grid min-h-screen place-items-center bg-cream px-5 py-14 text-center text-ink">
      <section className="w-full max-w-[560px] rounded-[28px] border border-[#eeede5] bg-white p-7 shadow-[0_4px_15px_rgba(40,55,35,0.045)] md:p-10">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-[#fde8e6] text-[#b42318]">
          <AlertTriangle size={30} aria-hidden="true" />
        </span>

        <h1 className="mt-5 text-3xl font-extrabold tracking-tight">
          Something went wrong
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-ink-muted">
          An unexpected error interrupted this page. You can try again, or head
          back to the home page.
        </p>

        {error.digest ? (
          <p className="mt-3 font-mono text-xs text-ink-muted">
            Reference: {error.digest}
          </p>
        ) : null}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-extrabold text-white transition hover:bg-brand-dark"
          >
            <RotateCcw size={16} />
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-brand px-6 py-3 text-sm font-extrabold text-brand transition hover:bg-brand-soft"
          >
            <Home size={16} />
            Back to home
          </Link>
        </div>
      </section>
    </div>
  )
}
