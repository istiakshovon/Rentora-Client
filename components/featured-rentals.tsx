"use client"

import { ProductCard } from "@/components/product-card"
import { SectionHeading } from "@/components/section-heading"
import { CATEGORY_BY_ID, FILTER_CATEGORIES } from "@/lib/data"
import type { Product } from "@/lib/types"

type FeaturedRentalsProps = {
  products: Product[]
  category: string
  onCategory: (categoryId: string) => void
  favorites: string[]
  onToggleFavorite: (productId: string) => void
  onAdd: (productId: string) => void
  onReset: () => void
}

export function FeaturedRentals({
  products,
  category,
  onCategory,
  favorites,
  onToggleFavorite,
  onAdd,
  onReset,
}: FeaturedRentalsProps) {
  const filterPills = [
    { id: "all", label: "All items" },
    ...FILTER_CATEGORIES.map((item) => ({
      id: item.id,
      label: item.short ?? item.name,
    })),
  ]

  return (
    <section id="browse" className="mx-auto max-w-[1440px] px-5 pb-16 md:px-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <SectionHeading
          title="Featured Rentals"
          subtitle="Handpicked items people love to rent"
        />

        <div className="flex flex-wrap gap-2">
          {filterPills.map((pill) => (
            <button
              key={pill.id}
              onClick={() => onCategory(pill.id)}
              aria-pressed={category === pill.id}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                category === pill.id
                  ? "bg-brand text-white"
                  : "border border-[#e4e9de] bg-white text-[#617061] hover:bg-[#f3f7ed]"
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {products.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              favorite={favorites.includes(product.id)}
              onToggleFavorite={onToggleFavorite}
              onAdd={onAdd}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#dce5d5] bg-white py-14 text-center text-sm text-[#849080]">
          No matching rentals found
          {category !== "all" ? ` in “${CATEGORY_BY_ID[category].name}”` : ""}.{" "}
          <button onClick={onReset} className="font-bold text-brand underline">
            Reset filters
          </button>
        </div>
      )}
    </section>
  )
}
