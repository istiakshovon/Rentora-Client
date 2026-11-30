import type { Product } from "@/lib/types"

/** Build the soft gradient that sits behind each product photo. */
export function getProductGradient(product: Product) {
  return {
    background: `linear-gradient(135deg, ${product.colors[0]}, ${product.colors[1]})`,
  }
}
