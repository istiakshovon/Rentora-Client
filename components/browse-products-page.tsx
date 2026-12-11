"use client"

import Link from "next/link"
import { useEffect, useMemo, useState, type FormEvent } from "react"
import { MapPin, Search, X, type LucideIcon } from "lucide-react"

import { CartDrawer } from "@/components/cart-drawer"
import { EquipmentCard } from "@/components/equipment-card"
import {
  DEFAULT_FILTERS,
  FilterPanel,
  type EquipmentFilters,
} from "@/components/equipment-filters"
import { Footer } from "@/components/footer"
import { Navbar } from "@/components/navbar"
import { useRentora } from "@/components/rentora-provider"
import { SectionHeading } from "@/components/section-heading"
import type { Equipment, RentalType } from "@/lib/types"

const SORT_OPTIONS: [string, string][] = [
  ["recent", "Recently Added"],
  ["low", "Price: Low to High"],
  ["high", "Price: High to Low"],
]

/** API values can arrive as strings, so make the numbers safe to compare. */
function normalizeEquipment(item: Equipment): Equipment {
  return {
    ...item,
    price: Number(item.price) || 0,
    quantity: Number(item.quantity) || 0,
  }
}

function toNumber(value: string, fallback: number) {
  if (value.trim() === "") {
    return fallback
  }

  const parsed = Number(value)
  return Number.isNaN(parsed) ? fallback : parsed
}

type SearchBoxProps = {
  icon: LucideIcon
  value: string
  onSearch: (value: string) => void
  placeholder: string
  label: string
}

function SearchBox({
  icon: Icon,
  value,
  onSearch,
  placeholder,
  label,
}: SearchBoxProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSearch(value.trim())
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className="flex items-center gap-2 rounded-full border border-line bg-white py-2 pr-2 pl-4 text-[#899188] focus-within:border-brand"
    >
      <Icon size={17} className="shrink-0" />
      <input
        name="search"
        value={value}
        onChange={(event) => onSearch(event.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className="w-full min-w-0 bg-transparent text-sm text-[#26372a] outline-none"
      />
      {value ? (
        <button
          type="button"
          onClick={() => onSearch("")}
          aria-label={`Clear ${label.toLowerCase()}`}
          className="shrink-0 rounded-full p-1 transition hover:bg-[#f3f7ed] hover:text-brand"
        >
          <X size={14} />
        </button>
      ) : null}
      <button
        type="submit"
        className="shrink-0 rounded-full bg-brand px-5 py-2 text-sm font-bold text-white transition hover:opacity-90"
      >
        Search
      </button>
    </form>
  )
}

type BrowseProductsPageProps = {
  initialEquipment?: Equipment[]
  initialName?: string
  initialLocation?: string
  loadError?: string
}

export function BrowseProductsPage({
  initialEquipment = [],
  initialName = "",
  initialLocation = "",
  loadError = "",
}: BrowseProductsPageProps) {
  const { showToast } = useRentora()

  // These are the real approved products loaded from MongoDB on the server.
  const [equipment] = useState<Equipment[]>(() =>
    initialEquipment.map(normalizeEquipment)
  )

  const [filters, setFilters] = useState<EquipmentFilters>({
    ...DEFAULT_FILTERS,
    name: initialName,
    location: initialLocation,
  })
  const [showFilters, setShowFilters] = useState(false)

  // Keep the two search terms in the URL so a reload or shared link keeps them.
  useEffect(() => {
    const params = new URLSearchParams()

    if (filters.name) {
      params.set("name", filters.name)
    }

    if (filters.location) {
      params.set("location", filters.location)
    }

    const query = params.toString()
    window.history.replaceState(
      null,
      "",
      query ? `${window.location.pathname}?${query}` : window.location.pathname
    )
  }, [filters.name, filters.location])

  const categories = useMemo(
    () =>
      Array.from(
        new Set(equipment.map((item) => item.category).filter(Boolean))
      ).sort(),
    [equipment]
  )

  const rentalTypes = useMemo(
    () =>
      Array.from(
        new Set(
          equipment
            .map((item) => item.rentalType)
            .filter((type): type is RentalType => Boolean(type))
        )
      ).sort(),
    [equipment]
  )

  const visibleEquipment = useMemo(() => {
    const name = filters.name.trim().toLowerCase()
    const location = filters.location.trim().toLowerCase()
    const min = toNumber(filters.min, 0)
    const max = toNumber(filters.max, Number.POSITIVE_INFINITY)

    return equipment
      .filter((item) => {
        const isAvailable = item.quantity > 0

        return (
          (!name || item.name.toLowerCase().includes(name)) &&
          (!location ||
            (item.location ?? "").toLowerCase().includes(location)) &&
          (filters.category === "all" || item.category === filters.category) &&
          (filters.type === "all" || item.rentalType === filters.type) &&
          item.price >= min &&
          item.price <= max &&
          (filters.availability === "all" ||
            (filters.availability === "available") === isAvailable)
        )
      })
      .sort((a, b) => {
        if (filters.sort === "low") {
          return a.price - b.price
        }

        if (filters.sort === "high") {
          return b.price - a.price
        }

        // MongoDB ObjectIds sort newest first.
        return b._id.localeCompare(a._id)
      })
  }, [equipment, filters])

  function updateFilters(patch: Partial<EquipmentFilters>) {
    setFilters((current) => ({ ...current, ...patch }))
  }

  function resetFilters() {
    setFilters(DEFAULT_FILTERS)
  }

  return (
    <div className="min-h-screen bg-cream text-ink selection:bg-[#d9e9ce]">
      <main className="overflow-x-clip">
        <Navbar
          search={filters.name}
          onSearch={(name) => updateFilters({ name })}
        />

        <section className="mx-auto max-w-[1440px] px-5 pt-8 pb-16 md:px-10">
          <nav
            aria-label="Breadcrumb"
            className="mb-4 text-xs font-semibold text-ink-muted"
          >
            <Link href="/" className="hover:text-brand">
              Home
            </Link>{" "}
            <span className="mx-1">/</span>{" "}
            <span className="text-brand">All Equipment</span>
          </nav>

          <SectionHeading
            title="All Equipment"
            subtitle="Browse approved rentals from owners across Bangladesh"
          />

          <div className="mt-6 grid gap-3 md:grid-cols-[1fr_1fr_220px]">
            <SearchBox
              icon={Search}
              value={filters.name}
              onSearch={(name) => updateFilters({ name })}
              placeholder="Search by equipment name"
              label="Search by equipment name"
            />

            <SearchBox
              icon={MapPin}
              value={filters.location}
              onSearch={(location) => updateFilters({ location })}
              placeholder="Search by location"
              label="Search by location"
            />

            <label className="flex items-center gap-2 rounded-full border border-line bg-white px-4 py-3 focus-within:border-brand">
              <span className="text-xs font-bold text-ink-muted">Sort</span>
              <select
                value={filters.sort}
                onChange={(event) =>
                  updateFilters({
                    sort: event.target.value as EquipmentFilters["sort"],
                  })
                }
                aria-label="Sort equipment"
                className="w-full bg-transparent text-sm font-semibold outline-none"
              >
                {SORT_OPTIONS.map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-6 grid items-start gap-6 lg:grid-cols-[280px_1fr]">
            <aside className="lg:sticky lg:top-24">
              <button
                type="button"
                onClick={() => setShowFilters((current) => !current)}
                aria-expanded={showFilters}
                className="mb-3 w-full rounded-full border border-brand px-5 py-3 text-sm font-bold text-brand lg:hidden"
              >
                {showFilters ? "Hide filters" : "Show filters"}
              </button>

              <div className={`${showFilters ? "block" : "hidden"} lg:block`}>
                <FilterPanel
                  filters={filters}
                  categories={categories}
                  rentalTypes={rentalTypes}
                  onChange={updateFilters}
                  onReset={resetFilters}
                />
              </div>
            </aside>

            <div>
              <p className="mb-4 text-sm text-ink-muted" role="status">
                {loadError ? (
                  loadError
                ) : (
                  <>
                    Showing{" "}
                    <b className="text-ink">{visibleEquipment.length}</b> of{" "}
                    {equipment.length} approved items
                  </>
                )}
              </p>

              {loadError ? (
                <div className="rounded-2xl border border-dashed border-[#e6c9c9] bg-white py-16 text-center text-sm text-[#a15c5c]">
                  {loadError}
                </div>
              ) : visibleEquipment.length > 0 ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {visibleEquipment.map((item) => (
                    <EquipmentCard key={item._id} equipment={item} />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-[#dce5d5] bg-white py-16 text-center text-sm text-[#849080]">
                  No equipment matches your search.{" "}
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="font-bold text-brand underline"
                  >
                    Reset filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        <Footer
          onSubscribe={(email) => showToast(`Subscribed ${email} to updates!`)}
        />
        <CartDrawer />
      </main>
    </div>
  )
}
