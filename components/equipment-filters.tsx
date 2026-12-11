"use client"

export type AvailabilityFilter = "all" | "available" | "unavailable"
export type SortFilter = "recent" | "low" | "high"

export type EquipmentFilters = {
  name: string
  location: string
  category: string
  type: string
  min: string
  max: string
  availability: AvailabilityFilter
  sort: SortFilter
}

export const DEFAULT_FILTERS: EquipmentFilters = {
  name: "",
  location: "",
  category: "all",
  type: "all",
  min: "",
  max: "",
  availability: "all",
  sort: "recent",
}

const FILTER_LABEL =
  "mb-2.5 block text-xs font-extrabold uppercase tracking-wider text-[#6d7a6a]"

const AVAILABILITY_OPTIONS: [string, string][] = [
  ["all", "All"],
  ["available", "Available"],
  ["unavailable", "Unavailable"],
]

type SegmentProps = {
  options: [string, string][]
  value: string
  onChange: (value: string) => void
}

function Segment({ options, value, onChange }: SegmentProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(([id, label]) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          aria-pressed={value === id}
          className={`rounded-full px-3.5 py-2 text-xs font-bold transition ${
            value === id
              ? "bg-brand text-white"
              : "border border-[#e4e9de] bg-white text-[#617061] hover:bg-[#f3f7ed]"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

type FilterPanelProps = {
  filters: EquipmentFilters
  categories: string[]
  rentalTypes: string[]
  onChange: (patch: Partial<EquipmentFilters>) => void
  onReset: () => void
}

export function FilterPanel({
  filters,
  categories,
  rentalTypes,
  onChange,
  onReset,
}: FilterPanelProps) {
  const categoryOptions: [string, string][] = [
    ["all", "All"],
    ...categories.map((category): [string, string] => [category, category]),
  ]

  const rentalTypeOptions: [string, string][] = [
    ["all", "Any"],
    ...rentalTypes.map((type): [string, string] => [type, type]),
  ]

  return (
    <div className="space-y-6 rounded-[22px] border border-[#eeede5] bg-white p-5 shadow-[0_4px_15px_rgba(40,55,35,0.045)]">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-black">Filters</h3>
        <button
          type="button"
          onClick={onReset}
          className="text-xs font-bold text-brand hover:underline"
        >
          Reset all
        </button>
      </div>

      <div>
        <span className={FILTER_LABEL}>Category</span>
        <Segment
          options={categoryOptions}
          value={filters.category}
          onChange={(category) => onChange({ category })}
        />
      </div>

      <div>
        <span className={FILTER_LABEL}>Rental type</span>
        <Segment
          options={rentalTypeOptions}
          value={filters.type}
          onChange={(type) => onChange({ type })}
        />
      </div>

      <div>
        <span className={FILTER_LABEL}>Price range</span>
        <div className="flex items-center gap-2">
          <label className="flex min-w-0 flex-1 items-center gap-1.5 rounded-xl border border-[#e5e9df] bg-white px-3 py-2.5 focus-within:border-brand">
            <span className="text-xs font-bold text-[#8d9a89]">৳</span>
            <input
              type="number"
              min="0"
              inputMode="numeric"
              value={filters.min}
              onChange={(event) => onChange({ min: event.target.value })}
              placeholder="Min"
              aria-label="Minimum price"
              className="w-full min-w-0 bg-transparent text-sm text-ink outline-none"
            />
          </label>

          <label className="flex min-w-0 flex-1 items-center gap-1.5 rounded-xl border border-[#e5e9df] bg-white px-3 py-2.5 focus-within:border-brand">
            <span className="text-xs font-bold text-[#8d9a89]">৳</span>
            <input
              type="number"
              min="0"
              inputMode="numeric"
              value={filters.max}
              onChange={(event) => onChange({ max: event.target.value })}
              placeholder="Max"
              aria-label="Maximum price"
              className="w-full min-w-0 bg-transparent text-sm text-ink outline-none"
            />
          </label>
        </div>
      </div>

      <div>
        <span className={FILTER_LABEL}>Availability</span>
        <Segment
          options={AVAILABILITY_OPTIONS}
          value={filters.availability}
          onChange={(availability) =>
            onChange({ availability: availability as AvailabilityFilter })
          }
        />
      </div>
    </div>
  )
}
