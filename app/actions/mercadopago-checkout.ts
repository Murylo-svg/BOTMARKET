"use server"

import { preference } from "@/lib/mercadopago"
import { createClient } from "@/lib/supabase/server"

export async function startCheckoutSession(planId: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    throw new Error("User not authenticated")
  }

  // Get plan details
  const { data: plan } = await supabase
    .from("plans")
    .select("id, name, price_cents, bot_id, bots(name, seller_id)")
    .eq("id", planId)
    .single()

  if (!plan) {
    throw new Error("Plan not found")
  }

  const preferenceData = {
    items: [
      {
        id: plan.id,
        title: `${plan.bots.name} - ${plan.name}`,
        description: `Subscribe to ${plan.bots.name} for 1 month`,
        unit_price: plan.price_cents / 100, // Convert cents to actual currency
        quantity: 1,
        currency_id: "BRL", // Brazilian Real (adjust if needed)
      },
    ],
    payer: {
      email: user.email,
    },
    back_urls: {
      success: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/success`,
      failure: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/failure`,
      pending: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/pending`,
    },
    auto_return: "approved",
    external_reference: `${user.id}-${plan.id}`,
    metadata: {
      plan_id: plan.id,
      user_id: user.id,
      bot_id: plan.bot_id,
    },
  }

  const response = await preference.create({ body: preferenceData })

  if (!response.id) {
    throw new Error("Failed to create Mercado Pago preference")
  }

  return response.init_point // Return Mercado Pago checkout URL
}

export async function getMercadoPagoPreferenceStatus(preferenceId: string) {
  try {
    const response = await preference.get({ id: preferenceId })
    return {
      status: response.status,
      payer_email: response.payer?.email,
      external_reference: response.external_reference,
    }
  } catch (error) {
    throw new Error("Failed to fetch preference status")
  }
}
