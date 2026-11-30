"use client"

import Link from "next/link"
import { useState, type ChangeEvent, type FormEvent, type ReactNode } from "react"
import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
  type LucideIcon,
} from "lucide-react"

import { AuthShowcase } from "./auth-showcase"
import { RentoraLogo } from "@/components/rentora-logo"
import { useRentora } from "@/components/rentora-provider"
import { ROLES } from "@/lib/data"
import type { Role } from "@/lib/types"

type AuthMode = "signin" | "signup"

export type AuthFormData = {
  name: string
  email: string
  password: string
  role: Role
}

export type AuthPageProps = {
  mode: AuthMode
  onSubmit: (data: AuthFormData) => void | Promise<void>
}

type FieldProps = {
  icon: LucideIcon
  label: string
  children: ReactNode
}

const INPUT_CLASS =
  "w-full bg-transparent text-sm outline-none placeholder:text-[#adb5a9]"

function Field({ icon: FieldIcon, label, children }: FieldProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-bold text-[#526052]">
        {label}
      </span>
      <span className="flex items-center gap-3 rounded-xl border border-[#e5e9df] bg-white px-4 py-3.5 focus-within:border-brand">
        <FieldIcon size={17} className="text-[#8d9a89]" />
        {children}
      </span>
    </label>
  )
}

export function AuthPage({ mode, onSubmit }: AuthPageProps) {
  const { showToast } = useRentora()
  const isSignup = mode === "signup"

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
    role: "Customer" as Role,
  })
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function updateField(field: "name" | "email" | "password" | "confirm") {
    return (event: ChangeEvent<HTMLInputElement>) => {
      setForm({ ...form, [field]: event.target.value })
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isSignup && !form.name.trim()) {
      showToast("Please enter your full name.")
      return
    }

    if (isSignup && form.password !== form.confirm) {
      showToast("Passwords do not match. Please try again.")
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit({
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f4f7ed] text-ink selection:bg-[#d9e9ce]">
      <header className="border-b border-line bg-[#fffefa]">
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 md:px-10">
          <Link href="/" aria-label="Rentora BD home">
            <RentoraLogo />
          </Link>
          <Link
            href="/"
            className="text-sm font-semibold text-[#526052] hover:text-brand"
          >
            Back to home
          </Link>
        </div>
      </header>

      <section className="mx-auto grid max-w-[1280px] items-center gap-12 px-5 py-12 lg:grid-cols-[1fr_500px] lg:px-10">
        <AuthShowcase isSignup={isSignup} />

        <div className="mx-auto w-full max-w-[500px] rounded-[30px] border border-[#e8ebdf] bg-[#fffefa] p-7 shadow-[0_20px_70px_rgba(40,70,38,.10)] sm:p-10">
          <RentoraLogo className="mb-6 h-8 w-auto" />

          <h2 className="text-3xl font-black tracking-tight">
            {isSignup ? "Create your account" : "Sign in to your account"}
          </h2>
          <p className="mt-2 text-sm text-[#7d8879]">
            {isSignup
              ? "A few details and you’re ready to explore."
              : "Welcome back! Enter your details below."}
          </p>

          <div
            role="tablist"
            className="mt-7 grid grid-cols-2 rounded-2xl bg-[#edf2e8] p-1"
          >
            <Link
              href="/sign-in"
              role="tab"
              aria-selected={mode === "signin"}
              className={`rounded-xl py-3 text-center text-sm font-extrabold transition ${
                mode === "signin"
                  ? "bg-white text-brand shadow-sm"
                  : "text-[#82907e] hover:text-brand"
              }`}
            >
              Sign In
            </Link>
            <Link
              href="/sign-up"
              role="tab"
              aria-selected={mode === "signup"}
              className={`rounded-xl py-3 text-center text-sm font-extrabold transition ${
                mode === "signup"
                  ? "bg-white text-brand shadow-sm"
                  : "text-[#82907e] hover:text-brand"
              }`}
            >
              Sign Up
            </Link>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            {isSignup && (
              <Field icon={User} label="Full name">
                <input
                  required
                  value={form.name}
                  onChange={updateField("name")}
                  autoComplete="name"
                  placeholder="Enter your full name"
                  className={INPUT_CLASS}
                />
              </Field>
            )}

            {isSignup && (
              <div>
                <span className="mb-2 block text-xs font-bold text-[#526052]">
                  I want to
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {ROLES.map((item) => (
                    <button
                      type="button"
                      key={item.role}
                      onClick={() => setForm({ ...form, role: item.role })}
                      aria-pressed={form.role === item.role}
                      className={`rounded-xl border px-3 py-3 text-left text-xs font-bold transition ${
                        form.role === item.role
                          ? "border-brand bg-[#edf4e8] text-brand"
                          : "border-[#e5e9df] bg-white text-[#657064]"
                      }`}
                    >
                      {item.role}
                      <span className="block text-[10px] font-semibold opacity-70">
                        {item.description}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <Field icon={Mail} label="Email address">
              <input
                required
                type="email"
                value={form.email}
                onChange={updateField("email")}
                autoComplete="email"
                placeholder="you@example.com"
                className={INPUT_CLASS}
              />
            </Field>

            <Field icon={Lock} label="Password">
              <input
                required
                minLength={8}
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={updateField("password")}
                autoComplete={isSignup ? "new-password" : "current-password"}
                placeholder="At least 8 characters"
                className={INPUT_CLASS}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Show or hide password"
                className="text-[#8d9a89] hover:text-brand"
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </Field>

            {isSignup ? (
              <>
                <Field icon={Lock} label="Confirm password">
                  <input
                    required
                    minLength={8}
                    type={showPassword ? "text" : "password"}
                    value={form.confirm}
                    onChange={updateField("confirm")}
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    className={INPUT_CLASS}
                  />
                </Field>
                <p className="text-[11px] leading-5 text-[#879184]">
                  By creating an account, you agree to our Terms of Service and
                  Privacy Policy.
                </p>
              </>
            ) : (
              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 text-[#657064]">
                  <input type="checkbox" className="accent-brand" /> Remember me
                </label>
                <button
                  type="button"
                  onClick={() =>
                    showToast(
                      "Password reset isn’t available yet. Please contact support.",
                    )
                  }
                  className="font-bold text-brand hover:underline"
                >
                  Forgot password?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-brand py-4 text-sm font-extrabold text-white shadow-[0_7px_16px_rgba(23,99,49,.16)] transition hover:bg-brand-dark disabled:opacity-60"
            >
              {isSignup ? "Create Account" : "Sign In"}
              <ArrowRight size={16} className="ml-1 inline align-middle" />
            </button>
          </form>

          <p className="mt-7 text-center text-xs text-[#7e897c]">
            {isSignup ? "Already have an account?" : "Don’t have an account?"}{" "}
            <Link
              href={isSignup ? "/sign-in" : "/sign-up"}
              className="font-extrabold text-brand hover:underline"
            >
              {isSignup ? "Sign In" : "Sign Up"}
            </Link>
          </p>
        </div>
      </section>
    </div>
  )
}