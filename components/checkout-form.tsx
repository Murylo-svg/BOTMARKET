"use client"

import { useEffect, useState } from "react"
import { startCheckoutSession } from "@/app/actions/mercadopago-checkout"
import { Button } from "@/components/ui/button"

interface CheckoutFormProps {
  planId: string
  onSuccess?: () => void
  onError?: (error: string) => void
}

export function CheckoutForm({ planId, onSuccess, onError }: CheckoutFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const initializeCheckout = async () => {
      try {
        setIsLoading(true)
        setError(null)
        const url = await startCheckoutSession(planId)
        setCheckoutUrl(url)
      } catch (err: any) {
        const errorMessage = err.message || "Failed to initialize checkout"
        setError(errorMessage)
        onError?.(errorMessage)
      } finally {
        setIsLoading(false)
      }
    }

    initializeCheckout()
  }, [planId, onError])

  const handleCheckout = () => {
    if (checkoutUrl) {
      window.location.href = checkoutUrl
    }
  }

  if (error) {
    return (
      <div className="rounded-lg border border-destructive bg-destructive/10 p-4">
        <p className="text-sm text-destructive">{error}</p>
        <Button onClick={() => window.location.reload()} className="mt-2">
          Try Again
        </Button>
      </div>
    )
  }

  if (!checkoutUrl) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">You will be redirected to Mercado Pago to complete your payment</p>
      <Button onClick={handleCheckout} disabled={isLoading} size="lg" className="w-full">
        {isLoading ? "Preparing checkout..." : "Continue to Mercado Pago"}
      </Button>
    </div>
  )
}
