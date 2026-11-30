import { Camera, Heart, Laptop, ShieldCheck, Tent, Zap } from "lucide-react"

type AuthShowcaseProps = {
  isSignup: boolean
}

export function AuthShowcase({ isSignup }: AuthShowcaseProps) {
  return (
    <div className="relative hidden min-h-[610px] flex-col justify-between overflow-hidden rounded-[36px] bg-[linear-gradient(145deg,#f8f7eb,#e8f1dc_65%,#d8e9c8)] p-10 lg:flex">
      <div className="absolute top-12 -right-24 h-80 w-80 rounded-full bg-white/40 blur-2xl" />

      <div className="relative max-w-lg">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#d8e6c8] bg-brand-tint px-4 py-2 text-xs font-bold text-brand">
          <ShieldCheck size={15} /> RENT · USE · RETURN
        </span>

        <h1 className="mt-8 text-6xl leading-[1.05] font-black tracking-[-2px]">
          {isSignup ? (
            <>
              Create Your <span className="text-brand">Account.</span>
            </>
          ) : (
            <>
              Welcome <span className="text-brand">Back!</span>
            </>
          )}
        </h1>

        <p className="mt-5 max-w-md text-lg leading-8 text-[#59645a]">
          {isSignup
            ? "Join Rentora BD and discover a smarter, easier way to rent the things you need."
            : "Sign in to continue your rental journey. Your next great find is just around the corner."}
        </p>

        <div className="mt-8 grid max-w-md grid-cols-3 gap-3 text-center text-xs font-bold text-[#3e4c40]">
          <div className="rounded-2xl bg-white/75 p-4 shadow-sm">
            <Zap size={24} className="mx-auto mb-2 block text-brand" />
            Quick
          </div>
          <div className="rounded-2xl bg-white/75 p-4 shadow-sm">
            <ShieldCheck size={24} className="mx-auto mb-2 block text-brand" />
            Safe
          </div>
          <div className="rounded-2xl bg-white/75 p-4 shadow-sm">
            <Heart size={24} className="mx-auto mb-2 block text-brand" />
            Easy
          </div>
        </div>
      </div>

      <div className="relative grid grid-cols-3 gap-4">
        <div className="rounded-3xl border-4 border-white/80 bg-white/70 p-5 shadow-lg">
          <Camera
            size={54}
            strokeWidth={1.6}
            className="mx-auto block text-[#315c38]"
          />
          <p className="mt-3 text-center text-xs font-bold">Cameras</p>
        </div>
        <div className="rounded-3xl border-4 border-white/80 bg-white/70 p-5 shadow-lg">
          <Laptop
            size={54}
            strokeWidth={1.6}
            className="mx-auto block text-[#315c38]"
          />
          <p className="mt-3 text-center text-xs font-bold">Electronics</p>
        </div>
        <div className="rounded-3xl border-4 border-white/80 bg-white/70 p-5 shadow-lg">
          <Tent
            size={54}
            strokeWidth={1.6}
            className="mx-auto block text-[#315c38]"
          />
          <p className="mt-3 text-center text-xs font-bold">Outdoor</p>
        </div>
      </div>

      <p className="relative mt-8 text-xs font-semibold tracking-wide text-[#71806e]">
        RENT SMART. LIVE BETTER. — RENTORA BD
      </p>
    </div>
  )
}
