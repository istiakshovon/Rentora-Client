"use client"

import { ArrowRight, Heart, MapPin, Star } from "lucide-react"

import { ProductMedia } from "@/components/product-media"
import { CATEGORY_BY_ID } from "@/lib/data"
import { formatPrice } from "@/lib/format"
import { getProductGradient } from "@/lib/product-style"
import type { Product } from "@/lib/types"

type ProductCardProps = {
  product: Product
  favorite: boolean
  onToggleFavorite: (productId: string) => void
  onAdd: (productId: string) => void
}

export function ProductCard({
  product,
  favorite,
  onToggleFavorite,
  onAdd,
}: ProductCardProps) {
  const category = CATEGORY_BY_ID[product.category]

  return (
    <article className="group overflow-hidden rounded-[21px] border border-[#eeede5] bg-white shadow-[0_4px_15px_rgba(40,55,35,0.045)] transition hover:-translate-y-1.5 hover:shadow-[0_18px_40px_rgba(23,99,49,0.16)]">
      <div
        className="relative grid h-[180px] place-items-center overflow-hidden"
        style={getProductGradient(product)}
      >
        <ProductMedia
          product={product}
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 33vw, 220px"
        />

        {product.tag && (
          <span className="absolute top-3 left-3 rounded-full bg-[#72b84a] px-3 py-1 text-[10px] font-extrabold tracking-wide text-white uppercase">
            {product.tag}
          </span>
        )}

        <button
          onClick={() => onToggleFavorite(product.id)}
          aria-label={
            favorite ? "Remove from favorites" : "Add to favorites"
          }
          aria-pressed={favorite}
          className="absolute top-3 right-3 rounded-full bg-white/95 p-2 text-[#617061] shadow-sm hover:text-rose-500"
        >
          <Heart
            size={16}
            fill={favorite ? "#f43f5e" : "none"}
            className={favorite ? "text-rose-500" : ""}
          />
        </button>
      </div>

      <div className="p-4">
        <p className="text-[10px] font-bold tracking-wider text-[#8b9788] uppercase">
          {category.short ?? category.name}
        </p>
        <h3 className="mt-1 truncate text-[15px] font-extrabold text-[#263329]">
          {product.name}
        </h3>

        <div className="mt-2 flex items-center gap-1 text-xs">
          <Star size={13} fill="#f5ad32" className="text-[#f5ad32]" />
          <b>{product.rating}</b>
          <span className="text-[#9ba398]">({product.reviews} reviews)</span>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-[#f0f0e9] pt-3">
          <div>
            <span className="text-[19px] font-black text-[#1b2a1d]">
              {formatPrice(product.price)}
            </span>
            <span className="text-[11px] text-[#899388]"> / day</span>
          </div>
          <button
            onClick={() => onAdd(product.id)}
            aria-label={`Add ${product.name} to cart`}
            className="grid h-9 w-9 place-items-center rounded-full bg-brand text-white transition hover:bg-brand-dark"
          >
            <ArrowRight size={17} />
          </button>
        </div>

        <p className="mt-2 flex items-center gap-1 text-[11px] text-[#8c9689]">
          <MapPin size={12} />
          {product.location}, Bangladesh
        </p>
      </div>
    </article>
  )
}
