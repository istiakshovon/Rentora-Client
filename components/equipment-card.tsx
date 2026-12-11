import Image from "next/image"
import Link from "next/link"
import { ArrowRight, MapPin } from "lucide-react"

import { formatPrice } from "@/lib/format"
import type { Equipment } from "@/lib/types"

const RENTAL_UNIT: Record<string, string> = {
  Daily: "day",
  Weekly: "week",
  Monthly: "month",
}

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

/** "Canon EOS R50" becomes "CE" for the no-image fallback. */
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

type EquipmentCardProps = {
  equipment: Equipment
}

export function EquipmentCard({ equipment }: EquipmentCardProps) {
  const available = equipment.quantity > 0
  const rentalType = equipment.rentalType ?? "Daily"
  const unit = RENTAL_UNIT[rentalType] ?? "day"
  const image = equipment.image?.trim() ?? ""

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[21px] border border-[#eeede5] bg-white shadow-[0_4px_15px_rgba(40,55,35,0.045)] transition hover:-translate-y-1.5 hover:shadow-[0_18px_40px_rgba(23,99,49,0.16)]">
      <div
        className={`relative grid h-[190px] shrink-0 place-items-center overflow-hidden ${
          available ? "" : "[&_img]:grayscale"
        }`}
        style={gradientFor(equipment.category)}
      >
        {image ? (
          <Image
            src={image}
            alt={equipment.name}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <span className="text-4xl font-black tracking-tight text-[#2f5a35]/70">
            {initials(equipment.name)}
          </span>
        )}

        <span
          className={`absolute top-3 left-3 flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-extrabold tracking-wide text-white uppercase ${
            available ? "bg-[#72b84a]" : "bg-ink/80"
          }`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-white" />
          {available ? "Available" : "Unavailable"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-[10px] font-bold tracking-wider text-[#8b9788] uppercase">
          {equipment.category || "Uncategorized"}
        </p>
        <h3
          className="mt-1 truncate text-base font-extrabold text-[#263329]"
          title={equipment.name}
        >
          {equipment.name}
        </h3>
        <p className="mt-2 flex items-center gap-1 text-xs text-[#8c9689]">
          <MapPin size={13} />
          {equipment.location
            ? `${equipment.location}, Bangladesh`
            : "Location not set"}
        </p>

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between gap-2 border-t border-[#f0f0e9] pt-4">
            <div>
              <span className="text-[21px] font-black text-[#1b2a1d]">
                {formatPrice(equipment.price)}
              </span>
              <span className="text-[11px] text-[#899388]"> / {unit}</span>
            </div>
            <span className="rounded-full bg-brand-soft px-3 py-1 text-[11px] font-bold text-brand">
              {rentalType} rental
            </span>
          </div>

          <Link
            href={`/browse-products/${equipment._id}`}
            className="mt-4 flex w-full items-center justify-center rounded-xl bg-brand py-3 text-sm font-extrabold text-white transition hover:bg-brand-dark"
          >
            View Details{" "}
            <ArrowRight size={15} className="ml-1 inline align-middle" />
          </Link>
        </div>
      </div>
    </article>
  )
}
