"use server"

import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { API_BASE_URL } from "@/lib/api/config"
import { auth } from "@/lib/auth"
import { normalizeRole } from "@/lib/users"

export const getSession = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  })
  return session
}

/**
 * Return a signed JWT for the current user. Better Auth's session token is
 * exchanged once per backend request; if the backend has not been updated yet
 * (or temporarily fails), the session token is kept as a safe fallback.
 */
export const getToken = async () => {
  const session = await getSession()
  const sessionToken = session?.session?.token

  if (!session || !sessionToken) {
    redirect("/sign-in")
  }

  try {
    const res = await fetch(`${API_BASE_URL}/auth/token`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${sessionToken}`,
      },
      cache: "no-store",
    })

    if (res.ok) {
      const data = (await res.json().catch(() => null)) as {
        token?: unknown
      } | null

      if (typeof data?.token === "string" && data.token) {
        return data.token
      }
    }
  } catch {
    // Fall back to the Better Auth session token below.
  }

  return sessionToken
}

export const authFetch = async (api: string) => {
  const token = await getToken()
  const res = await fetch(api, {
    headers: {
      authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  })
  return res
}

export const protectedMutation = async (
  api: string,
  method: string,
  body?: unknown
) => {
  const token = await getToken()
  const res = await fetch(api, {
    method: method,
    headers: {
      authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  return res
}

export const requireRole = async (role: string) => {
  const session = await getSession()

  if (!session?.user) {
    redirect("/sign-in")
  }

  const userRole = normalizeRole(session.user.role)
  const requiredRole = normalizeRole(role)

  if (userRole !== requiredRole) {
    redirect("/unauthorized")
  }

  return session
}
