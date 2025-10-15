'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, Loader2, Save, Trash2, RefreshCw } from 'lucide-react'
import { Button } from '@/componentes/ui/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/componentes/ui/ui/card'
import { Input } from '@/componentes/ui/ui/input'
import { Label } from '@/componentes/ui/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/componentes/ui/ui/tabs'
import { Textarea } from '@/componentes/ui/textarea'
import { useToast } from '@/componentes/ui/hooks/use-toast'

type TemplateType = 'notification' | 'promo' | 'announcement'

type TemplateState = {
  type: TemplateType
  title: string
  content: string
}

type SavedTemplate = {
  id: string
  title: string
  content_html: string
  is_active: boolean
  created_at: string
  updated_at: string
}

type TemplateFormProps = {
  template: TemplateState
  isSaving: boolean
  showPreview: boolean
  description: string
  titleLabel: string
  contentPlaceholder: string
  onChange: (next: TemplateState) => void
  onSave: () => Promise<void>
  onTogglePreview: () => void
}

function TemplateForm({
  template,
  isSaving,
  showPreview,
  description,
  titleLabel,
  contentPlaceholder,
  onChange,
  onSave,
  onTogglePreview,
}: TemplateFormProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{titleLabel}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor={`${template.type}-title`}>Título</Label>
          <Input
            id={`${template.type}-title`}
            placeholder="Título descritivo"
            value={template.title}
            onChange={(event) => onChange({ ...template, title: event.target.value })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`${template.type}-content`}>Conteúdo HTML</Label>
          <Textarea
            id={`${template.type}-content`}
            placeholder={contentPlaceholder}
            className="min-h-[220px] font-mono text-sm resize-y"
            value={template.content}
            onChange={(event) => onChange({ ...template, content: event.target.value })}
          />
          <p className="text-xs text-muted-foreground">
            Este conteúdo será renderizado diretamente na interface dos usuários. Evite scripts ou elementos inseguros.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <Button 
            type="button" 
            variant="outline" 
            onClick={onTogglePreview} 
            className="gap-2 w-full sm:w-auto transition-all hover:bg-accent"
          >
            {showPreview ? (
              <>
                <EyeOff className="h-4 w-4" /> Ocultar preview
              </>
            ) : (
              <>
                <Eye className="h-4 w-4" /> Mostrar preview
              </>
            )}
          </Button>

          <Button
            type="button"
            className="gap-2 w-full sm:w-auto transition-all hover:scale-105"
            disabled={isSaving || !template.title || !template.content}
            onClick={onSave}
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Salvando...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" /> Salvar template
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

function TemplatePreview({ template }: { template: TemplateState }) {
  if (!template.content) {
    return null
  }

  return (
    <Card className="border-dashed">
      <CardHeader>
        <CardTitle className="text-sm">Preview</CardTitle>
        <CardDescription>Visualização renderizada do HTML informado.</CardDescription>
      </CardHeader>
      <CardContent>
        <div
          className="rounded-lg border border-border bg-card p-3 text-sm"
          dangerouslySetInnerHTML={{ __html: template.content }}
        />
      </CardContent>
    </Card>
  )
}

export default function AdministracaoPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [activePreview, setActivePreview] = useState<TemplateType | null>(null)

  const [templates, setTemplates] = useState<Record<TemplateType, TemplateState>>({
    notification: { type: 'notification', title: '', content: '' },
    promo: { type: 'promo', title: '', content: '' },
    announcement: { type: 'announcement', title: '', content: '' },
  })
  const [savedTemplates, setSavedTemplates] = useState<Record<TemplateType, SavedTemplate[]>>({
    notification: [],
    promo: [],
    announcement: [],
  })
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(false)
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null)
  const [popupDraft, setPopupDraft] = useState({ title: '', content: '' })
  const [showPreviewPopup, setShowPreviewPopup] = useState(false)
  const [isSavingPopup, setIsSavingPopup] = useState(false)

  const loadSavedTemplates = async (type: TemplateType) => {
    setIsLoadingTemplates(true)
    try {
      const response = await fetch(`/api/admin/templates?type=${type}`, { cache: 'no-store' })
      if (response.ok) {
        const data = await response.json()
        setSavedTemplates((prev) => ({
          ...prev,
          [type]: data.items ?? [],
        }))
      }
    } catch (error) {
      console.error('Erro ao carregar templates salvos:', error)
    } finally {
      setIsLoadingTemplates(false)
    }
  }

  useEffect(() => {
    const verifyAdmin = async () => {
      try {
        const response = await fetch('/api/profile', { cache: 'no-store' })
        if (!response.ok) {
          router.push('/dashboard')
          return
        }

        const data = await response.json()
        if (data.email !== 'isacar.dev@gmail.com') {
          router.push('/dashboard')
          return
        }

        setIsAdmin(true)
        loadSavedTemplates('notification')
        loadSavedTemplates('promo')
        loadSavedTemplates('announcement')
      } catch (error) {
        console.error('Erro ao verificar administrador:', error)
        router.push('/dashboard')
      } finally {
        setIsLoading(false)
      }
    }

    verifyAdmin()
  }, [router])

  const updateTemplate = (template: TemplateState) => {
    setTemplates((previous) => ({
      ...previous,
      [template.type]: template,
    }))
  }

  const handleSave = async (template: TemplateState) => {
    console.log('handleSave chamado com:', template)
    
    if (!template.title || !template.content) {
      toast({
        title: 'Campos obrigatórios',
        description: 'Preencha o título e o conteúdo HTML antes de salvar.',
        variant: 'destructive',
      })
      return
    }

    setIsSaving(true)
    try {
      console.log('Enviando requisição para API...')
      const response = await fetch('/api/admin/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: template.type,
          title: template.title,
          content_html: template.content,
          is_active: true,
        }),
      })

      console.log('Resposta da API:', response.status, response.statusText)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        console.error('Erro da API:', errorData)
        throw new Error(errorData.error ?? 'Erro ao salvar template.')
      }

      const result = await response.json()
      console.log('Template salvo com sucesso:', result)

      toast({
        title: '✅ Template salvo!',
        description: 'O conteúdo foi armazenado e já está disponível no dropdown de notificações.',
      })

      setTemplates((prev) => ({
        ...prev,
        [template.type]: { type: template.type, title: '', content: '' },
      }))
      
      await loadSavedTemplates(template.type)
    } catch (error) {
      console.error('Erro ao salvar template:', error)
      toast({
        title: '❌ Erro ao salvar',
        description: error instanceof Error ? error.message : 'Não foi possível salvar o template.',
        variant: 'destructive',
      })
    } finally {
      setIsSaving(false)
    }
  }

  const togglePreview = (type: TemplateType) => {
    setActivePreview((current) => (current === type ? null : type))
  }

  const handleSavePopup = async () => {
    if (!popupDraft.title || !popupDraft.content) {
      toast({ title: 'Campos obrigatórios', description: 'Preencha título e conteúdo.', variant: 'destructive' })
      return
    }
    setIsSavingPopup(true)
    try {
      const response = await fetch('/api/admin/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'promo', title: popupDraft.title, content_html: popupDraft.content, is_active: true }),
      })
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.error ?? 'Erro ao salvar popup')
      }
      toast({ title: 'Popup salvo', description: 'Seu popup foi armazenado com sucesso.' })
      setPopupDraft({ title: '', content: '' })
      await loadSavedTemplates('promo')
    } catch (err) {
      toast({ title: 'Erro ao salvar', description: err instanceof Error ? err.message : 'Falha ao salvar.', variant: 'destructive' })
    } finally {
      setIsSavingPopup(false)
    }
  }

  const handleDelete = async (id: string, type: TemplateType) => {
    if (!confirm('Tem certeza que deseja excluir este template?')) return

    setIsDeletingId(id)
    try {
      const response = await fetch(`/api/admin/templates?id=${id}&type=${type}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error ?? 'Erro ao excluir template.')
      }

      toast({
        title: '🗑️ Template excluído',
        description: 'O template foi removido com sucesso.',
      })

      await loadSavedTemplates(type)
    } catch (error) {
      console.error('Erro ao excluir template:', error)
      toast({
        title: '❌ Erro ao excluir',
        description: error instanceof Error ? error.message : 'Não foi possível excluir o template.',
        variant: 'destructive',
      })
    } finally {
      setIsDeletingId(null)
    }
  }


  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!isAdmin) {
    return null
  }

  return (
    <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Administração</h1>
        <p className="text-base text-muted-foreground">
          Gerencie templates HTML para notificações, promoções e anúncios do sistema.
        </p>
      </div>

      <Tabs defaultValue="notifications" className="w-full">
        <div className="-mx-4 px-4 sm:mx-0 sm:px-0">
          <div className="overflow-x-auto scrollbar-hide">
            <TabsList className="inline-flex h-11 w-full min-w-max items-center gap-1 rounded-lg bg-muted p-1 text-muted-foreground sm:w-auto">
              <TabsTrigger
                value="notifications"
                className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
              >
                Notificações
              </TabsTrigger>
              <TabsTrigger
                value="management"
                className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
              >
                Gerenciamento
              </TabsTrigger>
            </TabsList>
          </div>
        </div>

        <TabsContent value="notifications" className="mt-6 space-y-6">
          <TemplateForm
            template={templates.notification}
            isSaving={isSaving}
            showPreview={activePreview === 'notification'}
            description="Crie templates HTML que serão exibidos no dropdown de notificações."
            titleLabel="Template de notificação"
            contentPlaceholder="<div>\n  <strong>Bem-vindo ao sistema!</strong>\n  <p>Personalize este conteúdo conforme necessário.</p>\n</div>"
            onChange={updateTemplate}
            onSave={() => handleSave(templates.notification)}
            onTogglePreview={() => togglePreview('notification')}
          />

          {activePreview === 'notification' && <TemplatePreview template={templates.notification} />}

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">Templates Salvos</CardTitle>
                  <CardDescription>Gerencie os templates de notificação existentes</CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => loadSavedTemplates('notification')}
                  disabled={isLoadingTemplates}
                  className="gap-2"
                >
                  <RefreshCw className={`h-4 w-4 ${isLoadingTemplates ? 'animate-spin' : ''}`} />
                  Atualizar
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {isLoadingTemplates ? (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : savedTemplates.notification.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground p-8">
                  Nenhum template salvo ainda.
                </p>
              ) : (
                <div className="space-y-2">
                  {savedTemplates.notification.map((saved) => (
                    <div
                      key={saved.id}
                      className="flex items-start justify-between gap-3 p-3 rounded-lg border border-border bg-card hover:bg-accent transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{saved.title}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Criado em {new Date(saved.created_at).toLocaleDateString('pt-BR')}
                        </p>
                        {!saved.is_active && (
                          <span className="inline-block mt-1 text-xs bg-yellow-500/10 text-yellow-700 px-2 py-0.5 rounded">
                            Inativo
                          </span>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(saved.id, 'notification')}
                        disabled={isDeletingId === saved.id}
                        className="gap-2 text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        {isDeletingId === saved.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="management" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Popup de Gerenciamento</CardTitle>
              <CardDescription>
                Crie um popup que será exibido quando o usuário fizer login. Suporta HTML e JavaScript.
                O popup só fecha quando o usuário clicar no botão de fechar.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Card className="border-2 border-dashed">
                <CardHeader>
                  <CardTitle className="text-base">Criar Popup</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="popup-title">Título</Label>
                    <Input
                      id="popup-title"
                      placeholder="Título do popup"
                      value={popupDraft.title}
                      onChange={(event) => setPopupDraft({ ...popupDraft, title: event.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="popup-content">HTML + JavaScript</Label>
                    <Textarea
                      id="popup-content"
                      placeholder="<div>\n  <h3>Título</h3>\n  <p>Conteúdo...</p>\n  <script>\n    // JavaScript permitido\n  </script>\n</div>"
                      className="min-h-[200px] font-mono text-sm resize-y"
                      value={popupDraft.content}
                      onChange={(event) => setPopupDraft({ ...popupDraft, content: event.target.value })}
                    />
                    <p className="text-xs text-muted-foreground">
                      JavaScript é permitido. O popup abre no login e só fecha manualmente.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      className="flex-1"
                      onClick={handleSavePopup}
                      disabled={isSavingPopup || !popupDraft.title || !popupDraft.content}
                    >
                      {isSavingPopup ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Salvando...
                        </>
                      ) : (
                        <>
                          <Save className="h-4 w-4 mr-2" /> Salvar Popup
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setShowPreviewPopup(!showPreviewPopup)}
                      disabled={!popupDraft.content}
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      {showPreviewPopup ? 'Ocultar' : 'Preview'}
                    </Button>
                  </div>
                  {showPreviewPopup && popupDraft.content && (
                    <div className="mt-4 rounded-lg border border-border bg-muted/30 p-4">
                      <p className="text-sm font-medium mb-3 text-muted-foreground">Preview:</p>
                      <div
                        className="prose prose-sm max-w-none dark:prose-invert"
                        dangerouslySetInnerHTML={{ __html: popupDraft.content }}
                      />
                    </div>
                  )}
                </CardContent>
              </Card>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">Popups Salvos</CardTitle>
                  <CardDescription>Gerencie os popups de gerenciamento existentes</CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => loadSavedTemplates('promo')}
                  disabled={isLoadingTemplates}
                  className="gap-2"
                >
                  <RefreshCw className={`h-4 w-4 ${isLoadingTemplates ? 'animate-spin' : ''}`} />
                  Atualizar
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {isLoadingTemplates ? (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : savedTemplates.promo.length === 0 ? (
                <p className="p-8 text-center text-sm text-muted-foreground">
                  Nenhum popup salvo ainda.
                </p>
              ) : (
                <div className="space-y-2">
                  {savedTemplates.promo.map((saved) => (
                    <div
                      key={saved.id}
                      className="flex items-start justify-between gap-3 rounded-lg border border-border bg-card p-3 transition-colors hover:bg-accent"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{saved.title}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Criado em {new Date(saved.created_at).toLocaleDateString('pt-BR')}
                        </p>
                        {!saved.is_active && (
                          <span className="mt-1 inline-block rounded px-2 py-0.5 text-xs text-yellow-700 bg-yellow-500/10">
                            Inativo
                          </span>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(saved.id, 'promo')}
                        disabled={isDeletingId === saved.id}
                        className="gap-2 text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        {isDeletingId === saved.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
