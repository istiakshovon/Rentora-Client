"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useMemo, useState, type ReactNode } from "react"
import { Eye, HeartOff, Search } from "lucide-react"

import { DashboardCard } from "@/components/dashboard/dashboard-card"
import { DashboardFooter } from "@/components/dashboard/dashboard-footer"
import { IconButton } from "@/components/dashboard/icon-button"
import { Input } from "@/components/ui/input"
import { useRentora } from "@/components/rentora-provider"
import { setFavoriteAction } from "@/lib/actions/favorites"
import { formatPrice } from "@/lib/format"
import type { Favorite } from "@/lib/types"

const HEADINGS = [
  "Equipment",
  "Category",
  "Rental Price",
  "Location",
  "Actions",
]

type CustomerFavoritesTableProps = {
  favorites: Favorite[]
  error?: string
}

function TableMessage({ children }: { children: ReactNode }) {
  return (
    <tr>
      <td
        colSpan={HEADINGS.length}
        className="px-5 py-10 text-center text-sm text-ink-muted"
      >
        {children}
      </td>
    </tr>
  )
}

function initials(name: string) {
  return name.trim().charAt(0).toUpperCase() || "?"
}

export function CustomerFavoritesTable({
  favorites,
  error = "",
}: CustomerFavoritesTableProps) {
  const router = useRouter()
  const { showToast } = useRentora()
  const [search, setSearch] = useState("")
  const [removedIds, setRemovedIds] = useState<string[]>([])
  const [busyId, setBusyId] = useState<string | null>(null)

  const available = useMemo(
    () => favorites.filter((favorite) => !removedIds.includes(favorite._id)),
    [favorites, removedIds]
  )

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase()

    return available.filter((favorite) => {
      if (!query) {
        return true
      }

      return [
        favorite.product?.name,
        favorite.product?.category,
        favorite.product?.location,
      ]
        .map((value) => String(value ?? "").toLowerCase())
        .some((value) => value.includes(query))
    })
  }, [available, search])

  async function handleRemove(favorite: Favorite) {
    const productId = favorite.productId
    const productName = favorite.product?.name || "this item"

    if (!productId || busyId) {
      return
    }

    setBusyId(favorite._id)

    try {
      await setFavoriteAction(productId, false)
      setRemovedIds((current) =>
        current.includes(favorite._id) ? current : [...current, favorite._id]
      )
      showToast(`Removed ${productName} from your favorites.`)
      router.refresh()
    } catch (removeError) {
      showToast(
        removeError instanceof Error
          ? removeError.message
          : "Could not remove this favorite. Please try again."
      )
    } finally {
      setBusyId(null)
    }
  }

  return (
    <>
      <DashboardCard>
        <div className="relative max-w-md">
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-muted"
          />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search favorites"
            aria-label="Search favorites"
            className="h-12 rounded-full border-line bg-cream pr-4 pl-10 text-sm"
          />
        </div>

        {error ? (
          <div className="mt-4 rounded-2xl bg-[#fdf1dc] px-5 py-4 text-sm font-semibold text-[#9a5a06]">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => router.refresh()}
              className="mt-3 rounded-full bg-brand px-5 py-2 text-xs font-extrabold text-white transition hover:bg-brand-dark"
            >
              Try again
            </button>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[760px] border-separate border-spacing-0 text-left text-sm">
              <thead>
                <tr>
                  {HEADINGS.map((heading) => (
                    <th
                      key={heading}
                      className="bg-brand-soft px-5 py-4 text-xs font-extrabold text-ink-muted first:rounded-l-2xl last:rounded-r-2xl"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="[&>tr:last-child>td]:border-b-0">
                {available.length === 0 ? (
                  <TableMessage>
                    No favorites yet.{" "}
                    <Link
                      href="/browse-products"
                      className="font-extrabold text-brand underline"
                    >
                      Browse equipment
                    </Link>{" "}
                    to save items you like.
                  </TableMessage>
                ) : rows.length === 0 ? (
                  <TableMessage>
                    No favorites match your search.
                  </TableMessage>
                ) : (
                  rows.map((favorite) => {
                    const product = favorite.product
                    const productId = favorite.productId

                    return (
                      <tr
                        key={favorite._id}
                        className="transition hover:bg-brand-soft/30"
                      >
                        <td className="border-b border-line px-5 py-4">
                          <span className="flex min-w-48 items-center gap-3">
                            {product?.image ? (
                              <Image
                                src={product.image}
                                alt={product.name || "Equipment image"}
                                width={48}
                                height={48}
                                unoptimized
                                className="size-12 shrink-0 rounded-xl bg-brand-soft object-cover"
                              />
                            ) : (
                              <span
                                aria-hidden="true"
                                className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-soft text-sm font-extrabold text-brand"
                              >
                                {initials(product?.name || "?")}
                              </span>
                            )}
                            <span>
                              <b className="block font-bold text-ink">
                                {product?.name || "Listing unavailable"}
                              </b>
                              {!product ? (
                                <span className="text-xs text-ink-muted">
                                  This listing was removed.
                                </span>
                              ) : null}
                            </span>
                          </span>
                        </td>

                        <td className="border-b border-line px-5 py-4 text-ink">
                          {product?.category || "N/A"}
                        </td>

                        <td className="border-b border-line px-5 py-4 font-bold text-ink">
                          {product
                            ? `${formatPrice(product.price)} / ${
                                product.rentalType === "Weekly"
                                  ? "week"
                                  : product.rentalType === "Monthly"
                                    ? "month"
                                    : "day"
                              }`
                            : "N/A"}
                        </td>

                        <td className="border-b border-line px-5 py-4 text-ink">
                          {product?.location || "N/A"}
                        </td>

                        <td className="border-b border-line px-5 py-4">
                          <span className="flex items-center gap-2">
                            <IconButton
                              onClick={() =>
                                router.push(`/browse-products/${productId}`)
                              }
                              disabled={!product || !productId}
                              aria-label={`View ${
                                product?.name || "favorite equipment"
                              }`}
                              className="disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <Eye size={16} />
                            </IconButton>

                            <IconButton
                              danger
                              onClick={() => handleRemove(favorite)}
                              disabled={busyId === favorite._id}
                              aria-label={`Remove ${
                                product?.name || "equipment"
                              } from favorites`}
                              className="disabled:cursor-wait disabled:opacity-50"
                            >
                              <HeartOff size={16} />
                            </IconButton>
                          </span>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </DashboardCard>

      <DashboardFooter onSocialClick={showToast} />
    </>
  )
}
