"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { SiteHeader } from "@/components/site-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { Search } from "lucide-react"

interface Bot {
  id: string
  nome: string
  descricao: string
  imagem_url: string | null
  icone: string
  destaque: boolean
}

interface Plano {
  id: string
  nome: string
  preco: number
  duracao_dias: number
}

interface BotComPlanos extends Bot {
  planos: Plano[]
}

export const dynamic = "force-dynamic"

export default function BotsPage() {
  const [bots, setBots] = useState<BotComPlanos[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const supabase = createClient()

  useEffect(() => {
    const loadBots = async () => {
      setIsLoading(true)
      try {
        let query = supabase
          .from("bots")
          .select(`
            id,
            nome,
            descricao,
            imagem_url,
            icone,
            destaque,
            planos:planos(id, nome, preco, duracao_dias)
          `)
          .eq("ativo", true)
          .order("destaque", { ascending: false })
          .order("criado_em", { ascending: false })

        if (searchQuery) {
          query = query.or(`nome.ilike.%${searchQuery}%,descricao.ilike.%${searchQuery}%`)
        }

        const { data: botsData } = await query

        setBots((botsData || []) as BotComPlanos[])
      } catch (error) {
        console.error("Erro ao carregar bots:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadBots()
  }, [searchQuery, supabase])

  return (
    <>
      <SiteHeader />
      <main className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="mb-12">
            <h1 className="text-4xl font-bold mb-2">Nossos Bots</h1>
            <p className="text-muted-foreground">Escolha o bot perfeito para o seu servidor Discord</p>
          </div>

          <div className="mb-8">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                type="text"
                placeholder="Buscar bots..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-64 bg-muted rounded-lg animate-pulse" />
              ))}
            </div>
          ) : bots.length > 0 ? (
            <div>
              <p className="text-sm text-muted-foreground mb-6">
                Mostrando {bots.length} bot{bots.length !== 1 ? "s" : ""}
              </p>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {bots.map((bot) => (
                  <Card key={bot.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between mb-2">
                        <div className="text-4xl">{bot.icone}</div>
                        {bot.destaque && (
                          <span className="px-2 py-1 bg-primary/10 text-primary text-xs font-semibold rounded">
                            Destaque
                          </span>
                        )}
                      </div>
                      <CardTitle>{bot.nome}</CardTitle>
                      <CardDescription>{bot.descricao}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {bot.planos && bot.planos.length > 0 ? (
                          <>
                            <div className="text-sm text-muted-foreground">
                              A partir de{" "}
                              <span className="text-lg font-bold text-foreground">
                                R$ {Math.min(...bot.planos.map((p) => p.preco)).toFixed(2)}
                              </span>
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {bot.planos.length} plano{bot.planos.length !== 1 ? "s" : ""} disponível
                              {bot.planos.length !== 1 ? "is" : ""}
                            </div>
                          </>
                        ) : (
                          <div className="text-sm text-muted-foreground">Planos em breve</div>
                        )}
                        <Button className="w-full" asChild>
                          <Link href={`/bots/${bot.id}`}>Ver Detalhes</Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="text-5xl mb-4">🔍</div>
              <h2 className="text-2xl font-bold mb-2">Nenhum bot encontrado</h2>
              <p className="text-muted-foreground mb-6 max-w-md">
                {searchQuery
                  ? "Tente ajustar sua busca para encontrar o que procura."
                  : "Ainda não há bots disponíveis. Volte em breve!"}
              </p>
              {searchQuery && (
                <Button variant="outline" onClick={() => setSearchQuery("")}>
                  Limpar Busca
                </Button>
              )}
            </div>
          )}
        </div>
      </main>
    </>
  )
}
