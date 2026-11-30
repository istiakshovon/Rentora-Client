"use client"

import { ArrowRight } from "lucide-react"

import { CategoryArt } from "@/components/category-art"
import { SectionHeading } from "@/components/section-heading"
import { CATEGORIES } from "@/lib/data"

type CategoriesProps = {
  onSelect: (categoryId: string) => void
}

export function Categories({ onSelect }: CategoriesProps) {
  return (
    <section
      id="categories"
      className="mx-auto max-w-[1440px] px-5 py-12 md:px-10"
    >
      <div className="mb-6 flex items-end justify-between">
        <SectionHeading
          title="Explore Popular Categories"
          subtitle="Find the right equipment for every moment"
        />
        <button
          onClick={() => onSelect("all")}
          className="hidden items-center gap-2 text-sm font-bold text-brand sm:flex"
        >
          Browse all <ArrowRight size={17} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9">
        {CATEGORIES.map((category) => (
          <button
            key={category.id}
            onClick={() => onSelect(category.id === "more" ? "all" : category.id)}
            className="group flex min-h-[132px] flex-col items-center justify-center rounded-2xl border border-[#eeede4] bg-white px-2 py-4 text-center shadow-[0_3px_12px_rgba(36,55,31,0.035)] transition hover:-translate-y-1 hover:border-[#cbdcbe] hover:bg-[#f3f7ed] hover:shadow-md"
          >
            <span className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-[#f0f4e9] transition group-hover:bg-[#dfead4]">
              <CategoryArt id={category.id} />
            </span>
            <span className="text-xs leading-4 font-bold text-[#29362b]">
              {category.name}
            </span>
            <span className="mt-1 text-[10px] text-[#9aa294]">
              {category.count}
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}
