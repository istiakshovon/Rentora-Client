const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"

export type CheckoutVerifyResult = {
  success?: boolean
  message?: string
  alreadyRecorded?: boolean
}

/**
 * Ask the backend to verify a Stripe Checkout session and mark the rental as
 * paid. The backend call is idempotent, so refreshing the success page is safe.
 */
export const checkoutVerify = async (
  sessionId: string
): Promise<CheckoutVerifyResult> => {
  try {
    const response = await fetch(`${BASE_URL}/payments/checkout-verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ sessionId }),
      cache: "no-store",
    })

    const data = (await response.json().catch(() => null)) as
      | CheckoutVerifyResult
      | null

    if (!response.ok) {
      return {
        success: false,
        message:
          data?.message ||
          `Payment verification failed with status ${response.status}.`,
      }
    }

    return data ?? { success: false, message: "Invalid verification response." }
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Could not reach the payment verification server.",
    }
  }
}
