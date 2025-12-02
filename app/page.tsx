import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-background py-20 md:py-32">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="space-y-6">
                <h1 className="text-4xl md:text-5xl font-bold text-balance leading-tight">Bots Premium para Discord</h1>
                <p className="text-lg text-muted-foreground text-pretty max-w-lg">
                  Os melhores bots para o seu servidor Discord. Planos flexíveis e recursos exclusivos para levar seu
                  servidor ao próximo nível.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <Button size="lg" asChild>
                    <Link href="/bots">Ver Bots</Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild>
                    <Link href="/auth/login">Entrar</Link>
                  </Button>
                </div>
              </div>
              <div className="relative h-96 bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl flex items-center justify-center">
                <div className="text-6xl">🤖</div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 md:py-24 bg-muted/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Por Que Escolher Nossos Bots?</h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                Recursos profissionais para o seu servidor Discord
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: "💳",
                  title: "Pagamento Fácil",
                  description: "Sistema de pagamento integrado e seguro com Mercado Pago",
                },
                {
                  icon: "📊",
                  title: "Estatísticas",
                  description: "Acompanhe o desempenho e métricas do seu bot em tempo real",
                },
                {
                  icon: "🔐",
                  title: "Seguro e Confiável",
                  description: "Segurança de nível empresarial e 99.9% de uptime",
                },
                {
                  icon: "👥",
                  title: "Comunidade",
                  description: "Conecte-se com outros usuários e compartilhe experiências",
                },
                {
                  icon: "⚡",
                  title: "Integração Rápida",
                  description: "Adicione o bot ao seu servidor em minutos",
                },
                {
                  icon: "🎯",
                  title: "Planos Flexíveis",
                  description: "Escolha o plano que melhor se adapta às suas necessidades",
                },
              ].map((feature, i) => (
                <div key={i} className="p-6 rounded-xl border bg-card">
                  <div className="text-3xl mb-3">{feature.icon}</div>
                  <h3 className="font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 md:py-24 bg-primary text-primary-foreground">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold">Pronto para Começar?</h2>
            <p className="text-lg opacity-90">Junte-se a centenas de servidores que já usam nossos bots</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6">
              <Button size="lg" variant="secondary" asChild>
                <Link href="/auth/sign-up">Cadastre-se Agora</Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary bg-transparent"
                asChild
              >
                <Link href="/bots">Ver Bots</Link>
              </Button>
            </div>
          </div>
        </section>

        <footer className="border-t bg-muted/30 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-4 gap-8 mb-8">
              <div>
                <h3 className="font-bold mb-4">Bots Premium</h3>
                <p className="text-sm text-muted-foreground">Marketplace profissional de bots Discord</p>
              </div>
              <div>
                <h4 className="font-semibold mb-4">Produto</h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <Link href="/bots" className="text-muted-foreground hover:text-foreground">
                      Bots
                    </Link>
                  </li>
                  <li>
                    <Link href="/planos" className="text-muted-foreground hover:text-foreground">
                      Planos
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-4">Recursos</h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <Link href="#" className="text-muted-foreground hover:text-foreground">
                      Blog
                    </Link>
                  </li>
                  <li>
                    <Link href="#" className="text-muted-foreground hover:text-foreground">
                      Documentação
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-4">Legal</h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <Link href="/termos" className="text-muted-foreground hover:text-foreground">
                      Termos
                    </Link>
                  </li>
                  <li>
                    <Link href="/privacidade" className="text-muted-foreground hover:text-foreground">
                      Privacidade
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
            <div className="border-t pt-8">
              <p className="text-sm text-muted-foreground text-center">
                © 2025 Bots Premium. Todos os direitos reservados.
              </p>
            </div>
          </div>
        </footer>
      </main>
    </>
  )
}
