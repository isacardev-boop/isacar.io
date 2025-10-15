'use client'

import { useState, useEffect, useRef, type ChangeEvent } from 'react'
import { useRouter } from 'next/navigation'
import {
  User,
  Mail,
  Calendar,
  Shield,
  Lock,
  KeyRound,
  Camera,
  Loader2,
  ShieldCheck,
  ShieldOff,
} from 'lucide-react'
import { Button } from '@/componentes/ui/ui/button'
import { Input } from '@/componentes/ui/ui/input'
import { Label } from '@/componentes/ui/ui/label'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/componentes/ui/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/componentes/ui/ui/avatar'
import { Separator } from '@/componentes/ui/ui/separator'
import { Skeleton } from '@/componentes/ui/ui/skeleton'
import { useToast } from '@/componentes/ui/hooks/use-toast'

type ProfileApiResponse = {
  id: string
  email: string | null
  profile: {
    name: string | null
    role: string | null
    avatar_url: string | null
    status_message: string | null
    status_emoji: string | null
    is_online: boolean | null
    two_factor_enabled: boolean | null
    created_at: string
  }
  settings?: {
    theme: string | null
    language: string | null
    timezone: string | null
  }
}

type ProfileData = {
  id: string
  name: string
  email: string
  role: string
  createdAt: string
  avatarUrl: string | null
  twoFactorEnabled: boolean
}

type TwoFactorSetup = {
  secret: string
  qrCode: string
}

const MAX_AVATAR_SIZE = 2 * 1024 * 1024 // 2MB
const AVATAR_ACCEPT = 'image/png,image/jpeg,image/jpg,image/gif'

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

export default function PerfilPage() {
  const router = useRouter()
  const { toast } = useToast()
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const [initialLoading, setInitialLoading] = useState(true)
  const [profile, setProfile] = useState<ProfileData | null>(null)
  const [name, setName] = useState('')
  const [avatarUploading, setAvatarUploading] = useState(false)
  const [savingProfile, setSavingProfile] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)

  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false)
  const [twoFactorSetup, setTwoFactorSetup] = useState<TwoFactorSetup | null>(null)
  const [twoFactorToken, setTwoFactorToken] = useState('')
  const [twoFactorLoading, setTwoFactorLoading] = useState(false)

  const emitProfileUpdate = (payload: {
    name?: string
    email?: string
    avatarUrl?: string | null
  }) => {
    window.dispatchEvent(
      new CustomEvent('user-profile-updated', {
        detail: payload,
      })
    )
  }

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setInitialLoading(true)
        const response = await fetch('/api/profile', { cache: 'no-store' })

        if (!response.ok) {
          throw new Error('Não foi possível carregar os dados do perfil.')
        }

        const data = (await response.json()) as ProfileApiResponse

        const normalized: ProfileData = {
          id: data.id,
          name: data.profile.name ?? '',
          email: data.email ?? '',
          role: data.profile.role ?? 'user',
          createdAt: data.profile.created_at,
          avatarUrl: data.profile.avatar_url,
          twoFactorEnabled: Boolean(data.profile.two_factor_enabled),
        }

        setProfile(normalized)
        setName(normalized.name)
        setTwoFactorEnabled(normalized.twoFactorEnabled)
        emitProfileUpdate({
          name: normalized.name,
          email: normalized.email,
          avatarUrl: normalized.avatarUrl,
        })
      } catch (error) {
        console.error(error)
        toast({
          title: 'Erro ao carregar perfil',
          description: 'Tente novamente mais tarde.',
          variant: 'destructive',
        })
      } finally {
        setInitialLoading(false)
      }
    }

    loadProfile()
  }, [toast])

  const handleAvatarButtonClick = () => {
    fileInputRef.current?.click()
  }

  const handleAvatarChange = async (event: ChangeEvent<HTMLInputElement>) => {
    if (!profile) return

    const file = event.target.files?.[0]
    if (!file) return

    if (file.size > MAX_AVATAR_SIZE) {
      toast({
        title: 'Arquivo muito grande',
        description: 'O avatar deve ter no máximo 2MB.',
        variant: 'destructive',
      })
      event.target.value = ''
      return
    }

    setAvatarUploading(true)

    try {
      const formData = new FormData()
      formData.append('avatar', file)

      const response = await fetch('/api/profile', {
        method: 'PUT',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('Falha ao enviar o avatar.')
      }

      const result = await response.json()
      const updatedAvatar = result?.profile?.avatar_url ?? null

      setProfile((prev) => (prev ? { ...prev, avatarUrl: updatedAvatar } : prev))
      emitProfileUpdate({ avatarUrl: updatedAvatar })

      toast({
        title: 'Avatar atualizado',
        description: 'Sua foto de perfil foi salva com sucesso.',
      })
    } catch (error) {
      console.error(error)
      toast({
        title: 'Erro ao enviar avatar',
        description: 'Tente novamente em instantes.',
        variant: 'destructive',
      })
    } finally {
      setAvatarUploading(false)
      if (event.target) {
        event.target.value = ''
      }
    }
  }

  const handleProfileSave = async () => {
    if (!profile) return

    if (!name.trim()) {
      toast({
        title: 'Nome obrigatório',
        description: 'Informe o nome completo.',
        variant: 'destructive',
      })
      return
    }

    setSavingProfile(true)

    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name }),
      })

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}))
        throw new Error(errorBody.error ?? 'Falha ao salvar o perfil.')
      }

      setProfile((prev) => (prev ? { ...prev, name } : prev))
      emitProfileUpdate({ name })

      toast({
        title: 'Perfil atualizado',
        description: 'Suas informações foram salvas com sucesso.',
      })
    } catch (error) {
      console.error(error)
      toast({
        title: 'Erro ao salvar',
        description: error instanceof Error ? error.message : 'Tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setSavingProfile(false)
    }
  }

  const handlePasswordSave = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast({
        title: 'Campos obrigatórios',
        description: 'Preencha todos os campos para alterar a senha.',
        variant: 'destructive',
      })
      return
    }

    setSavingPassword(true)

    try {
      const response = await fetch('/api/profile/password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      })

      const result = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(result.error ?? 'Não foi possível alterar a senha.')
      }

      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')

      toast({
        title: 'Senha atualizada',
        description: 'Sua senha foi alterada com sucesso.',
      })
    } catch (error) {
      console.error(error)
      toast({
        title: 'Erro ao alterar senha',
        description: error instanceof Error ? error.message : 'Tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setSavingPassword(false)
    }
  }

  const startTwoFactorSetup = async () => {
    setTwoFactorLoading(true)
    try {
      const response = await fetch('/api/profile/two-factor', {
        method: 'GET',
      })

      if (!response.ok) {
        throw new Error('Não foi possível iniciar a configuração de 2FA.')
      }

      const result = (await response.json()) as TwoFactorSetup
      setTwoFactorSetup(result)
      setTwoFactorToken('')
    } catch (error) {
      console.error(error)
      toast({
        title: 'Erro ao gerar QR Code',
        description: 'Tente novamente em instantes.',
        variant: 'destructive',
      })
    } finally {
      setTwoFactorLoading(false)
    }
  }

  const confirmTwoFactorSetup = async () => {
    if (!twoFactorSetup) return

    if (!twoFactorToken.trim()) {
      toast({
        title: 'Token obrigatório',
        description: 'Digite o código do aplicativo autenticador.',
        variant: 'destructive',
      })
      return
    }

    setTwoFactorLoading(true)

    try {
      const response = await fetch('/api/profile/two-factor', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ secret: twoFactorSetup.secret, token: twoFactorToken }),
      })

      const result = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(result.error ?? 'Não foi possível ativar a autenticação.')
      }

      setTwoFactorEnabled(true)
      setTwoFactorSetup(null)
      setTwoFactorToken('')

      toast({
        title: 'Autenticação de dois fatores ativada',
        description: 'Guarde seus códigos de backup em local seguro.',
      })
    } catch (error) {
      console.error(error)
      toast({
        title: 'Erro ao ativar 2FA',
        description: error instanceof Error ? error.message : 'Tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setTwoFactorLoading(false)
    }
  }

  const disableTwoFactor = async () => {
    setTwoFactorLoading(true)
    try {
      const response = await fetch('/api/profile/two-factor', {
        method: 'DELETE',
      })

      if (!response.ok) {
        const body = await response.json().catch(() => ({}))
        throw new Error(body.error ?? 'Falha ao desativar a autenticação.')
      }

      setTwoFactorEnabled(false)
      setTwoFactorSetup(null)
      setTwoFactorToken('')

      toast({
        title: 'Autenticação de dois fatores desativada',
        description: 'Você poderá ativá-la novamente quando quiser.',
      })
    } catch (error) {
      console.error(error)
      toast({
        title: 'Erro ao desativar 2FA',
        description: error instanceof Error ? error.message : 'Tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setTwoFactorLoading(false)
    }
  }

  if (initialLoading || !profile) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-6 px-4 sm:px-6 lg:px-0">
        <div className="space-y-2">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-4 w-64" />
        </div>
        
        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          <Card className="w-full">
            <CardHeader>
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-4 w-full" />
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4">
              <Skeleton className="h-32 w-32 rounded-full" />
              <Skeleton className="h-9 w-32" />
              <Skeleton className="h-3 w-48" />
            </CardContent>
          </Card>

          <Card className="w-full">
            <CardHeader>
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-full" />
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-10 w-full" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  const initials = profile.name
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0] ?? '')
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 sm:px-6 lg:px-0">
      <div>
        <h1 className="text-2xl font-semibold">Perfil</h1>
        <p className="text-muted-foreground">
          Gerencie suas informações pessoais, segurança e preferências.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <Card className="w-full">
          <CardHeader>
            <CardTitle>Foto de perfil</CardTitle>
            <CardDescription>
              Essa imagem será usada em todo o painel.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <Avatar className="h-32 w-32">
              <AvatarImage alt={profile.name} src={profile.avatarUrl ?? ''} />
              <AvatarFallback className="bg-primary text-primary-foreground text-3xl font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <input
              ref={fileInputRef}
              type="file"
              accept={AVATAR_ACCEPT}
              className="hidden"
              onChange={handleAvatarChange}
            />
            <Button onClick={handleAvatarButtonClick} variant="outline" size="sm" disabled={avatarUploading}>
              {avatarUploading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Salvando...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Camera className="h-4 w-4" />
                  Alterar foto
                </span>
              )}
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              Use imagens JPG, PNG ou GIF de até 2MB.
            </p>
          </CardContent>
        </Card>

        <Card className="w-full">
          <CardHeader>
            <CardTitle>Informações pessoais</CardTitle>
            <CardDescription>Atualize seu nome e consulte seus dados principais.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome completo</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="pl-9"
                  placeholder="Seu nome completo"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input id="email" value={profile.email} disabled className="pl-9 bg-muted" />
              </div>
              <p className="text-xs text-muted-foreground">O e-mail é utilizado para login e não pode ser alterado.</p>
            </div>

            <Separator />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Shield className="h-4 w-4" /> Função
                </Label>
                <Input
                  value={profile.role === 'admin' ? 'Administrador' : 'Usuário'}
                  disabled
                  className="bg-muted"
                />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" /> Membro desde
                </Label>
                <Input value={formatDate(profile.createdAt)} disabled className="bg-muted" />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => router.push('/dashboard')}>
                Cancelar
              </Button>
              <Button onClick={handleProfileSave} disabled={savingProfile}>
                {savingProfile ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Salvando...
                  </span>
                ) : (
                  'Salvar alterações'
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Segurança</CardTitle>
          <CardDescription>Gerencie senha e autenticação de dois fatores.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div>
              <p className="font-medium flex items-center gap-2">
                <Lock className="h-4 w-4" /> Alterar senha
              </p>
              <p className="text-sm text-muted-foreground">
                Escolha uma senha forte e exclusiva para sua conta.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="current-password">Senha atual</Label>
                <Input
                  id="current-password"
                  type="password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  placeholder="••••••••"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-password">Nova senha</Label>
                <Input
                  id="new-password"
                  type="password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  placeholder="••••••••"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirmar nova senha</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="••••••••"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <Button onClick={handlePasswordSave} disabled={savingPassword}>
                {savingPassword ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" /> Salvando...
                  </span>
                ) : (
                  'Atualizar senha'
                )}
              </Button>
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            <div className="flex flex-col gap-1">
              <p className="font-medium flex items-center gap-2">
                {twoFactorEnabled ? (
                  <ShieldCheck className="h-4 w-4 text-emerald-500" />
                ) : (
                  <Shield className="h-4 w-4" />
                )}
                Autenticação de dois fatores
              </p>
              <p className="text-sm text-muted-foreground">
                {twoFactorEnabled
                  ? 'Sua conta está protegida com 2FA. Recomendamos manter essa proteção ativa.'
                  : 'Ative a autenticação de dois fatores para proteger sua conta com um código adicional.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {twoFactorEnabled ? (
                <Button
                  variant="outline"
                  className="flex items-center gap-2"
                  onClick={disableTwoFactor}
                  disabled={twoFactorLoading}
                >
                  {twoFactorLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ShieldOff className="h-4 w-4" />
                  )}
                  Desativar 2FA
                </Button>
              ) : (
                <Button
                  variant="default"
                  className="flex items-center gap-2"
                  onClick={startTwoFactorSetup}
                  disabled={twoFactorLoading}
                >
                  {twoFactorLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <KeyRound className="h-4 w-4" />
                  )}
                  Ativar 2FA
                </Button>
              )}
            </div>

            {twoFactorSetup && !twoFactorEnabled ? (
              <div className="rounded-lg border border-dashed border-muted-foreground/40 bg-muted/30 p-4">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex flex-col gap-2">
                    <p className="text-sm font-medium">Escaneie o QR Code abaixo:</p>
                    <div className="rounded-lg border border-border bg-background p-3">
                      <img
                        src={twoFactorSetup.qrCode}
                        alt="QR Code 2FA"
                        className="h-40 w-40"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Caso não consiga escanear, adicione o código manualmente:&nbsp;
                      <span className="font-mono text-sm text-foreground">{twoFactorSetup.secret}</span>
                    </p>
                  </div>
                  <div className="flex-1 space-y-3 md:pl-6">
                    <div className="space-y-2">
                      <Label htmlFor="two-factor-token">Código do autenticador</Label>
                      <Input
                        id="two-factor-token"
                        value={twoFactorToken}
                        onChange={(event) => setTwoFactorToken(event.target.value)}
                        placeholder="000000"
                        maxLength={6}
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" onClick={() => setTwoFactorSetup(null)} disabled={twoFactorLoading}>
                        Cancelar
                      </Button>
                      <Button onClick={confirmTwoFactorSetup} disabled={twoFactorLoading}>
                        {twoFactorLoading ? (
                          <span className="flex items-center gap-2">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Confirmando...
                          </span>
                        ) : (
                          'Confirmar'
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
