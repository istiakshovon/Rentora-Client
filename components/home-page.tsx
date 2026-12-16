"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"

import { CartDrawer } from "@/components/cart-drawer"
import { Categories } from "@/components/categories"
import { FeaturedEquipment } from "@/components/featured-equipment"
import { Footer } from "@/components/footer"
import { Hero } from "@/components/hero"
import { HowItWorks } from "@/components/how-it-works"
import { ListingCta } from "@/components/listing-cta"
import { Navbar } from "@/components/navbar"
import { useRentora } from "@/components/rentora-provider"
import { Reviews } from "@/components/reviews"
import { WhyRentora } from "@/components/why-rentora"
import type { Equipment } from "@/lib/types"

type HomePageProps = {
  featuredEquipment: Equipment[]
  loadError?: string
}

export function HomePage({
  featuredEquipment,
  loadError = "",
}: HomePageProps) {
  const router = useRouter()
  const { user, showToast } = useRentora()
  const [search, setSearch] = useState("")

  function submitSearch() {
    const query = search.trim()
    router.push(
      query ? `/browse-products?name=${encodeURIComponent(query)}` : "/browse-products"
    )
  }

  function startListing() {
    if (!user) {
      router.push("/sign-up")
      return
    }

    if (user.role === "Customer") {
      showToast("Create an Owner account to list your items.")
      return
    }

    if (user.role === "Owner") {
      router.push("/dashboard/owner/products/add")
      return
    }

    router.push("/dashboard/admin")
  }

  return (
    <div className="min-h-screen bg-cream text-ink selection:bg-[#d9e9ce]">
      <main className="overflow-x-clip">
        <Navbar search={search} onSearch={setSearch} />
        <Hero search={search} onSearch={setSearch} onSearchSubmit={submitSearch} />
        <Categories />
        <FeaturedEquipment equipment={featuredEquipment} loadError={loadError} />
        <WhyRentora />
        <HowItWorks />
        <Reviews />
        <ListingCta onStart={startListing} />
        <Footer
          onSubscribe={(email) => showToast(`Subscribed ${email} to updates!`)}
        />
        <CartDrawer />
      </main>
    </div>
  )
}
