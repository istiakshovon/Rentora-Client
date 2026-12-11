const CARD =
  "rounded-[24px] border border-[#eeede5] bg-white shadow-[0_4px_15px_rgba(40,55,35,0.045)]"

export default function EquipmentDetailsLoading() {
  return (
    <div className="min-h-screen bg-cream text-ink">
      <header className="sticky top-0 z-40 border-b border-line bg-cream/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between px-5 md:px-8">
          <div className="h-9 w-40 animate-pulse rounded-lg bg-[#e9e9df]" />
          <div className="hidden items-center gap-8 md:flex">
            <div className="h-4 w-12 animate-pulse rounded bg-[#e9e9df]" />
            <div className="h-4 w-12 animate-pulse rounded bg-[#e9e9df]" />
            <div className="h-4 w-20 animate-pulse rounded bg-[#e9e9df]" />
          </div>
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 animate-pulse rounded-full bg-[#e9e9df]" />
            <div className="h-10 w-10 animate-pulse rounded-full bg-[#e9e9df]" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1240px] px-5 pt-6 pb-28 md:px-8 lg:pb-0">
        <div className="h-4 w-64 animate-pulse rounded bg-[#e9e9df]" />

        <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
          <div className="min-w-0 space-y-6">
            <div className={`${CARD} p-2.5`}>
              <div className="aspect-[4/3] animate-pulse rounded-[18px] bg-[#e9e9df]" />
            </div>

            <div className={`${CARD} space-y-4 p-6 md:p-8`}>
              <div className="h-6 w-56 animate-pulse rounded bg-[#e9e9df]" />
              <div className="h-4 w-full animate-pulse rounded bg-[#eeeee6]" />
              <div className="h-4 w-11/12 animate-pulse rounded bg-[#eeeee6]" />
              <div className="h-4 w-9/12 animate-pulse rounded bg-[#eeeee6]" />
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {[0, 1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-[70px] animate-pulse rounded-2xl bg-cream"
                  />
                ))}
              </div>
            </div>

            <div className={`${CARD} space-y-4 p-6 md:p-8`}>
              <div className="h-6 w-64 animate-pulse rounded bg-[#e9e9df]" />
              {[0, 1, 2].map((item) => (
                <div key={item} className="flex gap-4">
                  <div className="h-10 w-10 shrink-0 animate-pulse rounded-xl bg-[#e9e9df]" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-40 animate-pulse rounded bg-[#e9e9df]" />
                    <div className="h-4 w-full animate-pulse rounded bg-[#eeeee6]" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={`${CARD} space-y-4 p-6`}>
            <div className="h-4 w-24 animate-pulse rounded bg-[#e9e9df]" />
            <div className="h-8 w-3/4 animate-pulse rounded bg-[#e9e9df]" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-[#eeeee6]" />
            <div className="mt-6 h-12 w-40 animate-pulse rounded bg-[#e9e9df]" />
            <div className="h-16 w-full animate-pulse rounded-2xl bg-cream" />
            <div className="h-12 w-full animate-pulse rounded-full bg-[#e9e9df]" />
            <div className="h-12 w-full animate-pulse rounded-full bg-cream" />
          </div>
        </div>
      </main>
    </div>
  )
}
