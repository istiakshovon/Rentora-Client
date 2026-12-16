/** Upload an image to ImgBB from the server so the API key stays private. */
export async function POST(request: Request) {
  const apiKey =
    process.env.IMGBB_API_KEY ?? process.env.NEXT_PUBLIC_IMGBB_API_KEY

  if (!apiKey) {
    return Response.json(
      {
        message:
          "Image upload is not configured. Add IMGBB_API_KEY to .env and restart the dev server, or paste a direct image URL.",
      },
      { status: 500 }
    )
  }

  try {
    const incoming = await request.formData()
    const image = incoming.get("image")

    if (!(image instanceof File) || image.size === 0) {
      return Response.json(
        { message: "Please choose an image file to upload." },
        { status: 400 }
      )
    }

    const formData = new FormData()
    formData.append("image", image)

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        body: formData,
        cache: "no-store",
      }
    )

    const data = (await response.json().catch(() => null)) as {
      success?: boolean
      data?: { url?: string; display_url?: string }
      error?: { message?: string }
    } | null

    if (!response.ok || !data?.success) {
      return Response.json(
        {
          message:
            data?.error?.message ||
            "Could not upload the image. Please try again.",
        },
        { status: 502 }
      )
    }

    const url = data.data?.url || data.data?.display_url

    if (!url) {
      return Response.json(
        { message: "Image upload did not return a URL." },
        { status: 502 }
      )
    }

    return Response.json({ url })
  } catch (error) {
    console.error("ImgBB upload failed:", error)
    return Response.json(
      { message: "Could not upload the image. Please try again." },
      { status: 500 }
    )
  }
}
