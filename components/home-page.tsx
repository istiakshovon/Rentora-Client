"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"

import { CartDrawer } from "@/components/cart-drawer"
import { Categories } from "@/components/categories"
import { FeaturedRentals } from "@/components/featured-rentals"
import { Footer } from "@/components/footer"
import { Hero } from "@/components/hero"
import { ListingCta } from "@/components/listing-cta"
import { Navbar } from "@/components/navbar"
import { useRentora } from "@/components/rentora-provider"
import { WhyRentora } from "@/components/why-rentora"
import { CATEGORY_BY_ID, PRODUCTS } from "@/lib/data"
import { scrollToSection } from "@/lib/format"

export function HomePage() {
  const router = useRouter()
  const { user, favorites, toggleFavorite, addToCart, showToast } = useRentora()
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState("all")

  const searchQuery = search.trim().toLowerCase()

  // Show products that match both the selected category and the search text.
  const visibleProducts = PRODUCTS.filter((product) => {
    const matchesCategory =
      category === "all" || product.category === category
    const categoryName = CATEGORY_BY_ID[product.category].name
    const matchesSearch = [product.name, product.location, categoryName].some(
      (text) => text.toLowerCase().includes(searchQuery),
    )

    return matchesCategory && matchesSearch
  })

  function selectCategory(categoryId: string) {
    setCategory(categoryId)
    scrollToSection("browse")
  }

  function resetFilters() {
    setCategory("all")
    setSearch("")
  }

  function startListing() {
    if (!user) {
      router.push("/sign-up")
      return
    }

    showToast(
      user.role === "Customer"
        ? "Create an Owner account to list your items."
        : "The listing form is coming soon!",
    )
  }

  return (
    <div className="min-h-screen bg-cream text-ink selection:bg-[#d9e9ce]">
      <main className="overflow-x-clip">
        <Navbar search={search} onSearch={setSearch} />
        <Hero search={search} onSearch={setSearch} />
        <Categories onSelect={selectCategory} />
        <FeaturedRentals
          products={visibleProducts}
          category={category}
          onCategory={setCategory}
          favorites={favorites}
          onToggleFavorite={toggleFavorite}
          onAdd={addToCart}
          onReset={resetFilters}
        />
        <WhyRentora />
        <ListingCta onStart={startListing} />
        <Footer
          onSubscribe={(email) => showToast(`Subscribed ${email} to updates!`)}
        />
        <CartDrawer />
      </main>
    </div>
  )
}
