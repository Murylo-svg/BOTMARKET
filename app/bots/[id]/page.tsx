"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Check } from "lucide-react"
import Link from "next/link"

interface Bot {
  id: string
  nome: string
  descricao: string
  descricao_longa: string | null
  imagem_url: string | null
  icone: string
  destaque: boolean
}

interface Plano {
  id: string
  nome: string
  descricao: string | null
  preco: number
  duracao_dias: number
  recursos: string[]
  ativo: boolean
}

export const dynamic = "force-dynamic"

export default function BotDetailPage() {
  const params = useParams()
  const router = useRouter()
  const botId = params.id as string
  const supabase = createClient()

  const [bot, setBot] = useState<Bot | null>(null)
  const [planos, setPlanos] = useState<Plano[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        // Buscar bot
        const { data: botData, error: botError } = await supabase
          .from("bots")
          .select("*")
          .eq("id", botId)
          .eq("ativo", true)
          .single()

        if (botError) throw botError

        setBot(botData)

        // Buscar planos do bot
        const { data: planosData } = await supabase
          .from("planos")
          .select("*")
          .eq("bot_id", botId)
          .eq("ativo", true)
          .order("preco")

        setPlanos(planosData || [])
      } catch (error) {
        console.error("[v0] Erro ao carregar bot:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [botId, supabase])

  if (isLoading) {
    return (
      <>
        <SiteHeader />
        <main className="min-h-screen bg-background py-12">
          <div className="max-w-5xl mx-auto px-4">
            <div className="space-y-8">
              <div className="h-32 bg-muted rounded-lg animate-pulse" />
              <div className="h-96 bg-muted rounded-lg animate-pulse" />
            </div>
          </div>
        </main>
      </>
    )
  }

  if (!bot) {
    return (
      <>
        <SiteHeader />
        <main className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-2">Bot não encontrado</h1>
            <p className="text-muted-foreground mb-6">Este bot não existe ou foi removido.</p>
            <Button asChild>
              <Link href="/bots">Voltar para Bots</Link>
            </Button>
          </div>
        </main>
      </>
    )
  }

  return (
    <>
      <SiteHeader />
      <main className="min-h-screen bg-background">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Button variant="ghost" className="mb-6" asChild>
            <Link href="/bots">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Link>
          </Button>

          {/* Cabeçalho do Bot */}
          <div className="mb-12">
            <div className="flex gap-6 items-start mb-6">
              <div className="text-6xl">{bot.icone}</div>
              <div className="flex-1">
                <h1 className="text-4xl font-bold mb-2">{bot.nome}</h1>
                {bot.destaque && <Badge className="mb-3">Em Destaque</Badge>}
                <p className="text-lg text-muted-foreground">{bot.descricao}</p>
              </div>
            </div>

            {bot.descricao_longa && (
              <Card className="mb-8">
                <CardHeader>
                  <CardTitle>Sobre este Bot</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground whitespace-pre-wrap">{bot.descricao_longa}</p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Planos */}
          <div>
            <h2 className="text-3xl font-bold mb-6">Escolha seu Plano</h2>
            {planos.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {planos.map((plano) => (
                  <Card key={plano.id} className="hover:shadow-lg transition-shadow flex flex-col">
                    <CardHeader>
                      <CardTitle>{plano.nome}</CardTitle>
                      {plano.descricao && <CardDescription>{plano.descricao}</CardDescription>}
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col">
                      <div className="mb-6">
                        <div className="text-3xl font-bold mb-1">R$ {plano.preco.toFixed(2)}</div>
                        <div className="text-sm text-muted-foreground">
                          {plano.duracao_dias === 30 && "por mês"}
                          {plano.duracao_dias === 90 && "por 3 meses"}
                          {plano.duracao_dias === 180 && "por 6 meses"}
                          {plano.duracao_dias === 365 && "por ano"}
                          {![30, 90, 180, 365].includes(plano.duracao_dias) && `por ${plano.duracao_dias} dias`}
                        </div>
                      </div>

                      {plano.recursos && plano.recursos.length > 0 && (
                        <ul className="space-y-2 mb-6 flex-1">
                          {plano.recursos.map((recurso, index) => (
                            <li key={index} className="flex items-start gap-2 text-sm">
                              <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                              <span>{recurso}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <Button className="w-full" asChild>
                        <Link href={`/auth/login?redirect=/bots/${bot.id}`}>Assinar Agora</Link>
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="pt-12 pb-12 text-center">
                  <p className="text-muted-foreground">Nenhum plano disponível no momento</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </>
  )
}
