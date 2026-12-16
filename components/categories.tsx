"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { motion } from "framer-motion"

import { CategoryArt } from "@/components/category-art"
import { SectionHeading } from "@/components/section-heading"
import { CATEGORIES } from "@/lib/data"

export function Categories() {
  return (
    <section
      id="categories"
      className="mx-auto max-w-[1440px] px-5 py-12 md:px-10"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <SectionHeading
          title="Explore Popular Categories"
          subtitle="Find the right equipment for every project, shoot and celebration"
        />
        <Link
          href="/browse-products"
          className="hidden items-center gap-2 text-sm font-bold text-brand sm:flex"
        >
          Browse all <ArrowRight size={17} />
        </Link>
      </div>

      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        variants={{
          hidden: {},
          visible: { transition: { staggerChildren: 0.06 } },
        }}
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
      >
        {CATEGORIES.map((category) => (
          <motion.div
            key={category.id}
            variants={{
              hidden: { opacity: 0, y: 16 },
              visible: { opacity: 1, y: 0 },
            }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            <Link
              href={`/browse-products?category=${encodeURIComponent(category.name)}`}
              className="flex h-full flex-col items-center rounded-[22px] border border-[#eeede5] bg-white px-4 py-5 text-center shadow-[0_4px_15px_rgba(40,55,35,0.045)] transition hover:-translate-y-1 hover:border-[#cfe0c5] hover:shadow-[0_16px_34px_rgba(23,99,49,0.12)]"
            >
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-soft">
                <CategoryArt id={category.id} />
              </span>
              <span className="mt-3 text-sm leading-5 font-extrabold text-[#263329]">
                {category.name}
              </span>
              <span className="mt-1 text-[11px] leading-4 font-semibold text-ink-muted">
                {category.count}
              </span>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </section>
  )
}
