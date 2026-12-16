"use client"

import Image from "next/image"
import Link from "next/link"
import { useState, type ChangeEvent, type FormEvent, type ReactNode } from "react"
import {
  ArrowRight,
  Eye,
  EyeOff,
  ImageIcon,
  Lock,
  Mail,
  Upload,
  User,
  type LucideIcon,
} from "lucide-react"

import { AuthShowcase } from "./auth-showcase"
import { RentoraLogo } from "@/components/rentora-logo"
import { useRentora } from "@/components/rentora-provider"
import { authClient } from "@/lib/auth-client"
import { ROLES } from "@/lib/data"
import { uploadImageToImgbb } from "@/lib/imgbb"
import type { Role } from "@/lib/types"

type AuthMode = "signin" | "signup"

export type AuthFormData = {
  name: string
  email: string
  password: string
  role: Role
  image: string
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

/** Assignment rule: at least 6 chars, one uppercase and one lowercase letter. */
function validatePassword(password: string) {
  if (password.length < 6) {
    return "Password must be at least 6 characters long."
  }

  if (!/[A-Z]/.test(password)) {
    return "Password must include at least one uppercase letter."
  }

  if (!/[a-z]/.test(password)) {
    return "Password must include at least one lowercase letter."
  }

  return ""
}

function GoogleLogo() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.44a5.5 5.5 0 0 1-2.39 3.62v3h3.87c2.26-2.09 3.57-5.17 3.57-8.86z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.08 7.95-2.91l-3.87-3c-1.08.72-2.45 1.15-4.08 1.15-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.37-2.28V6.63H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.37l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.6 4.58 1.79l3.44-3.44C17.95 1.18 15.24 0 12 0A12 12 0 0 0 1.29 6.63l3.98 3.09C6.22 6.87 8.87 4.76 12 4.76z"
      />
    </svg>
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
    image: "",
  })
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isUploadingImage, setIsUploadingImage] = useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)
  const [passwordError, setPasswordError] = useState("")

  function updateField(
    field: "name" | "email" | "password" | "confirm" | "image"
  ) {
    return (event: ChangeEvent<HTMLInputElement>) => {
      setForm({ ...form, [field]: event.target.value })

      if (field === "password") {
        setPasswordError("")
      }
    }
  }

  async function handlePhotoFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""

    if (!file) {
      return
    }

    setIsUploadingImage(true)

    try {
      const url = await uploadImageToImgbb(file)
      setForm((current) => ({ ...current, image: url }))
      showToast("Profile photo uploaded.")
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : "Could not upload the photo. Please try again."
      )
    } finally {
      setIsUploadingImage(false)
    }
  }

  async function handleGoogle() {
    setIsGoogleLoading(true)

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
      })

      if (error) {
        showToast(
          error.message ||
            "Google sign-in failed. Make sure Google OAuth is configured."
        )
      }
    } catch {
      showToast("Google sign-in failed. Please try again.")
    } finally {
      setIsGoogleLoading(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isSignup && !form.name.trim()) {
      showToast("Please enter your full name.")
      return
    }

    if (isSignup) {
      const ruleError = validatePassword(form.password)

      if (ruleError) {
        setPasswordError(ruleError)
        showToast(ruleError)
        return
      }

      if (form.password !== form.confirm) {
        showToast("Passwords do not match. Please try again.")
        return
      }
    }

    setIsSubmitting(true)
    try {
      await onSubmit({
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
        image: form.image.trim(),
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

          <button
            type="button"
            onClick={handleGoogle}
            disabled={isGoogleLoading}
            className="mt-7 flex w-full items-center justify-center gap-2.5 rounded-xl border border-[#e5e9df] bg-white py-3.5 text-sm font-extrabold text-[#344236] transition hover:border-brand hover:bg-[#f7faf3] disabled:opacity-60"
          >
            <GoogleLogo />
            {isGoogleLoading
              ? "Connecting to Google…"
              : "Continue with Google"}
          </button>

          <div className="my-5 flex items-center gap-3 text-[11px] font-bold tracking-wide text-[#9aa496] uppercase">
            <span className="h-px flex-1 bg-[#e6eadf]" />
            Or use email
            <span className="h-px flex-1 bg-[#e6eadf]" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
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
              <div className="grid gap-2">
                <Field icon={ImageIcon} label="Photo (direct image link)">
                  <input
                    type="url"
                    value={form.image}
                    onChange={updateField("image")}
                    placeholder="https://example.com/photo.jpg"
                    className={INPUT_CLASS}
                  />
                </Field>

                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-xs font-bold text-brand transition hover:bg-brand-soft">
                    <Upload size={14} />
                    {isUploadingImage
                      ? "Uploading to imgbb…"
                      : "Or upload to imgbb"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoFile}
                      disabled={isUploadingImage}
                      className="sr-only"
                    />
                  </label>

                  {form.image ? (
                    <Image
                      src={form.image}
                      alt="Profile photo preview"
                      width={44}
                      height={44}
                      unoptimized
                      className="size-11 rounded-full border border-line object-cover"
                    />
                  ) : null}
                </div>
              </div>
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
                minLength={6}
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={updateField("password")}
                autoComplete={isSignup ? "new-password" : "current-password"}
                placeholder="At least 6 characters"
                className={INPUT_CLASS}
                aria-invalid={Boolean(passwordError)}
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

            {isSignup && passwordError ? (
              <p
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700"
              >
                {passwordError}
              </p>
            ) : null}

            {isSignup ? (
              <>
                <Field icon={Lock} label="Confirm password">
                  <input
                    required
                    minLength={6}
                    type={showPassword ? "text" : "password"}
                    value={form.confirm}
                    onChange={updateField("confirm")}
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    className={INPUT_CLASS}
                  />
                </Field>
                <p className="text-[11px] leading-45 text-[#879184]">
                  Password needs an uppercase letter, a lowercase letter and at
                  least 6 characters. By creating an account, you agree to our
                  Terms of Service and Privacy Policy.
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
                      "Password reset isn’t available yet. Please contact support."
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
