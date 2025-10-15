'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Bell,
  BellOff,
  BellRing,
  ChevronDown,
  LogOut,
  Palette,
  Settings,
  User,
  Moon,
  Sun,
  Shield,
} from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/componentes/ui/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuPortal,
} from '@/componentes/ui/ui/dropdown-menu'
import { Input } from '@/componentes/ui/ui/input'
import { Button } from '@/componentes/ui/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/componentes/ui/ui/select'
import { cn } from '@/lib/utils'
import { useTheme } from 'next-themes'
import { useTranslations, useAppSettingsStore } from '@/componentes/app-settings-provider'

type UserStatusDropdownProps = {
  user: {
    name: string
    email: string
    initials: string
    avatarUrl?: string | null
    statusEmoji?: string
    statusMessage?: string
    isOnline?: boolean
  }
  className?: string
}

const STATUS_OPTIONS = [
  { emoji: '🟢', label: 'Disponível', message: 'Disponível para conversar' },
  { emoji: '🔴', label: 'Ocupado', message: 'Estou ocupado no momento' },
  { emoji: '🟡', label: 'Ausente', message: 'Voltarei em breve' },
  { emoji: '⚫', label: 'Não perturbe', message: 'Não perturbe, por favor' },
  { emoji: '💤', label: 'Dormindo', message: 'Zzz...' },
  { emoji: '🎉', label: 'Comemorando', message: 'Hora de comemorar!' },
  { emoji: '🏖️', label: 'De férias', message: 'Aproveitando as férias' },
  { emoji: '🤒', label: 'Doente', message: 'Não estou me sentindo bem' },
  { emoji: '🚀', label: 'Produtivo', message: 'Focado no trabalho' },
  { emoji: '☕', label: 'Tomando café', message: 'Pausa para o café' },
]

export default function UserStatusDropdown({ user, className }: UserStatusDropdownProps) {
  const router = useRouter()
  const [currentTime, setCurrentTime] = useState('')
  const [isEditingStatus, setIsEditingStatus] = useState(false)
  const [statusMessage, setStatusMessage] = useState(user.statusMessage || '')
  const [statusEmoji, setStatusEmoji] = useState(user.statusEmoji || '😊')
  const [isOpen, setIsOpen] = useState(false)
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)
  const [notificationCount, setNotificationCount] = useState(0)
  const [notificationTemplates, setNotificationTemplates] = useState<Array<{ id: string; title: string; content_html: string }>>([])
  const { setTheme, resolvedTheme } = useTheme()
  const [isMounted, setIsMounted] = useState(false)
  const translations = useTranslations()
  const { settings } = useAppSettingsStore()

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      setCurrentTime(
        now.toLocaleTimeString(settings.language, {
          hour: '2-digit',
          minute: '2-digit',
        })
      )
    }

    updateTime()
    const interval = setInterval(updateTime, 60000)

    return () => clearInterval(interval)
  }, [settings.language])

  useEffect(() => {
    setIsMounted(true)
  }, [])

  const loadNotifications = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/templates?type=notification&active=true', {
        cache: 'no-store',
      })
      if (response.ok) {
        const data = await response.json()
        setNotificationTemplates(data.items ?? [])
        setNotificationCount(data.items?.length ?? 0)
      } else if (response.status === 404) {
        // API não encontrada, usar fallback vazio
        setNotificationTemplates([])
        setNotificationCount(0)
      }
    } catch (error) {
      // Silenciosamente falha e usa fallback vazio
      setNotificationTemplates([])
      setNotificationCount(0)
    }
  }, [])

  useEffect(() => {
    if (isMounted) {
      loadNotifications()
    }
  }, [isMounted, loadNotifications])

  useEffect(() => {
    if (isNotificationsOpen && isMounted) {
      loadNotifications()
    }
  }, [isNotificationsOpen, isMounted, loadNotifications])

  const handleSaveStatus = async () => {
    try {
      const response = await fetch('/api/user/status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status_message: statusMessage,
          status_emoji: statusEmoji,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to save status')
      }

      setIsEditingStatus(false)
      router.refresh()
      loadNotifications()
    } catch (error) {
      console.error('Error saving status:', error)
    }
  }

  const handleLogout = async () => {
    const form = document.createElement('form')
    form.method = 'POST'
    form.action = '/api/auth/logout'
    document.body.appendChild(form)
    form.submit()
  }

  const handleToggleTheme = () => {
    if (!isMounted) return
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
  }

  const handleNotificationsOpen = (open: boolean) => {
    setIsNotificationsOpen(open)
    if (open && notificationCount > 0) {
      setNotificationCount(0)
    }
  }

  if (!isMounted) {
    return null
  }

  return (
    <div className={cn('flex items-center gap-2', className)}>
      {/* Status Emoji Display */}
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-lg">
        {statusEmoji}
      </div>

      {/* Notifications Dropdown */}
      <div className="relative">
        <DropdownMenu open={isNotificationsOpen} onOpenChange={handleNotificationsOpen}>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="relative h-9 w-9 sm:h-10 sm:w-10 hover:bg-accent"
            >
              <BellRing className="h-5 w-5 text-foreground" />
              {notificationCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 sm:-top-1 sm:-right-1 h-4 w-4 sm:h-5 sm:w-5 rounded-full bg-red-500 text-white text-[10px] sm:text-xs flex items-center justify-center font-medium shadow-md">
                  {notificationCount > 9 ? '9+' : notificationCount}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuPortal>
            <DropdownMenuContent
              align="center"
              sideOffset={12}
              className="w-[380px] max-w-[calc(100vw-2rem)] rounded-xl p-0 overflow-hidden shadow-2xl border"
            >
              {notificationTemplates.length === 0 ? (
                <div className="p-6 text-center text-sm text-muted-foreground">
                  {translations.notifications.loadingFallback}
                </div>
              ) : (
                <div className="max-h-[80vh] overflow-y-auto">
                  {notificationTemplates.map((template) => (
                    <div
                      key={template.id}
                      className="w-full border-b last:border-b-0"
                      dangerouslySetInnerHTML={{ __html: template.content_html }}
                    />
                  ))}
                </div>
              )}
            </DropdownMenuContent>
          </DropdownMenuPortal>
        </DropdownMenu>
      </div>

      {/* Theme Toggle */}
      <button
        type="button"
        onClick={handleToggleTheme}
        className="flex h-8 w-8 items-center justify-center rounded-full border border-input bg-background text-muted-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={translations.header.configureStatus}
        title={translations.header.configureStatus}
        disabled={!isMounted}
      >
        {resolvedTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>

      {/* User Dropdown */}
      <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
        <DropdownMenuTrigger asChild>
          <button className="flex items-center gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Avatar className="h-8 w-8">
              <AvatarImage alt={user.name} src={user.avatarUrl ?? ''} />
              <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold uppercase">
                {user.initials}
              </AvatarFallback>
            </Avatar>
            <ChevronDown
              className={`hidden h-4 w-4 text-muted-foreground transition-transform duration-150 md:block ${isOpen ? 'rotate-180' : ''}`}
            />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="center" className="w-80">
          <DropdownMenuLabel>
            <div className="flex items-center gap-3 text-left">
              <Avatar className="h-8 w-8">
                <AvatarImage alt={user.name} src={user.avatarUrl ?? ''} />
                <AvatarFallback className="bg-primary text-primary-foreground text-sm font-semibold uppercase">
                  {user.initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col gap-1">
                <p className="text-sm font-medium text-foreground">{user.name}</p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <div className="h-2 w-2 rounded-full bg-green-500" />
                  <span>{translations.header.statusSaved} • {currentTime}</span>
                </div>
              </div>
            </div>
          </DropdownMenuLabel>

          <DropdownMenuSeparator />

          {/* Status Message */}
          <div className="px-2 py-2">
            <p className="mb-2 text-xs font-medium text-muted-foreground">{translations.header.configureStatus}</p>
            {isEditingStatus ? (
              <div className="space-y-3">
                <div className="space-y-2">
                  <label className="text-xs font-medium">Status</label>
                  <Select
                    value={statusEmoji}
                    onValueChange={(value) => {
                      setStatusEmoji(value)
                      const selected = STATUS_OPTIONS.find(opt => opt.emoji === value)
                      if (selected) {
                        setStatusMessage(selected.message)
                      }
                    }}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue>
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{statusEmoji}</span>
                          <span className="text-sm">
                            {STATUS_OPTIONS.find(opt => opt.emoji === statusEmoji)?.label || 'Selecione'}
                          </span>
                        </div>
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map((option) => (
                        <SelectItem key={option.emoji} value={option.emoji}>
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{option.emoji}</span>
                            <span>{option.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium">Mensagem</label>
                  <Input
                    type="text"
                    placeholder={translations.header.statusPlaceholder}
                    value={statusMessage}
                    onChange={(e) => setStatusMessage(e.target.value)}
                    className="h-9"
                    maxLength={50}
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setIsEditingStatus(false)}
                    className="h-7 text-xs"
                  >
                    {translations.header.logout}
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleSaveStatus}
                    className="h-7 text-xs"
                  >
                    {translations.header.statusSaved}
                  </Button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setIsEditingStatus(true)}
                className="flex w-full items-center gap-2 rounded-md border border-input bg-background px-3 py-2 text-left text-sm transition-colors hover:bg-muted"
              >
                <span className="text-lg">{statusEmoji}</span>
                <span className="flex-1 text-muted-foreground">
                  {statusMessage || translations.header.statusPlaceholder}
                </span>
              </button>
            )}
          </div>

          <DropdownMenuSeparator />

          <DropdownMenuItem asChild>
            <Link href="/perfil" className="flex cursor-pointer items-center gap-2">
              <User className="h-4 w-4" />
              <span>{translations.header.profile}</span>
            </Link>
          </DropdownMenuItem>

          <DropdownMenuItem asChild>
            <Link href="/temas" className="flex cursor-pointer items-center gap-2">
              <Palette className="h-4 w-4" />
              <span>{translations.header.themes}</span>
            </Link>
          </DropdownMenuItem>

          <DropdownMenuItem asChild>
            <Link href="/configuracoes" className="flex cursor-pointer items-center gap-2">
              <Settings className="h-4 w-4" />
              <span>{translations.header.settings}</span>
            </Link>
          </DropdownMenuItem>

          <DropdownMenuItem asChild>
            <Link href="/notificacoes" className="flex cursor-pointer items-center gap-2">
              <Bell className="h-4 w-4" />
              <span>{translations.header.notificationSettings}</span>
            </Link>
          </DropdownMenuItem>

          <DropdownMenuItem asChild>
            <Link href="/notificacoes?mute=true" className="flex cursor-pointer items-center gap-2">
              <BellOff className="h-4 w-4" />
              <span>{translations.header.muteNotifications}</span>
            </Link>
          </DropdownMenuItem>

          {user.email === 'isacar.dev@gmail.com' && (
            <DropdownMenuItem asChild>
              <Link href="/administracao" className="flex cursor-pointer items-center gap-2">
                <Shield className="h-4 w-4" />
                <span>{translations.header.profile}</span>
              </Link>
            </DropdownMenuItem>
          )}

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={handleLogout}
            className="cursor-pointer gap-2 text-destructive focus:text-destructive"
          >
            <LogOut className="h-4 w-4" />
            <span>{translations.header.logout}</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
