"use client"

export const dynamic = "force-dynamic"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { SiteHeader } from "@/components/site-header"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Plus, Pencil, Trash2, DollarSign, Shield, UserPlus } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

interface Bot {
  id: string
  nome: string
  descricao: string
  descricao_longa: string | null
  imagem_url: string | null
  icone: string
  destaque: boolean
  ativo: boolean
  criado_em: string
}

interface Plano {
  id: string
  bot_id: string
  nome: string
  descricao: string | null
  preco: number
  duracao_dias: number
  recursos: string[]
  ativo: boolean
}

interface Admin {
  id: string
  email: string
  created_at: string
  created_by: string | null
}

export default function AdminPage() {
  const [user, setUser] = useState<any>(null)
  const [bots, setBots] = useState<Bot[]>([])
  const [planos, setPlanos] = useState<Plano[]>([])
  const [admins, setAdmins] = useState<Admin[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const [selectedBot, setSelectedBot] = useState<Bot | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [planoDialogOpen, setPlanoDialogOpen] = useState(false)
  const [adminDialogOpen, setAdminDialogOpen] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const loadData = async () => {
      try {
        const {
          data: { user: authUser },
        } = await supabase.auth.getUser()

        if (!authUser) {
          router.push("/auth/login")
          return
        }

        setUser(authUser)

        // Verificar se é admin
        const { data: adminData } = await supabase.from("admins").select("email").eq("email", authUser.email!).single()

        if (!adminData) {
          router.push("/auth/error?error=access_denied")
          return
        }

        setIsAdmin(true)

        // Carregar bots
        const { data: botsData } = await supabase.from("bots").select("*").order("criado_em", { ascending: false })

        setBots(botsData || [])

        // Carregar planos
        const { data: planosData } = await supabase.from("planos").select("*").order("preco", { ascending: true })

        setPlanos(planosData || [])

        const { data: adminsData } = await supabase.from("admins").select("*").order("created_at", { ascending: false })

        setAdmins(adminsData || [])
      } catch (error) {
        console.error("[v0] Error loading admin data:", error)
        router.push("/")
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [router, supabase])

  const handleSaveBot = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    const botData = {
      nome: formData.get("nome") as string,
      descricao: formData.get("descricao") as string,
      descricao_longa: formData.get("descricao_longa") as string,
      imagem_url: formData.get("imagem_url") as string,
      icone: formData.get("icone") as string,
      destaque: formData.get("destaque") === "on",
      ativo: formData.get("ativo") === "on",
      criado_por: user.email,
    }

    try {
      if (selectedBot) {
        // Atualizar bot existente
        const { error } = await supabase.from("bots").update(botData).eq("id", selectedBot.id)

        if (error) throw error

        setBots(bots.map((bot) => (bot.id === selectedBot.id ? { ...bot, ...botData } : bot)))
      } else {
        // Criar novo bot
        const { data, error } = await supabase.from("bots").insert([botData]).select().single()

        if (error) throw error

        setBots([data, ...bots])
      }

      setDialogOpen(false)
      setSelectedBot(null)
    } catch (error) {
      console.error("[v0] Error saving bot:", error)
      alert("Erro ao salvar bot. Verifique o console.")
    }
  }

  const handleDeleteBot = async (botId: string) => {
    if (!confirm("Tem certeza que deseja deletar este bot? Todos os planos associados também serão deletados.")) {
      return
    }

    try {
      const { error } = await supabase.from("bots").delete().eq("id", botId)
      if (error) throw error

      setBots(bots.filter((bot) => bot.id !== botId))
      setPlanos(planos.filter((plano) => plano.bot_id !== botId))
    } catch (error) {
      console.error("[v0] Error deleting bot:", error)
      alert("Erro ao deletar bot.")
    }
  }

  const handleSavePlano = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    const recursos = (formData.get("recursos") as string).split("\n").filter((r) => r.trim())

    const planoData = {
      bot_id: formData.get("bot_id") as string,
      nome: formData.get("nome") as string,
      descricao: formData.get("descricao") as string,
      preco: Number.parseFloat(formData.get("preco") as string),
      duracao_dias: Number.parseInt(formData.get("duracao_dias") as string),
      recursos,
      ativo: formData.get("ativo") === "on",
    }

    try {
      const { data, error } = await supabase.from("planos").insert([planoData]).select().single()

      if (error) throw error

      setPlanos([...planos, data])
      setPlanoDialogOpen(false)
    } catch (error) {
      console.error("[v0] Error saving plano:", error)
      alert("Erro ao salvar plano.")
    }
  }

  const handleDeletePlano = async (planoId: string) => {
    if (!confirm("Tem certeza que deseja deletar este plano?")) {
      return
    }

    try {
      const { error } = await supabase.from("planos").delete().eq("id", planoId)
      if (error) throw error

      setPlanos(planos.filter((plano) => plano.id !== planoId))
    } catch (error) {
      console.error("[v0] Error deleting plano:", error)
      alert("Erro ao deletar plano.")
    }
  }

  const handleAddAdmin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const email = formData.get("email") as string

    try {
      const { data, error } = await supabase
        .from("admins")
        .insert([{ email, created_by: user.email }])
        .select()
        .single()

      if (error) throw error

      setAdmins([data, ...admins])
      setAdminDialogOpen(false)
    } catch (error) {
      console.error("[v0] Error adding admin:", error)
      alert("Erro ao adicionar admin. Verifique se o email já não está cadastrado.")
    }
  }

  const handleDeleteAdmin = async (adminId: string, adminEmail: string) => {
    if (adminEmail === process.env.NEXT_PUBLIC_ADMIN_EMAIL) {
      alert("Não é possível remover o admin principal!")
      return
    }

    if (!confirm(`Tem certeza que deseja remover ${adminEmail} como admin?`)) {
      return
    }

    try {
      const { error } = await supabase.from("admins").delete().eq("id", adminId)
      if (error) throw error

      setAdmins(admins.filter((admin) => admin.id !== adminId))
    } catch (error) {
      console.error("[v0] Error deleting admin:", error)
      alert("Erro ao remover admin.")
    }
  }

  if (isLoading) {
    return (
      <>
        <SiteHeader />
        <main className="min-h-screen bg-background py-12">
          <div className="max-w-6xl mx-auto px-4">
            <div className="space-y-8">
              <div className="h-12 bg-muted rounded animate-pulse w-48" />
              <div className="h-96 bg-muted rounded animate-pulse" />
            </div>
          </div>
        </main>
      </>
    )
  }

  if (!isAdmin) {
    return null
  }

  return (
    <>
      <SiteHeader />
      <main className="min-h-screen bg-background">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">Painel Administrativo</h1>
            <p className="text-muted-foreground">Gerencie seus bots e planos</p>
          </div>

          <Tabs defaultValue="bots" className="space-y-6">
            <TabsList>
              <TabsTrigger value="bots">Bots ({bots.length})</TabsTrigger>
              <TabsTrigger value="planos">Planos ({planos.length})</TabsTrigger>
              <TabsTrigger value="admins">Admins ({admins.length})</TabsTrigger>
            </TabsList>

            {/* Aba de Bots */}
            <TabsContent value="bots">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Meus Bots</h2>
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                  <DialogTrigger asChild>
                    <Button onClick={() => setSelectedBot(null)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Adicionar Bot
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>{selectedBot ? "Editar Bot" : "Novo Bot"}</DialogTitle>
                      <DialogDescription>Preencha as informações do bot</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSaveBot} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="nome">Nome do Bot *</Label>
                        <Input
                          id="nome"
                          name="nome"
                          defaultValue={selectedBot?.nome}
                          required
                          placeholder="Meu Bot Incrível"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="descricao">Descrição Curta *</Label>
                        <Textarea
                          id="descricao"
                          name="descricao"
                          defaultValue={selectedBot?.descricao}
                          required
                          placeholder="Uma breve descrição do bot..."
                          rows={3}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="descricao_longa">Descrição Completa</Label>
                        <Textarea
                          id="descricao_longa"
                          name="descricao_longa"
                          defaultValue={selectedBot?.descricao_longa || ""}
                          placeholder="Descrição detalhada do bot..."
                          rows={5}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="imagem_url">URL da Imagem</Label>
                        <Input
                          id="imagem_url"
                          name="imagem_url"
                          type="url"
                          defaultValue={selectedBot?.imagem_url || ""}
                          placeholder="https://exemplo.com/imagem.png"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="icone">Ícone (Emoji)</Label>
                        <Input
                          id="icone"
                          name="icone"
                          defaultValue={selectedBot?.icone || "🤖"}
                          placeholder="🤖"
                          maxLength={2}
                        />
                      </div>

                      <div className="flex items-center space-x-2">
                        <Switch id="destaque" name="destaque" defaultChecked={selectedBot?.destaque} />
                        <Label htmlFor="destaque">Bot em Destaque</Label>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Switch id="ativo" name="ativo" defaultChecked={selectedBot?.ativo ?? true} />
                        <Label htmlFor="ativo">Bot Ativo</Label>
                      </div>

                      <div className="flex gap-2 pt-4">
                        <Button type="submit" className="flex-1">
                          {selectedBot ? "Salvar Alterações" : "Criar Bot"}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setDialogOpen(false)
                            setSelectedBot(null)
                          }}
                        >
                          Cancelar
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              {bots.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-4">
                  {bots.map((bot) => (
                    <Card key={bot.id}>
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="text-3xl">{bot.icone}</div>
                            <div>
                              <CardTitle>{bot.nome}</CardTitle>
                              <CardDescription className="mt-1">{bot.descricao}</CardDescription>
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex flex-wrap gap-2 mb-4">
                          {bot.destaque && (
                            <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded">Destaque</span>
                          )}
                          {bot.ativo ? (
                            <span className="px-2 py-1 bg-green-500/10 text-green-600 text-xs rounded">Ativo</span>
                          ) : (
                            <span className="px-2 py-1 bg-red-500/10 text-red-600 text-xs rounded">Inativo</span>
                          )}
                          <span className="px-2 py-1 bg-muted text-xs rounded">
                            {planos.filter((p) => p.bot_id === bot.id).length} planos
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedBot(bot)
                              setDialogOpen(true)
                            }}
                          >
                            <Pencil className="w-4 h-4 mr-1" />
                            Editar
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => handleDeleteBot(bot.id)}>
                            <Trash2 className="w-4 h-4 mr-1" />
                            Deletar
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="pt-12 pb-12 text-center text-muted-foreground">
                    <p>Nenhum bot cadastrado ainda. Clique em "Adicionar Bot" para começar.</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Aba de Planos */}
            <TabsContent value="planos">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Planos</h2>
                <Dialog open={planoDialogOpen} onOpenChange={setPlanoDialogOpen}>
                  <DialogTrigger asChild>
                    <Button disabled={bots.length === 0}>
                      <Plus className="w-4 h-4 mr-2" />
                      Adicionar Plano
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Novo Plano</DialogTitle>
                      <DialogDescription>Crie um novo plano de assinatura</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSavePlano} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="bot_id">Bot *</Label>
                        <select
                          id="bot_id"
                          name="bot_id"
                          required
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        >
                          <option value="">Selecione um bot</option>
                          {bots.map((bot) => (
                            <option key={bot.id} value={bot.id}>
                              {bot.icone} {bot.nome}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="nome">Nome do Plano *</Label>
                        <Input id="nome" name="nome" required placeholder="Básico, Premium, etc." />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="descricao">Descrição</Label>
                        <Textarea id="descricao" name="descricao" placeholder="Descrição do plano..." rows={2} />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="preco">Preço (R$) *</Label>
                          <Input
                            id="preco"
                            name="preco"
                            type="number"
                            step="0.01"
                            min="0"
                            required
                            placeholder="29.90"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="duracao_dias">Duração (dias) *</Label>
                          <Input
                            id="duracao_dias"
                            name="duracao_dias"
                            type="number"
                            min="1"
                            required
                            placeholder="30"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="recursos">Recursos (um por linha)</Label>
                        <Textarea
                          id="recursos"
                          name="recursos"
                          placeholder="Comandos ilimitados&#10;Suporte prioritário&#10;Personalização"
                          rows={5}
                        />
                      </div>

                      <div className="flex items-center space-x-2">
                        <Switch id="ativo" name="ativo" defaultChecked={true} />
                        <Label htmlFor="ativo">Plano Ativo</Label>
                      </div>

                      <div className="flex gap-2 pt-4">
                        <Button type="submit" className="flex-1">
                          Criar Plano
                        </Button>
                        <Button type="button" variant="outline" onClick={() => setPlanoDialogOpen(false)}>
                          Cancelar
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              {planos.length > 0 ? (
                <div className="space-y-4">
                  {bots.map((bot) => {
                    const botPlanos = planos.filter((p) => p.bot_id === bot.id)
                    if (botPlanos.length === 0) return null

                    return (
                      <div key={bot.id}>
                        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                          <span>{bot.icone}</span>
                          {bot.nome}
                        </h3>
                        <div className="grid md:grid-cols-3 gap-4 mb-6">
                          {botPlanos.map((plano) => (
                            <Card key={plano.id}>
                              <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                  <DollarSign className="w-5 h-5" />
                                  {plano.nome}
                                </CardTitle>
                                {plano.descricao && <CardDescription>{plano.descricao}</CardDescription>}
                              </CardHeader>
                              <CardContent className="space-y-4">
                                <div>
                                  <div className="text-2xl font-bold">R$ {plano.preco.toFixed(2)}</div>
                                  <div className="text-sm text-muted-foreground">por {plano.duracao_dias} dias</div>
                                </div>

                                {plano.recursos && plano.recursos.length > 0 && (
                                  <ul className="space-y-1 text-sm">
                                    {plano.recursos.map((recurso, i) => (
                                      <li key={i} className="flex items-start gap-2">
                                        <span className="text-green-600">✓</span>
                                        <span>{recurso}</span>
                                      </li>
                                    ))}
                                  </ul>
                                )}

                                <div className="flex gap-2 pt-2">
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    className="w-full"
                                    onClick={() => handleDeletePlano(plano.id)}
                                  >
                                    <Trash2 className="w-4 h-4 mr-1" />
                                    Deletar
                                  </Button>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <Card>
                  <CardContent className="pt-12 pb-12 text-center text-muted-foreground">
                    <p>
                      {bots.length === 0
                        ? "Adicione um bot primeiro para poder criar planos."
                        : "Nenhum plano cadastrado ainda. Clique em 'Adicionar Plano' para começar."}
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="admins">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Administradores</h2>
                <Dialog open={adminDialogOpen} onOpenChange={setAdminDialogOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <UserPlus className="w-4 h-4 mr-2" />
                      Adicionar Admin
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Adicionar Novo Admin</DialogTitle>
                      <DialogDescription>Digite o email do usuário que terá acesso administrativo</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleAddAdmin} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="email">Email *</Label>
                        <Input id="email" name="email" type="email" required placeholder="admin@exemplo.com" />
                      </div>

                      <div className="flex gap-2 pt-4">
                        <Button type="submit" className="flex-1">
                          Adicionar Admin
                        </Button>
                        <Button type="button" variant="outline" onClick={() => setAdminDialogOpen(false)}>
                          Cancelar
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              {admins.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-4">
                  {admins.map((admin) => (
                    <Card key={admin.id}>
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                              <Shield className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                              <CardTitle className="text-base">{admin.email}</CardTitle>
                              <CardDescription className="mt-1">
                                Adicionado em {new Date(admin.created_at).toLocaleDateString("pt-BR")}
                              </CardDescription>
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between">
                          {admin.email === process.env.NEXT_PUBLIC_ADMIN_EMAIL ? (
                            <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded">
                              Admin Principal
                            </span>
                          ) : (
                            <span className="px-2 py-1 bg-muted text-xs rounded">
                              {admin.created_by ? `Por ${admin.created_by}` : "Sistema"}
                            </span>
                          )}
                          {admin.email !== process.env.NEXT_PUBLIC_ADMIN_EMAIL && (
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleDeleteAdmin(admin.id, admin.email)}
                            >
                              <Trash2 className="w-4 h-4 mr-1" />
                              Remover
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="pt-12 pb-12 text-center text-muted-foreground">
                    <p>Nenhum administrador cadastrado.</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </>
  )
}
