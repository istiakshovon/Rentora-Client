"use client"

import { useState, type FormEvent } from "react"

import { RentoraLogo } from "@/components/rentora-logo"
import { FOOTER_COLUMNS } from "@/lib/data"
import { scrollToSection } from "@/lib/format"

type FooterProps = {
  onSubscribe: (email: string) => void
}

export function Footer({ onSubscribe }: FooterProps) {
  const [email, setEmail] = useState("")

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubscribe(email)
    setEmail("")
  }

  return (
    <footer id="footer" className="border-t border-line bg-[#f5f5ed]">
      <div className="mx-auto grid max-w-[1440px] gap-9 px-5 py-12 md:grid-cols-[2fr_1fr_1fr_1.4fr] md:px-10">
        <div>
          <RentoraLogo className="h-9 w-auto" />
          <p className="mt-4 max-w-xs text-sm leading-6 text-[#758071]">
            Rent what you need. Share what you have. A simpler way to access the
            things that make life better.
          </p>
        </div>

        {FOOTER_COLUMNS.map((column) => (
          <div key={column.title}>
            <h4 className="font-extrabold">{column.title}</h4>
            <div className="mt-4 flex flex-col items-start gap-3 text-sm text-[#758071]">
              {column.links.map((link) => (
                <button
                  key={link.label}
                  onClick={() => scrollToSection(link.id)}
                  className="hover:text-brand"
                >
                  {link.label}
                </button>
              ))}
            </div>
          </div>
        ))}

        <div>
          <h4 className="font-extrabold">Stay in the loop</h4>
          <p className="mt-3 text-sm text-[#758071]">
            Get updates about new rentals and offers.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-4 flex rounded-full border border-[#e4e8dc] bg-white p-1"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Your email address"
              aria-label="Email address"
              className="min-w-0 flex-1 bg-transparent px-3 text-xs outline-none"
            />
            <button
              type="submit"
              className="rounded-full bg-brand px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-dark"
            >
              Join
            </button>
          </form>
        </div>
      </div>

      <div className="border-t border-[#e5e7dc] py-5 text-center text-xs text-[#929b8d]">
        © 2026 Rentora BD. All rights reserved.
      </div>
    </footer>
  )
}
