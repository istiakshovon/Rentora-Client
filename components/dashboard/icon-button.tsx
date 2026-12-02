"use client"

import type { ButtonHTMLAttributes } from "react"
import { cn } from "cn"

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  danger?: boolean
}

export function IconButton({
  danger = false,
  className,
  type = "button",
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "grid size-10 place-items-center rounded-full border border-line bg-white text-ink-muted transition",
        danger
          ? "hover:border-[#b42318] hover:text-[#b42318]"
          : "hover:border-brand hover:text-brand",
        className,
      )}
      {...props}
    />
  )
}
