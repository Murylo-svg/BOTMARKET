import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const body = await request.json()

    // Mercado Pago sends different notification types
    // topic can be: "payment", "plan", "subscription", "invoice"
    const { topic, id } = body

    if (topic !== "payment") {
      return NextResponse.json({ received: true })
    }

    const paymentId = id
    const mpAccessToken = process.env.MERCADOPAGO_ACCESS_TOKEN

    const mpResponse = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
      headers: {
        Authorization: `Bearer ${mpAccessToken}`,
      },
    })

    if (!mpResponse.ok) {
      throw new Error("Failed to fetch payment details from Mercado Pago")
    }

    const payment = await mpResponse.json()

    // Verify the payment status and metadata
    if (payment.status !== "approved") {
      return NextResponse.json({ received: true })
    }

    // Extract metadata from external_reference (format: user_id-plan_id)
    const [user_id, plan_id] = payment.external_reference?.split("-") || []

    if (!user_id || !plan_id) {
      console.error("Invalid external_reference format")
      return NextResponse.json({ received: true })
    }

    const supabase = await createClient()

    const { data: existingSubscription } = await supabase
      .from("subscriptions")
      .select("id")
      .eq("user_id", user_id)
      .eq("plan_id", plan_id)
      .single()

    if (existingSubscription) {
      // Update existing subscription
      await supabase
        .from("subscriptions")
        .update({
          status: "active",
          mercadopago_payment_id: payment.id,
          current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        })
        .eq("id", existingSubscription.id)
    } else {
      // Create new subscription
      await supabase.from("subscriptions").insert({
        user_id,
        plan_id,
        status: "active",
        mercadopago_payment_id: payment.id,
        current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      })
    }

    return NextResponse.json({ received: true })
  } catch (error: any) {
    console.error("Webhook error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
