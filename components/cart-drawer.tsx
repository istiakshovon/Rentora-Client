"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"
import {
  ArrowRight,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  X,
} from "lucide-react"

import { ProductMedia } from "@/components/product-media"
import { useRentora } from "@/components/rentora-provider"
import { formatPrice, plural } from "@/lib/format"
import { getProductGradient } from "@/lib/product-style"

export function CartDrawer() {
  const router = useRouter()
  const {
    cartOpen,
    closeCart,
    cartLines,
    cartTotal,
    user,
    setRentalDays,
    removeFromCart,
    clearCart,
    showToast,
  } = useRentora()

  useEffect(() => {
    if (!cartOpen) {
      return
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeCart()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [cartOpen, closeCart])

  if (!cartOpen) {
    return null
  }

  const totalDays = cartLines.reduce((total, line) => total + line.days, 0)
  const stepperButton =
    "grid h-7 w-7 place-items-center rounded-full text-brand transition hover:bg-white disabled:opacity-30 disabled:hover:bg-transparent"

  function handleCheckout() {
    closeCart()

    if (!user) {
      showToast("Please sign in to request your booking.")
      router.push("/sign-in")
      return
    }

    clearCart()
    showToast("Booking request saved! (Demo only — no server is connected.)")
  }

  function browseRentals() {
    closeCart()
    document.getElementById("browse")?.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <div
      className="fade-in fixed inset-0 z-50 flex justify-end bg-ink/40 backdrop-blur-[2px]"
      onClick={closeCart}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Your rental cart"
        className="slide-in flex h-full w-full max-w-[440px] flex-col bg-cream shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line bg-white px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-soft text-brand">
              <ShoppingCart size={21} />
            </span>
            <div>
              <h3 className="text-lg leading-tight font-black">
                Your rental cart
              </h3>
              <p className="text-xs text-ink-muted">
                {cartLines.length > 0
                  ? plural(cartLines.length, "item")
                  : "No items yet"}
              </p>
            </div>
          </div>

          <button
            onClick={closeCart}
            aria-label="Close cart"
            className="grid h-10 w-10 place-items-center rounded-full border border-line text-ink-muted transition hover:bg-brand-soft hover:text-brand"
          >
            <X size={18} />
          </button>
        </div>

        {cartLines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span className="grid h-24 w-24 place-items-center rounded-full bg-brand-soft text-brand">
              <ShoppingCart size={38} strokeWidth={1.6} />
            </span>
            <h4 className="mt-6 text-lg font-extrabold">Your cart is empty</h4>
            <p className="mt-2 max-w-[260px] text-sm leading-6 text-ink-muted">
              Browse our rentals and tap the arrow on any item to add it here.
            </p>
            <button
              onClick={browseRentals}
              className="mt-6 rounded-full bg-brand px-7 py-3 text-sm font-bold text-white transition hover:bg-brand-dark"
            >
              Browse rentals
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-3 overflow-y-auto px-6 py-5">
              {cartLines.map((line) => (
                <div
                  key={line.product.id}
                  className="flex gap-4 rounded-2xl border border-line bg-white p-3.5 shadow-[0_2px_10px_rgba(40,55,35,0.04)]"
                >
                  <div
                    className="relative grid h-[88px] w-[88px] shrink-0 place-items-center overflow-hidden rounded-xl"
                    style={getProductGradient(line.product)}
                  >
                    <ProductMedia
                      product={line.product}
                      sizes="88px"
                      className="group-hover:scale-100"
                    />
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-extrabold">
                          {line.product.name}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-ink-muted">
                          <MapPin size={11} />
                          {line.product.location} ·{" "}
                          {formatPrice(line.product.price)} / day
                        </p>
                      </div>

                      <button
                        onClick={() => removeFromCart(line.product.id)}
                        aria-label={`Remove ${line.product.name}`}
                        className="rounded-full p-1.5 text-[#a0a99c] transition hover:bg-rose-50 hover:text-rose-500"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-line bg-cream p-0.5">
                        <button
                          disabled={line.days <= 1}
                          onClick={() =>
                            setRentalDays(line.product.id, line.days - 1)
                          }
                          aria-label="Fewer days"
                          className={stepperButton}
                        >
                          <Minus size={14} />
                        </button>
                        <span className="min-w-[56px] text-center text-xs font-bold">
                          {plural(line.days, "day")}
                        </span>
                        <button
                          disabled={line.days >= 30}
                          onClick={() =>
                            setRentalDays(line.product.id, line.days + 1)
                          }
                          aria-label="More days"
                          className={stepperButton}
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <span className="text-[15px] font-black">
                        {formatPrice(line.product.price * line.days)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              <button
                onClick={clearCart}
                className="text-xs font-semibold text-ink-muted underline-offset-2 hover:text-rose-500 hover:underline"
              >
                Clear cart
              </button>
            </div>

            <div className="space-y-3 border-t border-line bg-white px-6 py-5 shadow-[0_-8px_24px_rgba(40,55,35,0.05)]">
              <div className="flex justify-between text-sm text-ink-muted">
                <span>
                  Subtotal · {plural(cartLines.length, "item")},{" "}
                  {plural(totalDays, "rental day")}
                </span>
                <span className="font-semibold text-ink">
                  {formatPrice(cartTotal)}
                </span>
              </div>

              <div className="flex items-end justify-between border-t border-dashed border-line pt-3">
                <span className="text-sm font-bold">Estimated total</span>
                <span className="text-2xl font-black text-brand">
                  {formatPrice(cartTotal)}
                </span>
              </div>

              <button
                onClick={handleCheckout}
                className="w-full rounded-xl bg-brand py-4 text-sm font-extrabold text-white shadow-[0_7px_16px_rgba(23,99,49,.16)] transition hover:bg-brand-dark"
              >
                Request booking
                <ArrowRight size={16} className="ml-1 inline align-middle" />
              </button>

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-ink-muted">
                <ShieldCheck size={13} />
                No payment is taken now — this sends a booking request.
              </p>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
