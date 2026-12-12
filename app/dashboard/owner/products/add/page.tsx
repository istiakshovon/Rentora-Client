"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { useState, type ChangeEvent, type FormEvent } from "react"

import { DashboardCard } from "@/components/dashboard/dashboard-card"
import {
  FormField,
  dashboardFieldClass,
} from "@/components/dashboard/form-field"
import { PageHeader } from "@/components/dashboard/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { createproducts } from "@/lib/actions/products"
import { useSession } from "@/lib/auth-client"
import {
  EQUIPMENT_CATEGORIES,
  EQUIPMENT_CONDITIONS,
  RENTAL_TYPES,
} from "@/lib/equipment"

export default function AddProductPage() {
  const router = useRouter()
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
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!session?.user.id) return

    const formData = new FormData(event.currentTarget)
    const equipment = {
      ...Object.fromEntries(formData.entries()),
      ownerid: session.user.id,
    }

    const result = await createproducts(equipment)

    if (result.insertedId) {
      toast.add({
        title: "Post created",
        description: "The post has been successfully created",
      })
      router.push("/dashboard/owner/products")
    }
  }

  return (
    <div className="mx-auto max-w-[1300px]">
      <PageHeader
        title="Add equipment"
        subtitle="List new gear for rent. It goes live after admin approval."
      />

      <DashboardCard className="p-5 md:p-7">
        <form onSubmit={handleSubmit}>
          <div className="grid gap-x-6 gap-y-5 md:grid-cols-2">
            <FormField label="Equipment name">
              <Input
                name="name"
                required
                placeholder="e.g. Canon EOS R50"
                className={dashboardFieldClass}
              />
            </FormField>

            <FormField label="Category">
              <select name="category" defaultValue="Cameras" className={dashboardFieldClass}>
                {EQUIPMENT_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Brand">
              <Input name="brand" placeholder="e.g. Canon" className={dashboardFieldClass} />
            </FormField>

            <FormField label="Model">
              <Input name="model" placeholder="e.g. EOS R50" className={dashboardFieldClass} />
            </FormField>

            <FormField label="Location">
              <Input name="location" placeholder="e.g. Dhaka" className={dashboardFieldClass} />
            </FormField>

            <FormField label="Rental price (৳)">
              <Input
                name="price"
                type="number"
                min={1}
                required
                placeholder="800"
                className={dashboardFieldClass}
              />
            </FormField>

            <FormField label="Rental type">
              <select name="rentalType" defaultValue="Daily" className={dashboardFieldClass}>
                {RENTAL_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Available quantity">
              <Input
                name="quantity"
                type="number"
                min={1}
                required
                placeholder="1"
                className={dashboardFieldClass}
              />
            </FormField>

            <FormField label="Equipment condition">
              <select name="condition" defaultValue="Good" className={dashboardFieldClass}>
                {EQUIPMENT_CONDITIONS.map((condition) => (
                  <option key={condition} value={condition}>
                    {condition}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Description" className="md:col-span-2">
              <textarea
                name="description"
                placeholder="Describe your equipment"
                className={`${dashboardFieldClass} h-auto min-h-32 resize-y py-3`}
              />
            </FormField>

            <FormField label="Rental terms and conditions" className="md:col-span-2">
              <textarea
                name="rentalTerms"
                placeholder="Add the rules renters should follow"
                className={`${dashboardFieldClass} h-auto min-h-32 resize-y py-3`}
              />
            </FormField>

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
                className={`${dashboardFieldClass} h-auto cursor-pointer py-2.5 file:mr-3 file:rounded-full file:border-0 file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-brand`}
              />

              <p className="text-xs font-semibold text-ink-muted">
                Uploaded to imgbb. The returned image URL is saved with the equipment.
              </p>
            </div>

            <FormField label="Status">
              <Input name="status" value="Pending" readOnly className={dashboardFieldClass} />
            </FormField>

            <FormField label="Owner information">
              <Input name="owner" value={ownerInfo} readOnly className={dashboardFieldClass} />
            </FormField>
          </div>

          <Button
            type="submit"
            className="mt-6 h-12 rounded-full bg-brand px-7 text-sm font-extrabold text-white hover:bg-brand-dark"
          >
            Submit for approval
          </Button>
        </form>
      </DashboardCard>
    </div>
  )
}