import Image from "next/image"

import type { Product } from "@/lib/types"

type ProductMediaProps = {
  product: Product
  sizes: string
  className?: string
}

/** The real product photo, cropped the same way as the reference. */
export function ProductMedia({ product, sizes, className = "" }: ProductMediaProps) {
  const imageFit =
    product.fit === "contain" ? "bg-white object-contain p-2" : "object-cover"

  return (
    <Image
      src={product.image}
      alt={product.name}
      fill
      sizes={sizes}
      className={`absolute inset-0 h-full w-full transition duration-500 group-hover:scale-105 ${imageFit} ${className}`}
    />
  )
}
