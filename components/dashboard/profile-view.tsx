import { redirect } from "next/navigation"

import {
  ProfileForm,
  type ProfileUserData,
} from "@/components/dashboard/profile-form"
import { getSession } from "@/lib/core/server"

/** Shared server wrapper used by customer, owner and admin profile routes. */
export async function ProfileView() {
  const session = await getSession()

  if (!session?.user) {
    redirect("/sign-in")
  }

  const user = session.user as typeof session.user & {
    phone?: string | null
    address?: string | null
  }

  const profile: ProfileUserData = {
    id: user.id,
    name: user.name ?? "",
    email: user.email ?? "",
    image: user.image ?? "",
    phone: user.phone ?? "",
    address: user.address ?? "",
    role: user.role ?? "Customer",
  }

  return <ProfileForm initialUser={profile} />
}
