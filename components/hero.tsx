"use client"

import Image from "next/image"
import { Headphones, Search, ShieldCheck, Zap } from "lucide-react"
import { motion } from "framer-motion"

import { HERO_IMAGES, PRODUCT_BY_ID } from "@/lib/data"
import { formatPrice, scrollToSection } from "@/lib/format"

type HeroProps = {
  search: string
  onSearch: (value: string) => void
  onSearchSubmit?: () => void
}

export function Hero({ search, onSearch, onSearchSubmit }: HeroProps) {
  function submitSearch() {
    if (onSearchSubmit) {
      onSearchSubmit()
      return
    }

    scrollToSection("browse")
  }

  return (
    <section
      id="home"
      className="relative isolate overflow-hidden bg-[linear-gradient(110deg,#f8f7eb,#f5f6e9_48%,#e5efd9)]"
    >
      <div className="pointer-events-none absolute top-[-170px] -right-20 h-[550px] w-[650px] rounded-full bg-[#dceacb]/60 blur-3xl" />
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-60 [background-image:radial-gradient(#b9d3a2_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(to_right,transparent,black_65%)]" />

      <div className="mx-auto grid min-h-[430px] max-w-[1440px] items-center gap-5 px-5 py-12 md:grid-cols-2 md:px-10 md:py-14">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: "easeOut" }}
          className="relative z-10 max-w-[600px]"
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#d8e6c8] bg-brand-tint px-4 py-2 text-xs font-bold tracking-wide text-brand">
            <span className="h-2 w-2 rounded-full bg-[#4b9b4d]" /> RENT · USE ·
            RETURN
          </div>

          <h1 className="text-[43px] leading-[1.08] font-black tracking-[-2px] sm:text-6xl">
            Rent Anything
            <br />
            in{" "}
            <span className="relative text-brand">
              Bangladesh
              <svg
                className="absolute -bottom-2 left-0 w-full"
                viewBox="0 0 300 12"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3 8C75 1 200 1 296 7"
                  stroke="#8caf70"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="mt-6 max-w-[440px] text-base leading-7 text-[#59645a]">
            From cameras to construction tools — rent what you need, when you
            need it. Simple, affordable and hassle-free.
          </p>

          <div className="mt-7 flex max-w-[490px] items-center rounded-full border border-[#e7e9dc] bg-white p-1.5 shadow-[0_8px_25px_rgba(46,74,40,0.08)]">
            <Search size={19} className="ml-3 text-[#788579]" />
            <input
              value={search}
              onChange={(event) => onSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  submitSearch()
                }
              }}
              placeholder="Search for equipment..."
              aria-label="Search for equipment"
              className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm outline-none"
            />
            <button
              type="button"
              onClick={submitSearch}
              className="rounded-full bg-brand px-7 py-3 text-sm font-bold text-white transition hover:bg-brand-dark"
            >
              Search
            </button>
          </div>

          <ul className="mt-7 flex flex-wrap gap-x-7 gap-y-3 text-xs font-semibold text-[#3e4c40]">
            <li className="flex items-center gap-2">
              <ShieldCheck size={19} className="text-brand" />
              Trusted &amp; Safe
            </li>
            <li className="flex items-center gap-2">
              <Zap size={19} className="text-brand" />
              Easy Booking
            </li>
            <li className="flex items-center gap-2">
              <Headphones size={19} className="text-brand" />
              24/7 Support
            </li>
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.12, ease: "easeOut" }}
          className="relative mx-auto h-[320px] w-full max-w-[610px] md:h-[400px]"
        >
          <div className="absolute inset-x-2 top-6 bottom-2 rounded-[48%] bg-gradient-to-br from-[#dce9c9] to-[#c3dcad]" />
          <div className="absolute top-0 -right-2 h-32 w-32 rounded-full bg-[#e8efd9]" />
          <div className="absolute bottom-[2%] left-[1%] h-24 w-24 rounded-full border-[14px] border-white/50" />

          <div className="float absolute top-[16%] left-[2%] z-10 h-[56%] w-[48%]">
            <div className="relative h-full w-full -rotate-3 overflow-hidden rounded-[32px] bg-white shadow-[0_28px_50px_-14px_rgba(23,99,49,0.4)] ring-1 ring-black/5">
              <Image
                src={HERO_IMAGES.drill}
                alt="Orange cordless drill available for rent"
                fill
                priority
                sizes="(max-width: 768px) 45vw, 280px"
                className="object-contain p-3"
              />
            </div>
            <span className="absolute -bottom-3 left-5 rounded-full bg-brand px-3.5 py-1.5 text-xs font-bold text-white shadow-lg">
              {formatPrice(PRODUCT_BY_ID.drill.price)} / day
            </span>
          </div>

          <div className="float-slow absolute right-[1%] bottom-[6%] z-20 h-[62%] w-[53%]">
            <div className="relative h-full w-full rotate-3 overflow-hidden rounded-[36px] border-[7px] border-[#f5f5e9] bg-white shadow-[0_32px_60px_-16px_rgba(23,99,45,0.45)]">
              <Image
                src={HERO_IMAGES.tent}
                alt="Yellow camping tent available for rent"
                fill
                priority
                sizes="(max-width: 768px) 50vw, 310px"
                className="object-contain p-2"
              />
            </div>
            <span className="absolute -top-3 right-6 rounded-full bg-[#f5ad32] px-3.5 py-1.5 text-xs font-bold text-white shadow-lg">
              {formatPrice(PRODUCT_BY_ID.tent.price)} / day
            </span>
          </div>

          <div className="float absolute top-[1%] left-[40%] z-30 flex items-center gap-2.5 rounded-2xl border border-white/80 bg-white/95 px-3 py-2.5 shadow-lg">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-soft">
              <ShieldCheck size={20} className="text-brand" />
            </span>
            <span className="text-xs leading-4 font-bold">
              Verified
              <br />
              <span className="font-semibold text-ink-muted">listings</span>
            </span>
          </div>

          <div className="float-slow absolute bottom-0 left-[4%] z-30 rounded-2xl border border-white/80 bg-white/95 px-4 py-3 shadow-lg">
            <p className="text-xs font-bold text-brand">Your next adventure</p>
            <p className="text-[11px] text-[#788579]">Starts with a rental</p>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
