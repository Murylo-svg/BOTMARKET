import { createClient } from "./server"

export async function isAdmin(email: string): Promise<boolean> {
  const supabase = await createClient()

  const { data, error } = await supabase.from("admins").select("email").eq("email", email).single()

  if (error || !data) {
    return false
  }

  return true
}

export async function checkAdminAccess() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    return { isAdmin: false, user: null, email: null }
  }

  const adminStatus = await isAdmin(user.email!)

  return {
    isAdmin: adminStatus,
    user,
    email: user.email,
  }
}
