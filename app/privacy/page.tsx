import { SiteHeader } from "@/components/site-header"
import Link from "next/link"

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className="min-h-screen bg-background">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-4xl font-bold mb-8">Privacy Policy</h1>

          <div className="prose prose-invert space-y-6">
            <section>
              <h2 className="text-2xl font-bold mb-4">1. Information We Collect</h2>
              <p className="text-muted-foreground">BotMart collects information you provide directly, including:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Account information (email, username, password)</li>
                <li>Profile information (avatar, bio, display name)</li>
                <li>Payment information (processed securely through Mercado Pago)</li>
                <li>Communication data (support tickets, reviews)</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-4">2. How We Use Your Information</h2>
              <p className="text-muted-foreground">We use the information we collect to:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Provide and maintain the BotMart service</li>
                <li>Process payments and send related information</li>
                <li>Send you technical notices and support messages</li>
                <li>Respond to your comments and questions</li>
                <li>Improve and personalize your experience</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-4">3. Data Security</h2>
              <p className="text-muted-foreground">
                We take data security seriously. Your data is encrypted in transit using HTTPS and at rest in our
                Supabase database. Payment information is handled securely through Mercado Pago and never stored on our
                servers.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-4">4. Cookies</h2>
              <p className="text-muted-foreground">
                BotMart uses cookies to maintain your session and improve your experience. You can control cookie
                settings through your browser.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-4">5. Third-Party Services</h2>
              <p className="text-muted-foreground">
                We use third-party services including Mercado Pago for payments and Supabase for data storage. These
                services have their own privacy policies which we encourage you to review.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-4">6. Your Rights</h2>
              <p className="text-muted-foreground">
                You have the right to access, correct, or delete your personal data. Contact us to exercise these
                rights.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-4">7. Contact Us</h2>
              <p className="text-muted-foreground">
                If you have privacy concerns or questions, please{" "}
                <Link href="/contact" className="text-primary hover:underline">
                  contact us
                </Link>
                .
              </p>
            </section>
          </div>

          <div className="mt-12 pt-8 border-t">
            <p className="text-sm text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
          </div>
        </div>
      </main>
    </>
  )
}
