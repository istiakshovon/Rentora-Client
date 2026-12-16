
"use client"

import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { ChevronDown, Menu, Search, ShoppingCart, X } from "lucide-react"

import { RentoraLogo } from "@/components/rentora-logo"
import { useRentora } from "@/components/rentora-provider"
import { UserAvatar } from "@/components/user-avatar"
import { NAV_LINKS } from "@/lib/data"
import { scrollToSection } from "@/lib/format"

type NavbarProps = {
  search: string
  onSearch: (value: string) => void
}

export function Navbar({ search, onSearch }: NavbarProps) {
  const router = useRouter()
  const pathname = usePathname()

  const { user, cartCount, openCart, signOut } = useRentora()

  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  function submitSearch() {
    setMenuOpen(false)
    const query = search.trim()
    router.push(
      query ? `/browse-products?name=${encodeURIComponent(query)}` : "/browse-products"
    )
  }

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 8)
    }

    handleScroll()
    window.addEventListener("scroll", handleScroll, { passive: true })

    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Navigation handler
  function jumpTo(id: string) {
    setMenuOpen(false)

    // Browse is a separate page
    if (id === "browse-products") {
      router.push("/browse-products")
      return
    }

    // Home navigation
    if (id === "home") {
      router.push("/")
      return
    }

    // If currently on another page, navigate to homepage section
    if (pathname !== "/") {
      router.push(`/#${id}`)
      return
    }

    // If already on homepage, scroll to section
    scrollToSection(id)
  }

  return (
    <header
      className={`sticky top-0 z-40 border-b border-line bg-cream/90 backdrop-blur-xl transition-shadow ${
        scrolled ? "shadow-[0_6px_24px_rgba(24,35,27,0.07)]" : ""
      }`}
    >
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 md:px-10">

        {/* Logo */}
        <button onClick={() => jumpTo("home")} aria-label="Rentora BD home">
          <RentoraLogo />
        </button>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-8 text-sm font-semibold text-[#4d594f] lg:flex">
          {NAV_LINKS.map((link) => (
            <button
              key={link.id}
              onClick={() => jumpTo(link.id)}
              className="flex items-center gap-1 transition hover:text-brand"
            >
              {link.label}
              {link.label === "Categories" && (
                <ChevronDown size={14} />
              )}
            </button>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 md:flex">

          {/* Search */}
          <label className="flex w-[245px] items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-[#899188] focus-within:border-brand">
            <Search size={17} />
            <input
              value={search}
              onChange={(event) => onSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  submitSearch()
                }
              }}
              placeholder="Search for items..."
              aria-label="Search for items"
              className="w-full bg-transparent text-sm text-[#26372a] outline-none"
            />
          </label>

          {/* Cart */}
          <button
            onClick={openCart}
            aria-label="Open cart"
            className="relative rounded-full border border-line bg-white p-3 hover:bg-[#edf4e9]"
          >
            <ShoppingCart size={19} />
            <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-brand text-center text-[10px] leading-4 font-bold text-white">
              {cartCount}
            </span>
          </button>

          {/* User Actions */}
          {user ? (
            <div className="flex items-center gap-2">
              <span title={`${user.name} (${user.role})`}>
                <UserAvatar
                  name={user.name}
                  image={user.image}
                  className="h-10 w-10 text-sm"
                />
              </span>

              <span className="rounded-full bg-brand-soft px-2.5 py-1 text-[11px] font-bold text-brand">
                {user.role}
              </span>

              <Link
                href={`/dashboard/${user.role.toLowerCase()}`}
                className="rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-dark"
              >
                Dashboard
              </Link>

              <button
                onClick={signOut}
                className="rounded-full border border-brand px-5 py-2.5 text-sm font-bold text-brand hover:bg-brand-soft"
              >
                Sign out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/sign-in"
                onClick={() => setMenuOpen(false)}
                className="rounded-full border border-brand px-5 py-2.5 text-sm font-bold text-brand transition hover:bg-brand-soft"
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                onClick={() => setMenuOpen(false)}
                className="rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-dark"
              >
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className="rounded-xl border border-line p-2 lg:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="flex flex-col gap-4 border-t border-line bg-cream px-6 py-5 font-semibold lg:hidden">

          {NAV_LINKS.map((link) => (
            <button
              key={link.id}
              className="text-left"
              onClick={() => jumpTo(link.id)}
            >
              {link.label}
            </button>
          ))}

          {/* Mobile Cart */}
          <button
            onClick={() => {
              setMenuOpen(false)
              openCart()
            }}
            className="rounded-full border border-line bg-white px-5 py-3"
          >
            Cart ({cartCount})
          </button>

          {/* Mobile User Actions */}
          {user ? (
            <>
              <Link
                href={`/dashboard/${user.role.toLowerCase()}`}
                onClick={() => setMenuOpen(false)}
                className="rounded-full bg-brand px-5 py-3 text-center text-white transition hover:bg-brand-dark"
              >
                Dashboard
              </Link>

              <button
                onClick={() => {
                  setMenuOpen(false)
                  signOut()
                }}
                className="flex items-center justify-center gap-2 rounded-full border border-brand px-5 py-2.5 text-brand"
              >
                <UserAvatar
                  name={user.name}
                  image={user.image}
                  className="size-7 text-xs"
                />
                Sign out ({user.name} · {user.role})
              </button>
            </>
          ) : (
            <>
              <Link
                href="/sign-in"
                onClick={() => setMenuOpen(false)}
                className="rounded-full bg-brand px-5 py-3 text-center text-white"
              >
                Sign In
              </Link>

              <Link
                href="/sign-up"
                onClick={() => setMenuOpen(false)}
                className="rounded-full border border-brand px-5 py-3 text-center text-brand"
              >
                Create Account
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  )
}
