"use client"

import Link from "next/link"
import { ArrowRight, PackageOpen } from "lucide-react"
import { motion } from "framer-motion"

import { EquipmentCard } from "@/components/equipment-card"
import { SectionHeading } from "@/components/section-heading"
import type { Equipment } from "@/lib/types"

type FeaturedEquipmentProps = {
  equipment: Equipment[]
  loadError?: string
}

export function FeaturedEquipment({
  equipment,
  loadError = "",
}: FeaturedEquipmentProps) {
  return (
    <section
      id="browse"
      className="mx-auto max-w-[1440px] px-5 py-14 md:px-10"
    >
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <SectionHeading
          title="Featured Equipment"
          subtitle="Six approved rentals ready to book right now"
        />
        <Link
          href="/browse-products"
          className="inline-flex items-center gap-2 rounded-full border border-brand px-5 py-2.5 text-sm font-bold text-brand transition hover:bg-brand-soft"
        >
          View all equipment <ArrowRight size={16} />
        </Link>
      </div>

      {loadError ? (
        <p className="rounded-2xl border border-dashed border-[#e6c9c9] bg-white px-5 py-12 text-center text-sm text-[#a15c5c]">
          {loadError}
        </p>
      ) : equipment.length === 0 ? (
        <div className="grid place-items-center rounded-[24px] border border-dashed border-[#dce5d5] bg-white px-5 py-14 text-center">
          <PackageOpen className="text-brand" size={34} />
          <p className="mt-3 text-sm font-bold text-ink">
            No approved equipment yet
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Approved listings will appear here automatically.
          </p>
        </div>
      ) : (
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.08 }}
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.07 } },
          }}
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {equipment.map((item) => (
            <motion.div
              key={item._id}
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0 },
              }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="h-full"
            >
              <EquipmentCard equipment={item} />
            </motion.div>
          ))}
        </motion.div>
      )}
    </section>
  )
}
