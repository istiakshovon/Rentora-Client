"use client"

import Image from "next/image"
import { useState, type ChangeEvent, type FormEvent } from "react"

import { useRentora } from "@/components/rentora-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useSession } from "@/lib/auth-client"

const CATEGORIES = [
  "Cameras",
  "Electronics",
  "Tools",
  "Camping",
  "Sports",
  "Vehicles",
  "Event Gear",
]

const RENTAL_TYPES = ["Daily", "Weekly", "Monthly"]
const CONDITIONS = ["New", "Like new", "Good", "Fair"]

const FIELD =
  "h-12 rounded-xl border border-line bg-cream px-4 text-sm font-medium text-ink outline-none placeholder:text-ink-muted focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/15"
const LABEL = "grid gap-2 text-sm font-bold text-ink"

export default function AddProductPage() {
  const { showToast } = useRentora()
  const { data: session } = useSession()
  const [preview, setPreview] = useState<string | null>(null)

  const ownerName = session?.user?.name ?? "Not signed in"
  const ownerEmail = session?.user?.email ?? ""
  const ownerInfo = ownerEmail ? `${ownerName}, ${ownerEmail}` : ownerName

  function handleImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    setPreview(file ? URL.createObjectURL(file) : null)
  }

  // FormData + Object.fromEntries keeps data collection to two lines.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    const equipment = Object.fromEntries(formData.entries())

    console.log("New equipment:", equipment)
    showToast("Submitted for approval.")
  }

  return (
    <div className="mx-auto max-w-[1300px]">
      <h1 className="text-3xl font-extrabold tracking-tight text-ink">Add equipment</h1>
      <p className="mt-1 text-sm text-ink-muted">
        List new gear for rent. It goes live after admin approval.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-5 rounded-[28px] border border-line bg-white p-5 shadow-[0_1px_2px_rgba(23,99,49,.05),0_10px_28px_-14px_rgba(23,99,49,.18)] md:p-7"
      >
        <div className="grid gap-x-6 gap-y-5 md:grid-cols-2">
          <label className={LABEL}>
            Equipment name
            <Input
              name="name"
              required
              placeholder="e.g. Canon EOS R50"
              className={FIELD}
            />
          </label>

          <label className={LABEL}>
            Category
            <select name="category" defaultValue="Cameras" className={FIELD}>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <label className={LABEL}>
            Brand
            <Input name="brand" placeholder="e.g. Canon" className={FIELD} />
          </label>

          <label className={LABEL}>
            Model
            <Input name="model" placeholder="e.g. EOS R50" className={FIELD} />
          </label>

          <label className={LABEL}>
            Location
            <Input name="location" placeholder="e.g. Dhaka" className={FIELD} />
          </label>

          <label className={LABEL}>
            Rental price (৳)
            <Input
              name="price"
              type="number"
              min={1}
              required
              placeholder="800"
              className={FIELD}
            />
          </label>

          <label className={LABEL}>
            Rental type
            <select name="rentalType" defaultValue="Daily" className={FIELD}>
              {RENTAL_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>

          <label className={LABEL}>
            Available quantity
            <Input
              name="quantity"
              type="number"
              min={1}
              required
              placeholder="1"
              className={FIELD}
            />
          </label>

          <label className={LABEL}>
            Equipment condition
            <select name="condition" defaultValue="Good" className={FIELD}>
              {CONDITIONS.map((condition) => (
                <option key={condition} value={condition}>
                  {condition}
                </option>
              ))}
            </select>
          </label>

          <label className={`${LABEL} md:col-span-2`}>
            Description
            <textarea
              name="description"
              placeholder="Describe your equipment"
              className={`${FIELD} h-auto min-h-32 resize-y py-3`}
            />
          </label>

          <label className={`${LABEL} md:col-span-2`}>
            Rental terms and conditions
            <textarea
              name="rentalTerms"
              placeholder="Add the rules renters should follow"
              className={`${FIELD} h-auto min-h-32 resize-y py-3`}
            />
          </label>

          <div className="grid gap-2 md:col-span-2">
            <span className="text-sm font-bold text-ink">Equipment image</span>

            {preview ? (
              <Image
                src={preview}
                alt="Equipment preview"
                width={64}
                height={64}
                unoptimized
                className="size-16 rounded-2xl object-cover"
              />
            ) : (
              <span className="block size-16 rounded-2xl bg-brand-soft" />
            )}

            <Input
              name="image"
              type="file"
              accept="image/*"
              onChange={handleImage}
              className={`${FIELD} h-auto cursor-pointer py-2.5 file:mr-3 file:rounded-full file:border-0 file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-brand`}
            />

            <p className="text-xs font-semibold text-ink-muted">
              Uploaded to imgbb. The returned image URL is saved with the equipment.
            </p>
          </div>

          <label className={LABEL}>
            Status
            <Input name="status" value="Pending" readOnly className={FIELD} />
          </label>

          <label className={LABEL}>
            Owner information
            <Input
              name="owner"
              value={ownerInfo}
              readOnly
              className={FIELD}
            />
          </label>
        </div>

        <Button
          type="submit"
          className="mt-6 h-12 rounded-full bg-brand px-7 text-sm font-extrabold text-white hover:bg-brand-dark"
        >
          Submit for approval
        </Button>
      </form>
    </div>
  )
}
