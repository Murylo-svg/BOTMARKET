"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Check } from "lucide-react"
import { useRouter } from "next/navigation"

interface PlanCardProps {
  id: string
  name: string
  description?: string
  price_cents: number
  features: string[]
  is_popular?: boolean
  onSubscribe?: (planId: string) => void
  isSubscribed?: boolean
  botId?: string
}

export function PlanCard({
  id,
  name,
  description,
  price_cents,
  features,
  is_popular,
  onSubscribe,
  isSubscribed,
  botId,
}: PlanCardProps) {
  const price = (price_cents / 100).toFixed(2)
  const router = useRouter()

  const handleSubscribe = () => {
    if (onSubscribe) {
      onSubscribe(id)
    } else {
      // Navigate to checkout
      router.push(`/checkout/${id}`)
    }
  }

  return (
    <Card className={is_popular ? "ring-2 ring-primary relative" : ""}>
      {is_popular && <Badge className="absolute -top-2 left-1/2 transform -translate-x-1/2">Most Popular</Badge>}
      <CardHeader>
        <CardTitle>{name}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        <div className="mt-4">
          <span className="text-3xl font-bold">${price}</span>
          <span className="text-muted-foreground">/month</span>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <Button
          className="w-full"
          variant={is_popular ? "default" : "outline"}
          disabled={isSubscribed}
          onClick={handleSubscribe}
        >
          {isSubscribed ? "Currently Subscribed" : "Subscribe Now"}
        </Button>
        <div className="space-y-3">
          {features.map((feature, i) => (
            <div key={i} className="flex items-start gap-3">
              <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
              <span className="text-sm">{feature}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
