"use client"

import { motion } from "framer-motion"
import { CheckCircle2, CreditCard, Search } from "lucide-react"

import { SectionHeading } from "@/components/section-heading"

const STEPS = [
  {
    icon: Search,
    step: "01",
    title: "Browse & compare",
    text: "Search approved equipment by name, category, location, price range and availability.",
  },
  {
    icon: CheckCircle2,
    step: "02",
    title: "Choose your dates",
    text: "Pick a rental type, dates and quantity. We calculate the total before you confirm.",
  },
  {
    icon: CreditCard,
    step: "03",
    title: "Pay securely",
    text: "Complete payment through Stripe. Your booking is confirmed automatically after payment.",
  },
]

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="mx-auto max-w-[1440px] px-5 py-14 md:px-10"
    >
      <div className="mb-8">
        <SectionHeading
          title="How Rentora Works"
          subtitle="From finding the right item to paying securely in three simple steps"
        />
      </div>

      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        variants={{
          hidden: {},
          visible: { transition: { staggerChildren: 0.09 } },
        }}
        className="grid gap-5 md:grid-cols-3"
      >
        {STEPS.map((step) => {
          const Icon = step.icon

          return (
            <motion.div
              key={step.step}
              variants={{
                hidden: { opacity: 0, y: 18 },
                visible: { opacity: 1, y: 0 },
              }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="relative overflow-hidden rounded-[24px] border border-[#eeede5] bg-white p-7 shadow-[0_4px_15px_rgba(40,55,35,0.045)]"
            >
              <span className="absolute top-5 right-6 text-4xl font-black text-[#eef4e9]">
                {step.step}
              </span>
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-soft text-brand">
                <Icon size={22} />
              </span>
              <h3 className="mt-5 text-lg font-extrabold text-ink">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-ink-muted">
                {step.text}
              </p>
            </motion.div>
          )
        })}
      </motion.div>
    </section>
  )
}
