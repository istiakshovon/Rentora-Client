import type { Metadata, Viewport } from "next"
import { Plus_Jakarta_Sans } from "next/font/google"

import "./globals.css"
import { RentoraProvider } from "@/components/rentora-provider"
import { Toast } from "@/components/toast"
import { Toaster } from "@/components/ui/toast"

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
})

export const metadata: Metadata = {
  title: "Rentora BD — Rent Anything in Bangladesh",
  description:
    "Rentora BD: rent cameras, laptops, tools, camping gear and more across Bangladesh.",
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#176331",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={jakarta.variable} data-scroll-behavior="smooth">
      <body className="antialiased">
        <RentoraProvider>
          {children}
           <Toaster />
          <Toast />
        </RentoraProvider>
      </body>
    </html>
  )
}
