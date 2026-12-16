export default function Loading() {
  return (
    <div className="grid min-h-screen place-items-center bg-cream px-5 text-center">
      <div role="status" aria-live="polite">
        <div
          aria-hidden="true"
          className="mx-auto size-10 animate-spin rounded-full border-4 border-brand-soft border-t-brand"
        />
        <p className="mt-4 text-sm font-bold text-ink-muted">
          Loading Rentora…
        </p>
      </div>
    </div>
  )
}
