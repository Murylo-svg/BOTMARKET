import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get("code")
  const next = searchParams.get("next") ?? "/bots"

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      const url = new URL(request.url)
      url.pathname = next
      url.search = ""
      return NextResponse.redirect(url)
    }
  }

  return NextResponse.redirect(new URL("/auth/error", request.url))
}
