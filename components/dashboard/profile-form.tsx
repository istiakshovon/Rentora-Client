"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { useState, type ChangeEvent, type FormEvent } from "react"
import { Mail, MapPin, Phone, Upload, User } from "lucide-react"

import { DashboardCard } from "@/components/dashboard/dashboard-card"
import { FormField, dashboardFieldClass } from "@/components/dashboard/form-field"
import { PageHeader } from "@/components/dashboard/page-header"
import { useRentora } from "@/components/rentora-provider"
import { Input } from "@/components/ui/input"
import { authClient } from "@/lib/auth-client"
import { uploadImageToImgbb } from "@/lib/imgbb"

export type ProfileUserData = {
  id: string
  name: string
  email: string
  image?: string | null
  phone?: string | null
  address?: string | null
  role: string
}

export function ProfileForm({ initialUser }: { initialUser: ProfileUserData }) {
  const router = useRouter()
  const { refreshUser, showToast } = useRentora()
  const [name, setName] = useState(initialUser.name ?? "")
  const [image, setImage] = useState(initialUser.image ?? "")
  const [phone, setPhone] = useState(initialUser.phone ?? "")
  const [address, setAddress] = useState(initialUser.address ?? "")
  const [isSaving, setIsSaving] = useState(false)
  const [isUploading, setIsUploading] = useState(false)

  async function handlePhotoUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""

    if (!file) {
      return
    }

    setIsUploading(true)

    try {
      const url = await uploadImageToImgbb(file)
      setImage(url)
      showToast("Profile image uploaded.")
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : "Could not upload the image. Please try again."
      )
    } finally {
      setIsUploading(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!name.trim()) {
      showToast("Please enter your full name.")
      return
    }

    setIsSaving(true)

    try {
      const { error } = await authClient.updateUser({
        name: name.trim(),
        image: image.trim(),
        phone: phone.trim(),
        address: address.trim(),
      })

      if (error) {
        showToast(error.message || "Could not update your profile.")
        return
      }

      await refreshUser()
      showToast("Profile updated successfully.")
      router.refresh()
    } catch {
      showToast("Could not update your profile. Please try again.")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-[1000px]">
      <PageHeader
        title="My Profile"
        subtitle="Update your personal information and profile photo."
      />

      <div className="grid gap-5 lg:grid-cols-[290px_1fr]">
        <DashboardCard className="h-fit">
          <div className="flex flex-col items-center text-center">
            {image ? (
              <Image
                src={image}
                alt={`${name || "User"} profile photo`}
                width={112}
                height={112}
                unoptimized
                className="size-28 rounded-full border-4 border-brand-soft object-cover"
              />
            ) : (
              <span className="grid size-28 place-items-center rounded-full bg-brand-tint text-4xl font-black text-brand">
                {(name || initialUser.email || "?").charAt(0).toUpperCase()}
              </span>
            )}

            <h2 className="mt-4 text-lg font-extrabold text-ink">
              {name || "Your name"}
            </h2>
            <p className="mt-0.5 break-all text-xs font-semibold text-ink-muted">
              {initialUser.email}
            </p>
            <span className="mt-3 rounded-full bg-brand-soft px-3 py-1 text-xs font-extrabold text-brand">
              {initialUser.role}
            </span>
          </div>

          <div className="mt-6 grid gap-2 border-t border-line pt-5">
            <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-brand px-4 py-2.5 text-xs font-extrabold text-brand transition hover:bg-brand-soft">
              <Upload size={14} />
              {isUploading ? "Uploading to imgbb…" : "Upload photo to imgbb"}
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                disabled={isUploading}
                className="sr-only"
              />
            </label>
            <p className="text-center text-[11px] leading-4 text-ink-muted">
              Or paste a direct image URL in the form.
            </p>
          </div>
        </DashboardCard>

        <DashboardCard>
          <form onSubmit={handleSubmit} className="grid gap-5">
            <FormField label="Full name">
              <div className="relative">
                <User
                  size={16}
                  className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-muted"
                />
                <Input
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Your full name"
                  className={`${dashboardFieldClass} pl-10`}
                />
              </div>
            </FormField>

            <FormField label="Email address">
              <div className="relative">
                <Mail
                  size={16}
                  className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-muted"
                />
                <Input
                  value={initialUser.email}
                  readOnly
                  aria-readonly="true"
                  className={`${dashboardFieldClass} cursor-not-allowed bg-[#f2f3ed] pl-10 text-ink-muted`}
                />
              </div>
            </FormField>

            <FormField label="Profile image URL">
              <Input
                type="url"
                value={image}
                onChange={(event) => setImage(event.target.value)}
                placeholder="https://example.com/photo.jpg"
                className={dashboardFieldClass}
              />
            </FormField>

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Phone number">
                <div className="relative">
                  <Phone
                    size={16}
                    className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-muted"
                  />
                  <Input
                    type="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="01712345678"
                    className={`${dashboardFieldClass} pl-10`}
                  />
                </div>
              </FormField>

              <FormField label="Address">
                <div className="relative">
                  <MapPin
                    size={16}
                    className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-muted"
                  />
                  <Input
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    placeholder="House, road, city"
                    className={`${dashboardFieldClass} pl-10`}
                  />
                </div>
              </FormField>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSaving || isUploading}
                className="rounded-full bg-brand px-7 py-3 text-sm font-extrabold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? "Saving changes…" : "Save changes"}
              </button>
            </div>
          </form>
        </DashboardCard>
      </div>
    </div>
  )
}
