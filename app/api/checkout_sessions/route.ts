import { headers } from "next/headers"
import { NextResponse } from "next/server"

import { API_BASE_URL } from "@/lib/api/config"
import { authFetch, getSession } from "@/lib/core/server"
import { stripe } from "@/lib/stripe"

type BookingPayload = {
  rentalId?: string
  equipmentId?: string
  equipmentName?: string
  rentalType?: string
  startDate?: string
  endDate?: string
  quantity?: number
  total?: number
}

type RentalRecord = {
  _id?: string
  userId?: string
  userEmail?: string
  productId?: string
  productName?: string
  rentalType?: string
  startDate?: string
  endDate?: string
  paymentStatus?: string
  status?: string
  total?: number | string
}

function normalizeOrigin(origin: string | null) {
  const fallback = process.env.BETTER_AUTH_URL || "http://localhost:3000"
  return (origin || fallback).replace(/\/$/, "")
}

export async function POST(request: Request) {
  try {
    const userSession = await getSession()

    if (!userSession?.user?.id) {
      return NextResponse.json(
        { error: "Please sign in before continuing to payment." },
        { status: 401 }
      )
    }

    const formData = await request.formData()
    const rawBooking = formData.get("booking")

    if (typeof rawBooking !== "string" || !rawBooking.trim()) {
      return NextResponse.json(
        { error: "Missing booking details. Please start the booking again." },
        { status: 400 }
      )
    }

    let booking: BookingPayload

    try {
      booking = JSON.parse(rawBooking) as BookingPayload
    } catch {
      return NextResponse.json(
        { error: "The booking details could not be read. Please try again." },
        { status: 400 }
      )
    }

    if (!booking.rentalId) {
      return NextResponse.json(
        {
          error:
            "Missing rental reference. Please start the booking from the equipment page again.",
        },
        { status: 400 }
      )
    }

    // Never trust the browser's total. Load the rental from the protected
    // backend endpoint and charge the amount stored for that booking.
    const rentalResponse = await authFetch(`${API_BASE_URL}/rentals`)

    if (!rentalResponse.ok) {
      return NextResponse.json(
        { error: "Could not verify your booking with the server." },
        { status: 502 }
      )
    }

    const rentalsPayload: unknown = await rentalResponse
      .json()
      .catch(() => null)
    const rentals = Array.isArray(rentalsPayload)
      ? (rentalsPayload as RentalRecord[])
      : []

    const rental = rentals.find(
      (item) => String(item._id ?? "") === String(booking.rentalId)
    )

    if (!rental) {
      return NextResponse.json(
        {
          error:
            "Booking not found or it does not belong to your account. Please start the booking again.",
        },
        { status: 404 }
      )
    }

    if (String(rental.userId ?? "") !== userSession.user.id) {
      return NextResponse.json(
        { error: "You are not allowed to pay for this booking." },
        { status: 403 }
      )
    }

    if (String(rental.paymentStatus ?? "").toLowerCase() === "paid") {
      return NextResponse.json(
        { error: "This booking has already been paid." },
        { status: 400 }
      )
    }

    const rentalStatus = String(rental.status ?? "").toLowerCase()

    if (rentalStatus === "cancelled" || rentalStatus === "rejected") {
      return NextResponse.json(
        { error: "This booking is no longer active." },
        { status: 400 }
      )
    }

    const amount = Number(rental.total)

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { error: "This booking has an invalid payment amount." },
        { status: 400 }
      )
    }

    const headersList = await headers()
    const origin = normalizeOrigin(headersList.get("origin"))
    const rentalId = String(rental._id ?? booking.rentalId)
    const equipmentId = String(
      rental.productId ?? booking.equipmentId ?? ""
    )
    const rentalType = rental.rentalType || booking.rentalType || "Daily"
    const startDate = rental.startDate || booking.startDate || ""
    const endDate = rental.endDate || booking.endDate || ""

    const checkoutSession = await stripe.checkout.sessions.create({
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: (process.env.STRIPE_CURRENCY || "bdt").toLowerCase(),
            unit_amount: Math.round(amount * 100),
            product_data: {
              name:
                rental.productName ||
                booking.equipmentName ||
                "Rentora equipment rental",
              description: `${rentalType} rental${
                startDate && endDate ? ` · ${startDate} to ${endDate}` : ""
              }`,
            },
          },
        },
      ],
      mode: "payment",
      customer_email:
        rental.userEmail || userSession.user.email || undefined,
      metadata: {
        userId: userSession.user.id,
        rentalId,
        equipmentId,
        amount: String(amount),
      },
      success_url: `${origin}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/payment?canceled=true`,
      integration_identifier: "rentora_checkout",
    })

    if (!checkoutSession.url) {
      return NextResponse.json(
        { error: "Stripe did not return a checkout URL." },
        { status: 502 }
      )
    }

    return NextResponse.redirect(checkoutSession.url, 303)
  } catch (error) {
    console.error("Failed to create checkout session:", error)
    const message =
      error instanceof Error ? error.message : "An unknown error occurred"

    return NextResponse.json({ error: message }, { status: 500 })
  }
}
