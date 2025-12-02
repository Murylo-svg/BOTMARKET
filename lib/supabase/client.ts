import { createBrowserClient, type SupabaseClient } from "@supabase/ssr"

let client: SupabaseClient | null = null

export function createClient() {
  // Se já existe uma instância, retornar ela
  if (client) return client

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  // Durante o build, retornar um cliente mock
  if (!url || !key) {
    console.warn("[v0] Supabase credentials not found, using mock client")
    return null as any
  }

  // Criar e armazenar a instância única
  client = createBrowserClient(url, key)
  return client
}
