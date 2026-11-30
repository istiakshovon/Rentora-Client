"use client"

import { ArrowRight } from "lucide-react"

type ListingCtaProps = {
  onStart: () => void
}

export function ListingCta({ onStart }: ListingCtaProps) {
  return (
    <section className="mx-auto max-w-[1440px] px-5 py-14 md:px-10">
      <div className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-[#1f7a3d] to-[#0e4120] px-7 py-10 text-white md:px-14 md:py-12">
        <div className="absolute -top-24 -right-10 h-80 w-80 rounded-full border-[50px] border-white/5" />
        <div className="absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-white/5" />

        <div className="relative flex flex-col items-start justify-between gap-7 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-bold tracking-[.2em] text-[#c8dfb9] uppercase">
              Have something to rent?
            </p>
            <h2 className="mt-3 max-w-xl text-3xl font-black tracking-tight md:text-4xl">
              Turn your unused items into extra income.
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-white/75">
              List your equipment on Rentora BD and connect with people who need
              it.
            </p>
          </div>

          <button
            onClick={onStart}
            className="shrink-0 rounded-full bg-[#f6f5e9] px-7 py-4 text-sm font-extrabold text-brand hover:bg-white"
          >
            Start listing
            <ArrowRight size={17} className="ml-2 inline align-middle" />
          </button>
        </div>
      </div>
    </section>
  )
}
