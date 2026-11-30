import { FEATURES } from "@/lib/data"

export function WhyRentora() {
  return (
    <section id="why-us" className="bg-brand-soft py-16">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="mx-auto mb-10 max-w-xl text-center">
          <span className="text-xs font-extrabold tracking-[.2em] text-[#52814b] uppercase">
            Why Rentora BD
          </span>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-[#1c2c20]">
            A smarter way to rent
          </h2>
          <p className="mt-3 text-sm leading-6 text-[#6e7b6c]">
            Everything you need to make renting simple, safe and stress-free.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {FEATURES.map((feature) => {
            const FeatureIcon = feature.icon

            return (
              <div
                key={feature.title}
                className="rounded-3xl border border-[#e2eadb] bg-white p-7 text-center transition hover:-translate-y-1 hover:shadow-lg"
              >
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-brand-tint to-[#cfe3bd] text-brand">
                  <FeatureIcon size={27} />
                </span>
                <h3 className="mt-4 text-lg font-extrabold">{feature.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-[#788477]">
                  {feature.text}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
