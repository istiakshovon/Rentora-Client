import { formatPrice } from "@/lib/format"

type MonthlyChartProps = {
  title: string
  subtitle: string
  data: { label: string; value: number }[]
  format?: "currency" | "number"
}

/**
 * Lightweight CSS bar chart so no heavy chart library is needed.
 * Data is already grouped by month on the backend.
 */
export function MonthlyChart({
  title,
  subtitle,
  data,
  format = "number",
}: MonthlyChartProps) {
  const maxValue = Math.max(1, ...data.map((point) => point.value))
  const total = data.reduce((sum, point) => sum + point.value, 0)

  function displayValue(value: number) {
    return format === "currency" ? formatPrice(value) : String(value)
  }

  return (
    <section className="rounded-[24px] border border-line bg-white p-5 shadow-[0_1px_2px_rgba(23,99,49,0.04),0_14px_36px_-24px_rgba(23,99,49,0.25)] md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-ink">{title}</h2>
          <p className="mt-1 text-xs text-ink-muted">{subtitle}</p>
        </div>
        <p className="rounded-full bg-brand-soft px-3 py-1.5 text-xs font-extrabold text-brand">
          Total: {displayValue(total)}
        </p>
      </div>

      {data.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-line bg-cream px-5 py-10 text-center text-sm text-ink-muted">
          No monthly activity yet.
        </p>
      ) : (
        <div
          role="img"
          aria-label={`${title}. ${data
            .map((point) => `${point.label}: ${displayValue(point.value)}`)
            .join(", ")}`}
          className="mt-6 overflow-x-auto"
        >
          <div className="flex h-56 min-w-[420px] items-end gap-3 border-b border-line px-1 pb-1">
            {data.map((point) => {
              const height = Math.max(
                point.value > 0 ? 8 : 2,
                Math.round((point.value / maxValue) * 100)
              )

              return (
                <div
                  key={point.label}
                  className="flex h-full min-w-[38px] flex-1 flex-col items-center justify-end gap-2"
                  title={`${point.label}: ${displayValue(point.value)}`}
                >
                  <span className="text-[10px] font-extrabold text-ink-muted">
                    {format === "currency" && point.value >= 1000
                      ? `${Math.round(point.value / 1000)}k`
                      : point.value}
                  </span>
                  <div className="flex h-[150px] w-full items-end justify-center">
                    <div
                      className="w-full max-w-[42px] rounded-t-xl bg-gradient-to-t from-brand to-[#4b9b4d] transition-all"
                      style={{ height: `${height}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          <div className="flex min-w-[420px] gap-3 px-1 pt-2">
            {data.map((point) => (
              <span
                key={`${point.label}-label`}
                className="min-w-[38px] flex-1 text-center text-[10px] font-bold text-ink-muted"
              >
                {point.label}
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
