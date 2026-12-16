"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, type ChangeEvent, type FormEvent } from "react"
import { Upload } from "lucide-react"

import { DashboardCard } from "@/components/dashboard/dashboard-card"
import {
  FormField,
  dashboardFieldClass,
} from "@/components/dashboard/form-field"
import { PageHeader } from "@/components/dashboard/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useRentora } from "@/components/rentora-provider"
import { createproducts, updateProduct } from "@/lib/actions/products"
import { useSession } from "@/lib/auth-client"
import {
  EQUIPMENT_CATEGORIES,
  EQUIPMENT_CONDITIONS,
  RENTAL_TYPES,
} from "@/lib/equipment"
import { uploadImageToImgbb } from "@/lib/imgbb"
import { formatPrice } from "@/lib/format"
import type {
  Equipment,
  EquipmentCondition,
  RentalType,
} from "@/lib/types"

type EquipmentFormProps = {
  mode: "create" | "edit"
  initialEquipment?: Equipment
  redirectTo?: string
}

type FormState = {
  name: string
  category: string
  brand: string
  model: string
  location: string
  price: string
  rentalType: RentalType
  quantity: string
  condition: EquipmentCondition
  description: string
  rentalTerms: string
  image: string
}

function buildInitialState(initial?: Equipment): FormState {
  return {
    name: initial?.name ?? "",
    category: initial?.category ?? EQUIPMENT_CATEGORIES[0],
    brand: initial?.brand ?? "",
    model: initial?.model ?? "",
    location: initial?.location ?? "",
    price: initial ? String(initial.price ?? "") : "",
    rentalType:
      initial?.rentalType === "Weekly" || initial?.rentalType === "Monthly"
        ? initial.rentalType
        : "Daily",
    quantity: initial ? String(initial.quantity ?? "1") : "1",
    condition: initial?.condition ?? "Good",
    description: initial?.description ?? "",
    rentalTerms: initial?.rentalTerms ?? "",
    image: initial?.image ?? "",
  }
}

export function EquipmentForm({
  mode,
  initialEquipment,
  redirectTo,
}: EquipmentFormProps) {
  const router = useRouter()
  const { showToast } = useRentora()
  const { data: session } = useSession()
  const isEdit = mode === "edit"
  const [form, setForm] = useState<FormState>(() =>
    buildInitialState(initialEquipment)
  )
  const [isSaving, setIsSaving] = useState(false)
  const [isUploading, setIsUploading] = useState(false)

  const categoryOptions = Array.from(
    new Set(
      [...EQUIPMENT_CATEGORIES, initialEquipment?.category].filter(
        (value): value is string => Boolean(value)
      )
    )
  )
  const conditionOptions = Array.from(
    new Set(
      [...EQUIPMENT_CONDITIONS, initialEquipment?.condition].filter(
        (value): value is EquipmentCondition => Boolean(value)
      )
    )
  )
  const rentalTypeOptions = Array.from(
    new Set(
      [...RENTAL_TYPES, initialEquipment?.rentalType].filter(
        (value): value is RentalType => Boolean(value)
      )
    )
  )

  const ownerName = session?.user?.name ?? "Not signed in"
  const ownerEmail = session?.user?.email ?? ""
  const ownerInfo =
    initialEquipment?.owner ||
    (ownerEmail ? `${ownerName}, ${ownerEmail}` : ownerName)

  function updateField(
    field: keyof FormState
  ) {
    return (
      event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
      setForm((current) => ({ ...current, [field]: event.target.value }))
    }
  }

  async function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""

    if (!file) {
      return
    }

    setIsUploading(true)

    try {
      const url = await uploadImageToImgbb(file)
      setForm((current) => ({ ...current, image: url }))
      showToast("Equipment image uploaded.")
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

    if (!form.name.trim()) {
      showToast("Please enter an equipment name.")
      return
    }

    const price = Number(form.price)
    const quantity = Number(form.quantity)

    if (!Number.isFinite(price) || price <= 0) {
      showToast("Please enter a valid rental price greater than zero.")
      return
    }

    if (!Number.isFinite(quantity) || quantity < 1) {
      showToast("Available quantity must be at least 1.")
      return
    }

    setIsSaving(true)

    try {
      const payload = {
        name: form.name.trim(),
        category: form.category,
        brand: form.brand.trim(),
        model: form.model.trim(),
        location: form.location.trim(),
        price,
        rentalType: form.rentalType,
        quantity,
        condition: form.condition,
        description: form.description.trim(),
        rentalTerms: form.rentalTerms.trim(),
        image: form.image.trim(),
      }

      if (isEdit && initialEquipment) {
        const result = await updateProduct(initialEquipment._id, payload)

        if (result.success === false) {
          throw new Error("The backend could not update this listing.")
        }

        showToast("Equipment updated successfully.")
        router.push(redirectTo || "/dashboard/owner/products")
        router.refresh()
        return
      }

      const result = await createproducts({
        ...payload,
        owner: ownerInfo,
        ownerid: session?.user?.id ?? "",
        status: "Pending",
      })

      if (!result.insertedId) {
        throw new Error("The backend did not return the new equipment id.")
      }

      showToast("Equipment submitted for admin approval.")
      router.push(redirectTo || "/dashboard/owner/products")
      router.refresh()
    } catch (submitError) {
      showToast(
        submitError instanceof Error
          ? submitError.message
          : "Could not save the equipment. Please try again."
      )
    } finally {
      setIsSaving(false)
    }
  }

  const cancelHref = redirectTo || "/dashboard/owner/products"

  return (
    <div className="mx-auto max-w-[1300px]">
      <PageHeader
        title={isEdit ? "Edit equipment" : "Add equipment"}
        subtitle={
          isEdit
            ? "Update the listing details. Changes are saved immediately."
            : "List new gear for rent. It goes live after admin approval."
        }
      />

      <DashboardCard className="p-5 md:p-7">
        <form onSubmit={handleSubmit}>
          <div className="grid gap-x-6 gap-y-5 md:grid-cols-2">
            <FormField label="Equipment name">
              <Input
                required
                value={form.name}
                onChange={updateField("name")}
                placeholder="e.g. Canon EOS R50"
                className={dashboardFieldClass}
              />
            </FormField>

            <FormField label="Category">
              <select
                value={form.category}
                onChange={updateField("category")}
                className={dashboardFieldClass}
              >
                {categoryOptions.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Brand">
              <Input
                value={form.brand}
                onChange={updateField("brand")}
                placeholder="e.g. Canon"
                className={dashboardFieldClass}
              />
            </FormField>

            <FormField label="Model">
              <Input
                value={form.model}
                onChange={updateField("model")}
                placeholder="e.g. EOS R50"
                className={dashboardFieldClass}
              />
            </FormField>

            <FormField label="Location">
              <Input
                value={form.location}
                onChange={updateField("location")}
                placeholder="e.g. Dhaka"
                className={dashboardFieldClass}
              />
            </FormField>

            <FormField label="Rental price (৳)">
              <Input
                type="number"
                min={1}
                required
                value={form.price}
                onChange={updateField("price")}
                placeholder="800"
                className={dashboardFieldClass}
              />
            </FormField>

            <FormField label="Rental type">
              <select
                value={form.rentalType}
                onChange={updateField("rentalType")}
                className={dashboardFieldClass}
              >
                {rentalTypeOptions.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Available quantity">
              <Input
                type="number"
                min={1}
                required
                value={form.quantity}
                onChange={updateField("quantity")}
                placeholder="1"
                className={dashboardFieldClass}
              />
            </FormField>

            <FormField label="Equipment condition">
              <select
                value={form.condition}
                onChange={updateField("condition")}
                className={dashboardFieldClass}
              >
                {conditionOptions.map((condition) => (
                  <option key={condition} value={condition}>
                    {condition}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Description" className="md:col-span-2">
              <textarea
                value={form.description}
                onChange={updateField("description")}
                placeholder="Describe your equipment"
                className={`${dashboardFieldClass} h-auto min-h-32 resize-y py-3`}
              />
            </FormField>

            <FormField
              label="Rental terms and conditions"
              className="md:col-span-2"
            >
              <textarea
                value={form.rentalTerms}
                onChange={updateField("rentalTerms")}
                placeholder="Add the rules renters should follow"
                className={`${dashboardFieldClass} h-auto min-h-32 resize-y py-3`}
              />
            </FormField>

            <div className="grid gap-2 md:col-span-2">
              <span className="text-sm font-bold text-ink">
                Equipment image
              </span>

              {form.image ? (
                <Image
                  src={form.image}
                  alt="Equipment preview"
                  width={80}
                  height={80}
                  unoptimized
                  className="size-20 rounded-2xl border border-line object-cover"
                />
              ) : (
                <span className="block size-20 rounded-2xl bg-brand-soft" />
              )}

              <Input
                type="url"
                value={form.image}
                onChange={updateField("image")}
                placeholder="https://example.com/equipment.jpg"
                className={dashboardFieldClass}
              />

              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-brand px-4 py-2.5 text-xs font-extrabold text-brand transition hover:bg-brand-soft">
                  <Upload size={14} />
                  {isUploading ? "Uploading to imgbb…" : "Upload image to imgbb"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={isUploading}
                    className="sr-only"
                  />
                </label>
                <p className="text-xs font-semibold text-ink-muted">
                  Paste a direct image URL or upload a file to imgbb.
                </p>
              </div>
            </div>

            <FormField label="Status">
              <Input
                value={initialEquipment?.status ?? "Pending"}
                readOnly
                className={`${dashboardFieldClass} cursor-not-allowed bg-[#f2f3ed]`}
              />
            </FormField>

            <FormField label="Owner information">
              <Input
                value={ownerInfo}
                readOnly
                className={`${dashboardFieldClass} cursor-not-allowed bg-[#f2f3ed]`}
              />
            </FormField>

            {initialEquipment && isEdit ? (
              <div className="rounded-2xl border border-line bg-cream px-4 py-3 text-xs font-semibold text-ink-muted md:col-span-2">
                Current price: {" "}
                <span className="font-extrabold text-ink">
                  {formatPrice(Number(initialEquipment.price) || 0)}
                </span>{" "}
                · {initialEquipment.rentalType || "Daily"} rental
              </div>
            ) : null}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button
              type="submit"
              disabled={isSaving || isUploading}
              className="h-12 rounded-full bg-brand px-7 text-sm font-extrabold text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving
                ? isEdit
                  ? "Saving changes…"
                  : "Submitting…"
                : isEdit
                  ? "Save changes"
                  : "Submit for approval"}
            </Button>

            <Link
              href={cancelHref}
              className="rounded-full border border-line bg-white px-6 py-3 text-sm font-bold text-ink-muted transition hover:border-brand hover:text-brand"
            >
              Cancel
            </Link>
          </div>
        </form>
      </DashboardCard>
    </div>
  )
}
