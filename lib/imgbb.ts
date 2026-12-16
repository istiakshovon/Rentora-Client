/**
 * Upload an image file through our API route and return its hosted ImgBB URL.
 * Keeping the upload server-side avoids exposing the API key in the browser.
 */
export async function uploadImageToImgbb(file: File): Promise<string> {
  const formData = new FormData()
  formData.append("image", file)

  const response = await fetch("/api/imgbb", {
    method: "POST",
    body: formData,
  })

  const data = (await response.json().catch(() => null)) as {
    url?: string
    message?: string
  } | null

  if (!response.ok || !data?.url) {
    throw new Error(
      data?.message || "Could not upload the image. Please try again."
    )
  }

  return data.url
}
