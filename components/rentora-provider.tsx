"use client"

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react"

import { authClient } from "@/lib/auth-client"
import { PRODUCT_BY_ID } from "@/lib/data"
import { readStorage, writeStorage } from "@/lib/storage"
import type { AuthResult, CartItem, CartLine, Role, User } from "@/lib/types"
import { normalizeRole } from "@/lib/users"

type RentoraContextValue = {
  user: User | null
  cart: CartItem[]
  cartLines: CartLine[]
  cartCount: number
  cartTotal: number
  cartOpen: boolean
  favorites: string[]
  toast: string | null
  showToast: (message: string) => void
  addToCart: (productId: string) => void
  setRentalDays: (productId: string, days: number) => void
  removeFromCart: (productId: string) => void
  clearCart: () => void
  toggleFavorite: (productId: string) => void
  openCart: () => void
  closeCart: () => void
  signIn: (email: string, password: string) => Promise<AuthResult>
  signUp: (
    name: string,
    email: string,
    password: string,
    role: Role,
    image?: string,
  ) => Promise<AuthResult>
  signOut: () => Promise<void>
  refreshUser: () => Promise<void>
}

const RentoraContext = createContext<RentoraContextValue | null>(null)

type SessionUserLike = {
  name: string
  email: string
  role?: unknown
  image?: string | null
}

/** Build the navbar/profile user from a Better Auth session user. */
function toAppUser(sessionUser: SessionUserLike, savedUser?: User | null): User {
  const savedMatches = savedUser?.email === sessionUser.email

  return {
    name: sessionUser.name,
    email: sessionUser.email,
    image:
      sessionUser.image || (savedMatches ? savedUser?.image : undefined) || undefined,
    role: normalizeRole(
      sessionUser.role ?? (savedMatches ? savedUser?.role : undefined),
    ),
  }
}

/** Turn better-auth error text into short, friendly messages. */
function authErrorMessage(message?: string) {
  if (!message) {
    return "Something went wrong. Please try again."
  }

  if (/already exists/i.test(message)) {
    return "An account with this email already exists. Please sign in."
  }

  if (/invalid|incorrect/i.test(message)) {
    return "Incorrect email or password."
  }

  return message
}

export function RentoraProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [cart, setCart] = useState<CartItem[]>([])
  const [favorites, setFavorites] = useState<string[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [hasLoaded, setHasLoaded] = useState(false)

  // Load saved data and the better-auth session once we are in the browser.
  // We load after mount so the server HTML and the first client render match.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setCart(readStorage<CartItem[]>("rentora:cart", []))
    setFavorites(readStorage<string[]>("rentora:favorites", []))
    setHasLoaded(true)

    let isActive = true

    authClient
      .getSession()
      .then(({ data }) => {
        if (!isActive) {
          return
        }

        const sessionUser = data?.user

        if (!sessionUser) {
          setUser(null)
          return
        }

        const savedUser = readStorage<User | null>("rentora:user", null)
        setUser(toAppUser(sessionUser, savedUser))
      })
      .catch(() => {
        // The auth API may be unavailable locally, so stay signed out.
      })

    return () => {
      isActive = false
    }
  }, [])
  /* eslint-enable react-hooks/set-state-in-effect */

  // Save changes only after the first load, so we never overwrite saved data.
  useEffect(() => {
    if (hasLoaded) {
      writeStorage("rentora:user", user)
    }
  }, [user, hasLoaded])

  useEffect(() => {
    if (hasLoaded) {
      writeStorage("rentora:cart", cart)
    }
  }, [cart, hasLoaded])

  useEffect(() => {
    if (hasLoaded) {
      writeStorage("rentora:favorites", favorites)
    }
  }, [favorites, hasLoaded])

  // Hide the toast automatically after a short delay.
  useEffect(() => {
    if (!toast) {
      return
    }

    const timer = window.setTimeout(() => setToast(null), 3200)
    return () => window.clearTimeout(timer)
  }, [toast])

  const cartLines: CartLine[] = cart
    .filter((item) => PRODUCT_BY_ID[item.id])
    .map((item) => ({
      product: PRODUCT_BY_ID[item.id],
      days: item.days,
    }))

  const cartTotal = cartLines.reduce(
    (total, line) => total + line.product.price * line.days,
    0,
  )

  function showToast(message: string) {
    setToast(message)
  }

  function addToCart(productId: string) {
    const product = PRODUCT_BY_ID[productId]

    if (!product) {
      return
    }

    setCart((currentCart) => {
      const alreadyAdded = currentCart.some((item) => item.id === productId)

      if (alreadyAdded) {
        return currentCart.map((item) =>
          item.id === productId
            ? { ...item, days: Math.min(30, item.days + 1) }
            : item,
        )
      }

      return [...currentCart, { id: productId, days: 1 }]
    })

    showToast(`Added “${product.name}” to your rental cart.`)
  }

  function setRentalDays(productId: string, days: number) {
    setCart((currentCart) =>
      currentCart.map((item) =>
        item.id === productId
          ? { ...item, days: Math.max(1, Math.min(30, days)) }
          : item,
      ),
    )
  }

  function removeFromCart(productId: string) {
    setCart((currentCart) =>
      currentCart.filter((item) => item.id !== productId),
    )
  }

  function clearCart() {
    setCart([])
  }

  function toggleFavorite(productId: string) {
    setFavorites((currentFavorites) =>
      currentFavorites.includes(productId)
        ? currentFavorites.filter((id) => id !== productId)
        : [...currentFavorites, productId],
    )
  }

  async function signIn(email: string, password: string): Promise<AuthResult> {
    const { data, error } = await authClient.signIn.email({ email, password })

    if (error) {
      return { ok: false, message: authErrorMessage(error.message) }
    }

    const sessionUser = data?.user
    const savedUser = readStorage<User | null>("rentora:user", null)
    const nextEmail = sessionUser?.email ?? email
    const savedMatches = savedUser?.email === nextEmail

    const nextUser: User = {
      name: sessionUser?.name ?? email.split("@")[0],
      email: nextEmail,
      image:
        sessionUser?.image || (savedMatches ? savedUser?.image : undefined) || undefined,
      role: normalizeRole(
        sessionUser?.role ?? (savedMatches ? savedUser?.role : undefined),
      ),
    }

    setUser(nextUser)

    return {
      ok: true,
      message: `Welcome back, ${nextUser.name}!`,
      user: nextUser,
    }
  }

  async function signUp(
    name: string,
    email: string,
    password: string,
    role: Role,
    image = "",
  ): Promise<AuthResult> {
    const { data, error } = await authClient.signUp.email({
      name,
      email,
      password,
      role,
      ...(image ? { image } : {}),
    })

    if (error) {
      return { ok: false, message: authErrorMessage(error.message) }
    }

    const nextUser: User = {
      name: data?.user.name ?? name,
      email: data?.user.email ?? email,
      image: data?.user.image || image || undefined,
      role: normalizeRole(data?.user.role ?? role),
    }
    setUser(nextUser)

    return {
      ok: true,
      message: `Account created for ${nextUser.name}! Welcome to Rentora BD.`,
      user: nextUser,
    }
  }

  async function signOut() {
    await authClient.signOut()
    setUser(null)
    showToast("Signed out.")
  }

  async function refreshUser() {
    try {
      const { data } = await authClient.getSession()
      const sessionUser = data?.user

      if (!sessionUser) {
        setUser(null)
        return
      }

      const savedUser = readStorage<User | null>("rentora:user", null)
      setUser(toAppUser(sessionUser, savedUser))
    } catch {
      // Keep the current user state if the session refresh fails.
    }
  }

  return (
    <RentoraContext.Provider
      value={{
        user,
        cart,
        cartLines,
        cartCount: cart.length,
        cartTotal,
        cartOpen,
        favorites,
        toast,
        showToast,
        addToCart,
        setRentalDays,
        removeFromCart,
        clearCart,
        toggleFavorite,
        openCart: () => setCartOpen(true),
        closeCart: () => setCartOpen(false),
        signIn,
        signUp,
        signOut,
        refreshUser,
      }}
    >
      {children}
    </RentoraContext.Provider>
  )
}

/** Read the shared Rentora state from any client component. */
export function useRentora() {
  const context = useContext(RentoraContext)

  if (!context) {
    throw new Error("useRentora must be used inside RentoraProvider")
  }

  return context
}
