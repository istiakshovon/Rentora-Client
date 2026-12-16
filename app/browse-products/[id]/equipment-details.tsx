"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react"
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  ChevronRight,
  Clock3,
  CreditCard,
  Heart,
  Lock,
  MapPin,
  Minus,
  Package,
  Phone,
  Plus,
  ShieldCheck,
  Tag,
  Truck,
  User,
  X,
  type LucideIcon,
} from "lucide-react"

import { Footer } from "@/components/footer"
import { RentoraLogo } from "@/components/rentora-logo"
import { useRentora } from "@/components/rentora-provider"
import {
  calculateQuote,
  defaultBookingDates,
  inclusiveDays,
  RENTAL_UNIT_LABEL,
  todayISO,
} from "@/lib/booking"
import { getFavoriteIds, setFavoriteAction } from "@/lib/actions/favorites"
import { createRentalApplication } from "@/lib/actions/rentals"
import { saveBookingDraft } from "@/lib/booking-draft"
import { formatPrice } from "@/lib/format"
import type {
  BookingDraft,
  DetailsUser,
  Equipment,
  RentalType,
} from "@/lib/types"

const CARD =
  "rounded-[24px] border border-[#eeede5] bg-white shadow-[0_4px_15px_rgba(40,55,35,0.045)]"
const PRIMARY_BUTTON =
  "bg-brand text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-brand"
const OUTLINE_BUTTON =
  "border border-brand bg-transparent text-brand transition hover:bg-brand-soft"
const PHONE_RE = /^(?:\+?88)?01[3-9]\d{8}$/

const CATEGORY_GRADIENTS: Record<string, [string, string]> = {
  Cameras: ["#cfe3bd", "#9cc07f"],
  Drones: ["#d7e6ef", "#9dbfd2"],
  Electronics: ["#dfe8d3", "#a9c493"],
  Audio: ["#e3dff0", "#b0a6d4"],
  Tools: ["#e8e6c9", "#bdbd84"],
  Camping: ["#cde5cf", "#86b48d"],
  Sports: ["#e5ebc9", "#b4c77c"],
  Vehicles: ["#e6ded3", "#c4ab90"],
  "Event Gear": ["#f0dfe6", "#d3a2b6"],
  Lighting: ["#f4e8c9", "#dcc07a"],
  Lenses: ["#dfe6ea", "#a9bfca"],
  Accessories: ["#e9e4da", "#c9bda8"],
}

const DEFAULT_GRADIENT: [string, string] = ["#e5efd9", "#c8dfb9"]

function gradientFor(category: string) {
  const [from, to] = CATEGORY_GRADIENTS[category] ?? DEFAULT_GRADIENT
  return { background: `linear-gradient(135deg, ${from}, ${to})` }
}

function initials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join("") || "?"
  )
}

function stockInfo(quantity: number) {
  if (quantity <= 0) {
    return {
      label: "Unavailable",
      dot: "bg-rose-500",
      text: "text-rose-700",
      bg: "bg-rose-50",
    }
  }

  if (quantity <= 2) {
    return {
      label: `Only ${quantity} left`,
      dot: "bg-amber-500",
      text: "text-amber-800",
      bg: "bg-amber-50",
    }
  }

  return {
    label: "In stock",
    dot: "bg-[#72b84a]",
    text: "text-brand",
    bg: "bg-brand-soft",
  }
}

function parseOwner(value?: string) {
  const raw = value?.trim()

  if (!raw) {
    return null
  }

  const [namePart, ...rest] = raw.split(",")
  const name = namePart.trim()

  if (!name) {
    return null
  }

  const email = rest.join(",").trim()

  return {
    name,
    email: email.includes("@") ? email : "",
  }
}

/* ============================== Media ============================== */

type EquipmentImageProps = {
  equipment: Equipment
  sizes: string
  className?: string
}

function EquipmentImage({
  equipment,
  sizes,
  className = "",
}: EquipmentImageProps) {
  const [failed, setFailed] = useState(false)
  const image = equipment.image?.trim() ?? ""

  if (!image || failed) {
    return (
      <span className="text-4xl font-black tracking-tight text-[#2f5a35]/70">
        {initials(equipment.name)}
      </span>
    )
  }

  return (
    <Image
      src={image}
      alt={equipment.name}
      fill
      unoptimized
      sizes={sizes}
      className={`absolute inset-0 h-full w-full object-cover ${className}`}
      onError={() => setFailed(true)}
    />
  )
}

function EquipmentThumb({ equipment }: { equipment: Equipment }) {
  const [failed, setFailed] = useState(false)
  const image = equipment.image?.trim() ?? ""

  return (
    <span
      className="relative grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl"
      style={gradientFor(equipment.category)}
    >
      {image && !failed ? (
        <Image
          src={image}
          alt=""
          fill
          unoptimized
          sizes="56px"
          className="object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="text-sm font-extrabold text-[#2f5a35]/70">
          {initials(equipment.name)}
        </span>
      )}
    </span>
  )
}

/* ============================== Header ============================== */

type DetailsHeaderProps = {
  user: DetailsUser
  favoritesCount: number
  onSignOut: () => void
}

function DetailsHeader({
  user,
  favoritesCount,
  onSignOut,
}: DetailsHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-cream/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between px-5 md:px-8">
        <Link href="/" aria-label="Rentora BD home">
          <RentoraLogo />
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-semibold text-[#4d594f] md:flex">
          <Link href="/" className="transition hover:text-brand">
            Home
          </Link>
          <Link href="/browse-products" className="text-brand">
            Browse
          </Link>
          <Link
            href={`/dashboard/${user.role.toLowerCase()}`}
            className="transition hover:text-brand"
          >
            Dashboard
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <span
            className="relative rounded-full border border-line bg-white p-2.5 text-[#4d594f]"
            aria-label={`Favorites (${favoritesCount})`}
          >
            <Heart size={18} />
            {favoritesCount > 0 ? (
              <span className="absolute -top-1 -right-1 h-4 min-w-4 rounded-full bg-brand px-1 text-center text-[10px] leading-4 font-bold text-white">
                {favoritesCount}
              </span>
            ) : null}
          </span>

          <span
            className="grid h-10 w-10 place-items-center rounded-full bg-brand-tint text-sm font-extrabold text-brand"
            title={`${user.name} (${user.role})`}
          >
            {user.name.charAt(0).toUpperCase() || "U"}
          </span>

          <button
            type="button"
            onClick={onSignOut}
            className="hidden rounded-full border border-brand px-5 py-2.5 text-sm font-bold text-brand hover:bg-brand-soft sm:block"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  )
}

/* =========================== Page sections ========================== */

function Breadcrumb({ equipment }: { equipment: Equipment }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-ink-muted"
    >
      <Link href="/" className="hover:text-brand">
        Home
      </Link>
      <ChevronRight size={13} />
      <Link href="/browse-products" className="hover:text-brand">
        Browse
      </Link>
      <ChevronRight size={13} />
      <Link href="/browse-products" className="hover:text-brand">
        {equipment.category || "Equipment"}
      </Link>
      <ChevronRight size={13} />
      <span className="text-ink" aria-current="page">
        {equipment.name}
      </span>
    </nav>
  )
}

type GalleryProps = {
  equipment: Equipment
  favorite: boolean
  onToggleFavorite: () => void
}

function Gallery({ equipment, favorite, onToggleFavorite }: GalleryProps) {
  const [beat, setBeat] = useState(false)

  function handleToggle() {
    setBeat(true)
    onToggleFavorite()
    window.setTimeout(() => setBeat(false), 400)
  }

  return (
    <div className={`${CARD} overflow-hidden p-2.5`}>
      <div
        className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-[18px]"
        style={gradientFor(equipment.category)}
      >
        <EquipmentImage
          equipment={equipment}
          sizes="(max-width: 1024px) 100vw, 840px"
        />

        <span className="absolute top-4 left-4 rounded-full bg-[#72b84a] px-3.5 py-1.5 text-[11px] font-extrabold tracking-wide text-white uppercase">
          {equipment.category || "Approved"}
        </span>

        <button
          type="button"
          onClick={handleToggle}
          aria-pressed={favorite}
          aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
          className="absolute top-4 right-4 rounded-full bg-white/95 p-3 text-[#617061] shadow-sm transition hover:text-rose-500"
        >
          <Heart
            size={20}
            fill={favorite ? "#f43f5e" : "none"}
            className={`${favorite ? "text-rose-500" : ""} ${beat ? "beat" : ""}`}
          />
        </button>
      </div>
    </div>
  )
}

type Fact = {
  icon: LucideIcon
  label: string
  value: string
}

function FactGrid({ equipment }: { equipment: Equipment }) {
  const rentalType = equipment.rentalType ?? "Daily"
  const facts: Fact[] = [
    {
      icon: Tag,
      label: "Category",
      value: equipment.category || "Uncategorized",
    },
    { icon: Calendar, label: "Rental type", value: rentalType },
    {
      icon: MapPin,
      label: "Location",
      value: equipment.location || "Not provided",
    },
    {
      icon: Package,
      label: "Available quantity",
      value: `${equipment.quantity} ${equipment.quantity === 1 ? "unit" : "units"}`,
    },
  ]

  return (
    <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {facts.map(({ icon: Icon, label, value }) => (
        <div
          key={label}
          className="flex items-start gap-3 rounded-2xl border border-line bg-cream px-4 py-3.5"
        >
          <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-tint text-brand">
            <Icon size={17} />
          </span>
          <div className="min-w-0">
            <dt className="text-xs font-semibold text-ink-muted">{label}</dt>
            <dd className="mt-0.5 text-sm font-extrabold text-[#263329]">
              {value}
            </dd>
          </div>
        </div>
      ))}
    </dl>
  )
}

function About({ equipment }: { equipment: Equipment }) {
  const paragraphs = (equipment.description ?? "")
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)

  return (
    <section className={`${CARD} p-6 md:p-8`} aria-labelledby="about-h">
      <h2 id="about-h" className="text-xl font-extrabold tracking-tight">
        About this equipment
      </h2>

      <div className="mt-3 max-w-[68ch] space-y-3 text-[15px] leading-7 text-[#4d594f]">
        {paragraphs.length > 0 ? (
          paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))
        ) : (
          <p>No description has been added for this equipment yet.</p>
        )}
      </div>

      <div className="mt-6">
        <FactGrid equipment={equipment} />
      </div>
    </section>
  )
}

type Term = {
  icon: LucideIcon
  title: string
  text: string
}

const DEFAULT_TERMS: Term[] = [
  {
    icon: ShieldCheck,
    title: "Valid ID required",
    text: "Show your NID or passport at hand-over. The person named on the booking must collect and return the item.",
  },
  {
    icon: Clock3,
    title: "Late returns",
    text: "Each extra day after the end date is charged at 1.5 times the daily rate.",
  },
  {
    icon: AlertCircle,
    title: "Damage and loss",
    text: "The renter pays for repair or replacement if the item is damaged beyond normal wear, or lost.",
  },
  {
    icon: Calendar,
    title: "Cancellation",
    text: "Cancel for free up to 48 hours before the start date. After that, the first rental period is charged.",
  },
  {
    icon: Truck,
    title: "Delivery",
    text: "Delivery and pick-up can be arranged with the owner. Delivery fees are not included in the total.",
  },
]

function Terms({ equipment }: { equipment: Equipment }) {
  const terms: Term[] = equipment.rentalTerms?.trim()
    ? [
        {
          icon: ShieldCheck,
          title: "Owner's terms",
          text: equipment.rentalTerms.trim(),
        },
        ...DEFAULT_TERMS,
      ]
    : DEFAULT_TERMS

  return (
    <section className={`${CARD} p-6 md:p-8`} aria-labelledby="terms-h">
      <h2 id="terms-h" className="text-xl font-extrabold tracking-tight">
        Rental terms and conditions
      </h2>
      <p className="mt-1 text-sm text-ink-muted">
        Read these before you book. You agree to them when you confirm.
      </p>

      <ul className="mt-5 divide-y divide-line">
        {terms.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex gap-4 py-4 first:pt-0 last:pb-0">
            <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
              <Icon size={18} />
            </span>
            <div>
              <h3 className="text-sm font-extrabold text-[#263329]">{title}</h3>
              <p className="mt-1 max-w-[62ch] text-sm leading-6 text-[#5d695f]">
                {text}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function OwnerCard({ equipment }: { equipment: Equipment }) {
  const owner = parseOwner(equipment.owner)

  if (!owner) {
    return null
  }

  return (
    <section className={`${CARD} p-6 md:p-8`} aria-labelledby="owner-h">
      <h2 id="owner-h" className="text-xl font-extrabold tracking-tight">
        Owner information
      </h2>

      <div className="mt-5 flex items-center gap-4">
        <span
          className="grid h-16 w-16 shrink-0 place-items-center rounded-full text-lg font-extrabold text-white"
          style={{ background: "linear-gradient(135deg,#478752,#176331)" }}
        >
          {initials(owner.name)}
        </span>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-extrabold">{owner.name}</h3>
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2.5 py-1 text-[11px] font-bold text-brand">
              <User size={13} />
              Owner
            </span>
          </div>

          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
            {owner.email ? <span>{owner.email}</span> : null}
            {equipment.location ? (
              <span className="inline-flex items-center gap-1">
                <MapPin size={13} />
                {equipment.location}, Bangladesh
              </span>
            ) : null}
          </p>
        </div>
      </div>

      <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-ink-muted">
        <Phone size={14} className="mt-0.5" />
        The owner&apos;s phone number and exact pick-up address are shared once
        your booking is paid.
      </p>
    </section>
  )
}

/* =========================== Booking card =========================== */

type BookingCardProps = {
  equipment: Equipment
  favorite: boolean
  onToggleFavorite: () => void
  onBook: () => void
}

function BookingCard({
  equipment,
  favorite,
  onToggleFavorite,
  onBook,
}: BookingCardProps) {
  const rentalType = equipment.rentalType ?? "Daily"
  const unit = RENTAL_UNIT_LABEL[rentalType]
  const stock = stockInfo(equipment.quantity)
  const progress = Math.min(100, Math.round((equipment.quantity / 5) * 100))

  return (
    <aside
      className={`${CARD} p-6 lg:sticky lg:top-[92px]`}
      aria-label="Pricing and booking"
    >
      <p className="text-xs font-bold text-brand">
        {equipment.category || "Equipment"}
      </p>
      <h1 className="mt-1.5 text-[28px] leading-tight font-extrabold tracking-tight">
        {equipment.name}
      </h1>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <span className="inline-flex items-center gap-1 text-ink-muted">
          <MapPin size={14} />
          {equipment.location
            ? `${equipment.location}, Bangladesh`
            : "Location not provided"}
        </span>
        {equipment.condition ? (
          <span className="inline-flex items-center gap-1 text-ink-muted">
            <ShieldCheck size={14} />
            {equipment.condition}
          </span>
        ) : null}
      </div>

      <div className="mt-6 flex items-baseline gap-1.5 border-t border-line pt-6">
        <span className="text-[38px] leading-none font-black text-[#1b2a1d]">
          {formatPrice(equipment.price)}
        </span>
        <span className="text-sm font-semibold text-ink-muted">/ {unit}</span>
      </div>

      <div className="mt-5">
        <span className="mb-2 block text-xs font-bold text-[#4d594f]">
          Rental type
        </span>
        <div className="inline-flex flex-wrap items-center gap-2 rounded-2xl border border-brand bg-brand-soft px-4 py-2.5">
          <span className="text-sm font-extrabold text-brand">
            {rentalType}
          </span>
          <span className="text-[11px] font-semibold text-ink-muted">
            {formatPrice(equipment.price)} / {unit}
          </span>
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-line bg-cream p-4">
        <div className="flex items-center justify-between gap-3">
          <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-extrabold ${stock.bg} ${stock.text}`}
          >
            <span className={`h-2 w-2 rounded-full ${stock.dot}`} />
            {stock.label}
          </span>
          <span className="text-xs font-semibold text-ink-muted">
            {equipment.quantity} {equipment.quantity === 1 ? "unit" : "units"}{" "}
            available
          </span>
        </div>

        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#e5e8da]">
          <div
            className="h-full rounded-full bg-brand-leaf"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3">
        <button
          type="button"
          onClick={onBook}
          disabled={equipment.quantity <= 0}
          className={`flex items-center justify-center gap-2 rounded-full px-6 py-4 text-[15px] font-extrabold ${PRIMARY_BUTTON}`}
        >
          Book now <ArrowRight size={18} />
        </button>

        <button
          type="button"
          onClick={onToggleFavorite}
          aria-pressed={favorite}
          className={`flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold ${
            favorite
              ? "border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
              : OUTLINE_BUTTON
          }`}
        >
          <Heart size={17} fill={favorite ? "#f43f5e" : "none"} />
          {favorite ? "Saved to favorites" : "Add to favorites"}
        </button>
      </div>

      <ul className="mt-5 space-y-2.5 border-t border-line pt-5 text-xs font-semibold text-[#5d695f]">
        <li className="flex items-center gap-2.5">
          <CreditCard size={15} className="text-brand" />
          Pay securely after you confirm
        </li>
        <li className="flex items-center gap-2.5">
          <ShieldCheck size={15} className="text-brand" />
          Approved listing with rental terms
        </li>
      </ul>
    </aside>
  )
}

/* ========================== Related items =========================== */

function RelatedCard({ equipment }: { equipment: Equipment }) {
  const rentalType = equipment.rentalType ?? "Daily"
  const unit = RENTAL_UNIT_LABEL[rentalType]

  return (
    <Link
      href={`/browse-products/${equipment._id}`}
      className="group overflow-hidden rounded-[21px] border border-[#eeede5] bg-white text-left shadow-[0_4px_15px_rgba(40,55,35,0.045)] transition hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(23,99,49,0.14)]"
    >
      <div
        className="relative grid h-[170px] place-items-center overflow-hidden"
        style={gradientFor(equipment.category)}
      >
        <EquipmentImage
          equipment={equipment}
          sizes="(max-width: 640px) 100vw, 33vw"
          className="transition duration-500 group-hover:scale-105"
        />
      </div>

      <div className="p-4">
        <p className="text-[11px] font-bold text-[#8b9788]">
          {equipment.category || "Equipment"}
        </p>
        <h3 className="mt-1 truncate text-[15px] font-extrabold text-[#263329]">
          {equipment.name}
        </h3>

        <div className="mt-3 flex items-center justify-between border-t border-[#f0f0e9] pt-3">
          <div>
            <span className="text-lg font-black text-[#1b2a1d]">
              {formatPrice(equipment.price)}
            </span>
            <span className="text-[11px] text-[#899388]"> / {unit}</span>
          </div>
          <span className="flex items-center gap-1 text-[11px] text-[#8c9689]">
            <MapPin size={12} />
            {equipment.location || "Bangladesh"}
          </span>
        </div>
      </div>
    </Link>
  )
}

function RelatedItems({
  currentId,
  related,
}: {
  currentId: string
  related: Equipment[]
}) {
  const items = related
    .filter((equipment) => equipment._id !== currentId)
    .slice(0, 3)

  if (items.length === 0) {
    return null
  }

  return (
    <section className="mt-14" aria-labelledby="related-h">
      <h2 id="related-h" className="text-2xl font-extrabold tracking-tight">
        You may also like
      </h2>
      <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((equipment) => (
          <RelatedCard key={equipment._id} equipment={equipment} />
        ))}
      </div>
    </section>
  )
}

/* =========================== Booking modal ========================== */

type BookingForm = {
  startDate: string
  endDate: string
  quantity: string
  contactNumber: string
  deliveryAddress: string
  notes: string
}

type BookingErrors = Partial<Record<keyof BookingForm, string>>

const INPUT_CLASS =
  "w-full min-w-0 bg-transparent text-sm text-[#26372a] outline-none placeholder:text-[#adb5a9]"

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) {
    return null
  }

  return (
    <p id={id} className="mt-1.5 text-xs font-semibold text-rose-600">
      {message}
    </p>
  )
}

type BookingModalProps = {
  equipment: Equipment
  user: DetailsUser
  ownerName?: string
  onClose: () => void
}

function BookingModal({
  equipment,
  user,
  ownerName,
  onClose,
}: BookingModalProps) {
  const router = useRouter()
  const rentalType = equipment.rentalType ?? "Daily"
  const unit = RENTAL_UNIT_LABEL[rentalType]
  const today = todayISO()
  const defaults = defaultBookingDates(rentalType)

  const [form, setForm] = useState<BookingForm>({
    startDate: defaults.startDate,
    endDate: defaults.endDate,
    quantity: "1",
    contactNumber: "",
    deliveryAddress: "",
    notes: "",
  })
  const [errors, setErrors] = useState<BookingErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const firstFieldRef = useRef<HTMLInputElement>(null)
  const submittingRef = useRef(false)

  useEffect(() => {
    submittingRef.current = isSubmitting
  }, [isSubmitting])

  useEffect(() => {
    firstFieldRef.current?.focus()

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !submittingRef.current) {
        onClose()
      }
    }

    window.addEventListener("keydown", handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [onClose])

  function setField<K extends keyof BookingForm>(
    key: K,
    value: BookingForm[K]
  ) {
    setForm((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const datesValid =
    Boolean(form.startDate) &&
    Boolean(form.endDate) &&
    form.endDate >= form.startDate
  const days = datesValid ? inclusiveDays(form.startDate, form.endDate) : 0
  const quantityNumber = Number(form.quantity) || 0
  const quote =
    days > 0 && quantityNumber > 0
      ? calculateQuote(equipment.price, rentalType, days, quantityNumber)
      : null

  function changeQuantity(delta: number) {
    const maximum = Math.max(1, equipment.quantity)
    const current = Math.max(1, Number(form.quantity) || 1)
    const next = Math.min(maximum, Math.max(1, current + delta))
    setField("quantity", String(next))
  }

  function validate(): BookingErrors {
    const nextErrors: BookingErrors = {}

    if (!form.startDate) {
      nextErrors.startDate = "Choose a start date."
    } else if (form.startDate < today) {
      nextErrors.startDate = "Start date can't be in the past."
    }

    if (!form.endDate) {
      nextErrors.endDate = "Choose an end date."
    } else if (form.startDate && form.endDate < form.startDate) {
      nextErrors.endDate = "End date must be on or after the start date."
    }

    const quantity = Number(form.quantity)

    if (!Number.isInteger(quantity) || quantity < 1) {
      nextErrors.quantity = "Enter at least 1."
    } else if (quantity > equipment.quantity) {
      nextErrors.quantity = `Only ${equipment.quantity} ${
        equipment.quantity === 1 ? "unit is" : "units are"
      } available.`
    }

    const phone = form.contactNumber.replace(/[\s-]/g, "")

    if (!PHONE_RE.test(phone)) {
      nextErrors.contactNumber =
        "Enter a valid Bangladesh mobile number, like 01712345678."
    }

    if (form.deliveryAddress.trim().length < 10) {
      nextErrors.deliveryAddress =
        "Add the full delivery address (house, road, area)."
    }

    return nextErrors
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const found = validate()
    setErrors(found)

    if (Object.keys(found).length > 0 || !quote) {
      return
    }

    setIsSubmitting(true)
    setSubmitError(null)

    try {
      const { rentalId } = await createRentalApplication({
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        productId: equipment._id,
        startDate: form.startDate,
        endDate: form.endDate,
        quantity: Number(form.quantity),
        contactNumber: form.contactNumber.trim(),
        deliveryAddress: form.deliveryAddress.trim(),
        notes: form.notes.trim(),
      })

      const draft: BookingDraft = {
        rentalId,
        equipmentId: equipment._id,
        equipmentName: equipment.name,
        rentalType,
        startDate: form.startDate,
        endDate: form.endDate,
        quantity: Number(form.quantity),
        contactNumber: form.contactNumber.trim(),
        deliveryAddress: form.deliveryAddress.trim(),
        notes: form.notes.trim(),
        days: quote.days,
        units: quote.units,
        rate: quote.rate,
        subtotal: quote.subtotal,
        fee: quote.fee,
        total: quote.total,
      }

      saveBookingDraft(draft)
      router.push("/payment")
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Could not submit your rental application. Please try again."
      )
      setIsSubmitting(false)
    }
  }

  function fieldClass(hasError: boolean) {
    return `flex items-center gap-2.5 rounded-2xl border bg-white px-4 py-3 transition focus-within:border-brand ${
      hasError ? "border-rose-400" : "border-line"
    }`
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-h"
    >
      <div
        className="absolute inset-0 bg-[#18231b]/55 backdrop-blur-[2px] fade-in"
        onClick={() => {
          if (!isSubmitting) {
            onClose()
          }
        }}
      />

      <div className="pop relative flex max-h-[94vh] w-full max-w-[940px] flex-col overflow-hidden rounded-t-[28px] bg-cream shadow-2xl sm:rounded-[28px]">
        <div className="flex items-center justify-between border-b border-line bg-white px-6 py-4 md:px-8">
          <div>
            <h2 id="book-h" className="text-xl font-extrabold tracking-tight">
              Book {equipment.name}
            </h2>
            <p className="text-xs text-ink-muted">
              Fill in your rental details. You pay in the next step.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close booking form"
            className="rounded-full border border-line p-2.5 text-[#4d594f] hover:bg-[#edf4e9] disabled:opacity-40"
          >
            <X size={18} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="grid min-h-0 flex-1 overflow-y-auto md:grid-cols-[1.35fr_1fr]"
        >
          <div className="space-y-5 p-6 md:p-8">
            <div>
              <span className="mb-2 block text-xs font-bold text-[#4d594f]">
                Rental type
              </span>
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-brand bg-brand-soft px-4 py-2">
                <span className="text-xs font-extrabold text-brand">
                  {rentalType}
                </span>
                <span className="text-[11px] font-semibold text-ink-muted">
                  {formatPrice(equipment.price)} / {unit}
                </span>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="startDate"
                  className="mb-2 block text-xs font-bold text-[#4d594f]"
                >
                  Rental start date
                </label>
                <div className={fieldClass(Boolean(errors.startDate))}>
                  <Calendar size={17} className="text-[#8a9786]" />
                  <input
                    ref={firstFieldRef}
                    id="startDate"
                    type="date"
                    min={today}
                    value={form.startDate}
                    onChange={(event) =>
                      setField("startDate", event.target.value)
                    }
                    className={INPUT_CLASS}
                    aria-invalid={Boolean(errors.startDate)}
                    aria-describedby={
                      errors.startDate ? "startDate-error" : undefined
                    }
                  />
                </div>
                <FieldError id="startDate-error" message={errors.startDate} />
              </div>

              <div>
                <label
                  htmlFor="endDate"
                  className="mb-2 block text-xs font-bold text-[#4d594f]"
                >
                  Rental end date
                </label>
                <div className={fieldClass(Boolean(errors.endDate))}>
                  <Calendar size={17} className="text-[#8a9786]" />
                  <input
                    id="endDate"
                    type="date"
                    min={form.startDate || today}
                    value={form.endDate}
                    onChange={(event) =>
                      setField("endDate", event.target.value)
                    }
                    className={INPUT_CLASS}
                    aria-invalid={Boolean(errors.endDate)}
                    aria-describedby={
                      errors.endDate ? "endDate-error" : undefined
                    }
                  />
                </div>
                <FieldError id="endDate-error" message={errors.endDate} />
              </div>
            </div>

            <div>
              <label
                htmlFor="quantity"
                className="mb-2 block text-xs font-bold text-[#4d594f]"
              >
                Required quantity
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <div
                  className={`inline-flex items-center rounded-full border bg-white p-1 ${
                    errors.quantity ? "border-rose-400" : "border-line"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => changeQuantity(-1)}
                    aria-label="Decrease quantity"
                    className="grid h-9 w-9 place-items-center rounded-full text-brand hover:bg-brand-soft"
                  >
                    <Minus size={16} />
                  </button>
                  <input
                    id="quantity"
                    aria-label="Required quantity"
                    inputMode="numeric"
                    value={form.quantity}
                    onChange={(event) =>
                      setField(
                        "quantity",
                        event.target.value.replace(/\D/g, "").slice(0, 3)
                      )
                    }
                    className="w-12 bg-transparent text-center text-sm font-extrabold outline-none"
                    aria-invalid={Boolean(errors.quantity)}
                    aria-describedby={
                      errors.quantity ? "quantity-error" : undefined
                    }
                  />
                  <button
                    type="button"
                    onClick={() => changeQuantity(1)}
                    aria-label="Increase quantity"
                    className="grid h-9 w-9 place-items-center rounded-full text-brand hover:bg-brand-soft"
                  >
                    <Plus size={16} />
                  </button>
                </div>
                <span className="text-xs font-bold text-brand">
                  {equipment.quantity}{" "}
                  {equipment.quantity === 1 ? "unit" : "units"} available
                </span>
              </div>
              <FieldError id="quantity-error" message={errors.quantity} />
            </div>

            <div>
              <label
                htmlFor="contactNumber"
                className="mb-2 block text-xs font-bold text-[#4d594f]"
              >
                Contact number
              </label>
              <div className={fieldClass(Boolean(errors.contactNumber))}>
                <Phone size={17} className="text-[#8a9786]" />
                <input
                  id="contactNumber"
                  type="tel"
                  autoComplete="tel"
                  placeholder="01712345678"
                  value={form.contactNumber}
                  onChange={(event) =>
                    setField("contactNumber", event.target.value)
                  }
                  className={INPUT_CLASS}
                  aria-invalid={Boolean(errors.contactNumber)}
                  aria-describedby={
                    errors.contactNumber ? "contactNumber-error" : undefined
                  }
                />
              </div>
              <FieldError
                id="contactNumber-error"
                message={errors.contactNumber}
              />
            </div>

            <div>
              <label
                htmlFor="deliveryAddress"
                className="mb-2 block text-xs font-bold text-[#4d594f]"
              >
                Delivery address
              </label>
              <div
                className={`${fieldClass(Boolean(errors.deliveryAddress))} items-start`}
              >
                <MapPin size={17} className="mt-0.5 text-[#8a9786]" />
                <textarea
                  id="deliveryAddress"
                  rows={2}
                  autoComplete="street-address"
                  placeholder="House, road, area, city"
                  value={form.deliveryAddress}
                  onChange={(event) =>
                    setField("deliveryAddress", event.target.value)
                  }
                  className={`${INPUT_CLASS} resize-none`}
                  aria-invalid={Boolean(errors.deliveryAddress)}
                  aria-describedby={
                    errors.deliveryAddress ? "deliveryAddress-error" : undefined
                  }
                />
              </div>
              <FieldError
                id="deliveryAddress-error"
                message={errors.deliveryAddress}
              />
            </div>

            <div>
              <label
                htmlFor="notes"
                className="mb-2 block text-xs font-bold text-[#4d594f]"
              >
                Additional notes{" "}
                <span className="font-semibold text-ink-muted">(optional)</span>
              </label>
              <div className={`${fieldClass(false)} items-start`}>
                <textarea
                  id="notes"
                  rows={2}
                  placeholder="Preferred delivery time, special requests"
                  value={form.notes}
                  onChange={(event) => setField("notes", event.target.value)}
                  className={`${INPUT_CLASS} resize-none`}
                />
              </div>
            </div>
          </div>

          <div className="border-t border-line bg-white p-6 md:border-t-0 md:border-l md:p-8">
            <div className="flex items-center gap-3">
              <EquipmentThumb equipment={equipment} />
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold">
                  {equipment.name}
                </p>
                {ownerName ? (
                  <p className="text-xs text-ink-muted">{ownerName}</p>
                ) : null}
              </div>
            </div>

            <h3 className="mt-6 text-sm font-extrabold">Price summary</h3>

            {quote ? (
              <dl className="mt-3 space-y-2.5 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-[#5d695f]">Rental period</dt>
                  <dd className="font-bold">
                    {quote.days} {quote.days === 1 ? "day" : "days"}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#5d695f]">
                    {formatPrice(quote.rate)} × {quote.units} {unit}
                    {quote.units === 1 ? "" : "s"} × {quantityNumber}
                  </dt>
                  <dd className="font-bold">{formatPrice(quote.subtotal)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#5d695f]">Service fee (5%)</dt>
                  <dd className="font-bold">{formatPrice(quote.fee)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-t border-line pt-3">
                  <dt className="font-extrabold">Total</dt>
                  <dd className="text-2xl font-black text-brand">
                    {formatPrice(quote.total)}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="mt-3 rounded-2xl bg-cream px-4 py-3 text-xs text-ink-muted">
                Choose a start and end date to see the total.
              </p>
            )}

            <p className="mt-3 text-xs leading-5 text-ink-muted">
              A refundable deposit, if required, is collected at hand-over and
              is not part of this total.
            </p>

            {submitError ? (
              <p
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
              >
                <AlertCircle size={14} className="mt-0.5 shrink-0" />
                {submitError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={isSubmitting}
              className={`mt-6 flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-[15px] font-extrabold ${PRIMARY_BUTTON}`}
            >
              {isSubmitting ? (
                <>
                  <span
                    className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                    aria-hidden="true"
                  />
                  Saving booking…
                </>
              ) : (
                <>
                  Confirm and go to payment <ArrowRight size={18} />
                </>
              )}
            </button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-ink-muted">
              <Lock size={12} />
              Your details are saved for the next step.
            </p>
          </div>
        </form>
      </div>
    </div>
  )
}

/* ============================ Main page ============================= */

type EquipmentDetailsProps = {
  equipment: Equipment
  user: DetailsUser
  related: Equipment[]
}

export function EquipmentDetails({
  equipment,
  user,
  related,
}: EquipmentDetailsProps) {
  const router = useRouter()
  const { showToast, signOut } = useRentora()
  const [favorites, setFavorites] = useState<string[]>([])
  const [favoriteBusy, setFavoriteBusy] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    if (user.role !== "Customer") {
      return
    }

    let active = true

    getFavoriteIds()
      .then((ids) => {
        if (active) {
          setFavorites(ids)
        }
      })
      .catch((error) => {
        console.error("Failed to load favorites:", error)
      })

    return () => {
      active = false
    }
  }, [user.role])

  const rentalType: RentalType = equipment.rentalType ?? "Daily"
  const unit = RENTAL_UNIT_LABEL[rentalType]
  const favorite = favorites.includes(equipment._id)
  const owner = parseOwner(equipment.owner)
  const closeModal = useCallback(() => setModalOpen(false), [])

  async function handleToggleFavorite() {
    if (user.role !== "Customer") {
      showToast("Only customers can save favorites.")
      return
    }

    if (favoriteBusy) {
      return
    }

    const nextFavorite = !favorite
    setFavoriteBusy(true)

    try {
      await setFavoriteAction(equipment._id, nextFavorite)
      setFavorites((current) =>
        nextFavorite
          ? Array.from(new Set([...current, equipment._id]))
          : current.filter((id) => id !== equipment._id)
      )
      showToast(
        nextFavorite
          ? `Saved ${equipment.name} to your favorites.`
          : `Removed ${equipment.name} from your favorites.`
      )
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : "Could not update your favorites. Please try again."
      )
    } finally {
      setFavoriteBusy(false)
    }
  }

  async function handleSignOut() {
    await signOut()
    router.push("/")
  }

  return (
    <div className="min-h-screen bg-cream text-ink selection:bg-[#d9e9ce]">
      <DetailsHeader
        user={user}
        favoritesCount={favorites.length}
        onSignOut={handleSignOut}
      />

      <main className="mx-auto max-w-[1240px] px-5 pt-6 pb-28 md:px-8 lg:pb-0">
        <Breadcrumb equipment={equipment} />

        <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
          <div className="min-w-0 space-y-6">
            <Gallery
              equipment={equipment}
              favorite={favorite}
              onToggleFavorite={handleToggleFavorite}
            />

            <div className="lg:hidden">
              <BookingCard
                equipment={equipment}
                favorite={favorite}
                onToggleFavorite={handleToggleFavorite}
                onBook={() => setModalOpen(true)}
              />
            </div>

            <About equipment={equipment} />
            <Terms equipment={equipment} />
            <OwnerCard equipment={equipment} />
          </div>

          <div className="hidden lg:block">
            <BookingCard
              equipment={equipment}
              favorite={favorite}
              onToggleFavorite={handleToggleFavorite}
              onBook={() => setModalOpen(true)}
            />
          </div>
        </div>

        <RelatedItems currentId={equipment._id} related={related} />
      </main>

      <div
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-5 py-3 backdrop-blur lg:hidden"
        style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto flex max-w-[640px] items-center justify-between gap-4">
          <div>
            <span className="text-xl font-black">
              {formatPrice(equipment.price)}
            </span>
            <span className="text-xs text-ink-muted"> / {unit}</span>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            disabled={equipment.quantity <= 0}
            className={`rounded-full px-8 py-3 text-sm font-extrabold ${PRIMARY_BUTTON}`}
          >
            Book now
          </button>
        </div>
      </div>

      <Footer
        onSubscribe={(email) => showToast(`Subscribed ${email} to updates!`)}
      />

      {modalOpen ? (
        <BookingModal
          equipment={equipment}
          user={user}
          ownerName={owner?.name}
          onClose={closeModal}
        />
      ) : null}
    </div>
  )
}
