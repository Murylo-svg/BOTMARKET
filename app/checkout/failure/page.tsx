"use client"

import { useRouter } from "next/navigation"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { XCircle } from "lucide-react"

export default function FailurePage() {
  const router = useRouter()

  return (
    <>
      <SiteHeader />
      <main className="min-h-screen bg-background py-12">
        <div className="max-w-2xl mx-auto px-4">
          <div className="text-center space-y-6">
            <div className="flex justify-center">
              <div className="rounded-full bg-red-100 p-4">
                <XCircle className="h-12 w-12 text-red-600" />
              </div>
            </div>
            <div>
              <h1 className="text-3xl font-bold mb-2">Payment Failed</h1>
              <p className="text-muted-foreground">
                Unfortunately, your payment could not be processed. Please check your payment details and try again.
              </p>
            </div>
            <div className="flex flex-col gap-3 mt-8">
              <Button onClick={() => router.back()} size="lg">
                Try Again
              </Button>
              <Button onClick={() => router.push("/contact")} variant="outline" size="lg">
                Contact Support
              </Button>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
