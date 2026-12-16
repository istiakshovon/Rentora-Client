"use client"

import Image from "next/image"
import { useState } from "react"

type UserAvatarProps = {
  name?: string | null
  image?: string | null
  className?: string
}

/** Circular profile photo with an initials fallback when no valid image exists. */
export function UserAvatar({
  name,
  image,
  className = "size-10 text-sm",
}: UserAvatarProps) {
  const [failedImage, setFailedImage] = useState<string | null>(null)
  const src = image?.trim() || ""
  const initial = (name?.trim().charAt(0) || "?").toUpperCase()
  const showImage = Boolean(src) && failedImage !== src

  return (
    <span
      className={`grid shrink-0 place-items-center overflow-hidden rounded-full bg-brand-tint font-extrabold text-brand ${className}`}
    >
      {showImage ? (
        <Image
          src={src}
          alt={name ? `${name} profile photo` : "Profile photo"}
          width={96}
          height={96}
          unoptimized
          onError={() => setFailedImage(src)}
          className="h-full w-full object-cover"
        />
      ) : (
        initial
      )}
    </span>
  )
}
