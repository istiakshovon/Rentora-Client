"use client"

import { Quote, Star } from "lucide-react"
import { motion } from "framer-motion"

import { SectionHeading } from "@/components/section-heading"

const REVIEWS = [
  {
    name: "Nusrat Jahan",
    role: "Photographer, Dhaka",
    rating: 5,
    comment:
      "I rented a camera lens for a weekend wedding shoot. The listing was accurate, the owner responded quickly, and the booking process took only a few minutes.",
  },
  {
    name: "Tanvir Ahmed",
    role: "Construction Site Manager, Chattogram",
    rating: 5,
    comment:
      "Finding a reliable drill and generator used to take days. Rentora made it simple, and the rental terms were clearly listed before I paid.",
  },
  {
    name: "Farzana Karim",
    role: "Event Organizer, Sylhet",
    rating: 4,
    comment:
      "We booked sound equipment for a community event. Everything arrived on time and the secure Stripe payment gave us confidence.",
  },
  {
    name: "Rakib Hasan",
    role: "Customer, Rajshahi",
    rating: 5,
    comment:
      "The availability status and price breakdown were easy to understand. I could compare rental types and confirm my booking from my phone.",
  },
  {
    name: "Mehedi Chowdhury",
    role: "Small Business Owner, Khulna",
    rating: 5,
    comment:
      "As an owner, listing my unused equipment was straightforward. Once it was approved, customers could find it and book it without back-and-forth messages.",
  },
]

export function Reviews() {
  return (
    <section id="reviews" className="bg-brand-soft py-16">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="mx-auto mb-10 max-w-xl text-center">
          <span className="text-xs font-extrabold tracking-[.2em] text-[#52814b] uppercase">
            Customer Reviews
          </span>
          <div className="mt-4 flex justify-center">
            <SectionHeading
              title="Trusted by renters across Bangladesh"
              subtitle="Real feedback from customers and equipment owners using Rentora BD"
            />
          </div>
        </div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.08 } },
          }}
          className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
        >
          {REVIEWS.map((review) => (
            <motion.article
              key={review.name}
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0 },
              }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="flex h-full flex-col rounded-[24px] border border-[#e2eadb] bg-white p-6 shadow-[0_4px_15px_rgba(40,55,35,0.045)]"
            >
              <div className="flex items-center justify-between">
                <div
                  className="flex items-center gap-0.5 text-[#f5ad32]"
                  aria-label={`${review.rating} out of 5 stars`}
                >
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star
                      key={index}
                      size={15}
                      fill={index < review.rating ? "currentColor" : "none"}
                      className={index < review.rating ? "" : "text-[#e2e5dc]"}
                    />
                  ))}
                </div>
                <Quote size={24} className="text-[#dbe7d3]" />
              </div>

              <p className="mt-4 flex-1 text-sm leading-6 text-[#566257]">
                “{review.comment}”
              </p>

              <div className="mt-5 flex items-center gap-3 border-t border-line pt-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-tint text-sm font-extrabold text-brand">
                  {review.name.charAt(0)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold text-ink">
                    {review.name}
                  </p>
                  <p className="truncate text-xs text-ink-muted">
                    {review.role}
                  </p>
                </div>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
