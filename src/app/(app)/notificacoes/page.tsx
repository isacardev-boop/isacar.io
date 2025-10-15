'use client'

import { useCallback, useEffect, useMemo, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Bell, BellOff, Mail, Volume2, VolumeX, Clock, Loader2 } from 'lucide-react'
import { Button } from '@/componentes/ui/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/componentes/ui/ui/card'
import { Label } from '@/componentes/ui/ui/label'
import { Switch } from '@/componentes/ui/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/componentes/ui/ui/select'
import { useToast } from '@/componentes/ui/hooks/use-toast'
import { useTranslations } from '@/componentes/app-settings-provider'

type NotificationSettings = {
  email_notifications: boolean
  push_notifications: boolean
  sound_enabled: boolean
  notifications_muted: boolean
  muted_until: string | null
  mute_duration_minutes: number | null
}

function NotificacoesContent() {
  const searchParams = useSearchParams()
  const { toast } = useToast()
  const translations = useTranslations()
  const [isHydrated, setIsHydrated] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isMuting, setIsMuting] = useState(false)
  const [settings, setSettings] = useState<NotificationSettings>({
    email_notifications: true,
    push_notifications: true,
    sound_enabled: true,
    notifications_muted: false,
    muted_until: null,
    mute_duration_minutes: 60,
  })

  const durationOptions = translations.notifications.muteDurations

  const selectedDurationValue = String(settings.mute_duration_minutes ?? 60)

  useEffect(() => {
    setIsHydrated(true)
  }, [])

  const fetchSettings = useCallback(async () => {
    try {
      setInitialLoading(true)
      const response = await fetch('/api/notifications', { cache: 'no-store' })
      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}))
        throw new Error(errorBody.error ?? 'Não foi possível carregar as notificações.')
      }
      const data = (await response.json()) as NotificationSettings

      const mutedUntil = data.muted_until ? new Date(data.muted_until) : null
      const isMutedActive =
        data.notifications_muted && mutedUntil ? mutedUntil.getTime() > Date.now() : data.notifications_muted

      setSettings({
        email_notifications: data.email_notifications,
        push_notifications: data.push_notifications,
        sound_enabled: data.sound_enabled,
        notifications_muted: isMutedActive,
        muted_until: data.muted_until,
        mute_duration_minutes: data.mute_duration_minutes ?? 60,
      })

      if (!isMutedActive && data.notifications_muted) {
        await fetch('/api/notifications', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ notifications_muted: false, mute_duration_minutes: data.mute_duration_minutes ?? 60 }),
        }).catch(() => undefined)
      }
    } catch (error) {
      console.error(error)
      toast({
        title: translations.config.toastLoadError,
        description: error instanceof Error ? error.message : translations.notifications.toastSaveErrorDescription,
        variant: 'destructive',
      })
    } finally {
      setInitialLoading(false)
    }
  }, [toast, translations])

  useEffect(() => {
    if (!isHydrated) return
    fetchSettings()
  }, [fetchSettings, isHydrated])

  useEffect(() => {
    if (!isHydrated || initialLoading) return
    if (searchParams?.get('mute') === 'true') {
      void handleQuickMute(true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, initialLoading])

  const updateSettings = useCallback(
    async (payload: Partial<NotificationSettings>) => {
      const response = await fetch('/api/notifications', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email_notifications: settings.email_notifications,
          push_notifications: settings.push_notifications,
          sound_enabled: settings.sound_enabled,
          notifications_muted: settings.notifications_muted,
          mute_duration_minutes: settings.mute_duration_minutes,
          ...payload,
        }),
      })

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}))
        throw new Error(errorBody.error ?? translations.notifications.toastSaveErrorDescription)
      }

      const data = (await response.json()) as NotificationSettings
      setSettings({
        email_notifications: data.email_notifications,
        push_notifications: data.push_notifications,
        sound_enabled: data.sound_enabled,
        notifications_muted: data.notifications_muted,
        muted_until: data.muted_until,
        mute_duration_minutes: data.mute_duration_minutes ?? 60,
      })

      return data
    },
    [settings, translations.notifications.toastSaveErrorDescription]
  )

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await updateSettings({})
      toast({
        title: translations.notifications.toastSaveSuccess,
        description: translations.notifications.toastSaveDescription,
      })
    } catch (error) {
      toast({
        title: translations.notifications.toastSaveError,
        description: error instanceof Error ? error.message : translations.notifications.toastSaveErrorDescription,
        variant: 'destructive',
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleQuickMute = async (isAuto = false) => {
    const nextMutedState = !settings.notifications_muted
    setIsMuting(true)

    try {
      const data = await updateSettings({
        notifications_muted: nextMutedState,
        mute_duration_minutes: nextMutedState
          ? settings.mute_duration_minutes ?? 60
          : settings.mute_duration_minutes ?? 60,
      })

      const durationLabel = durationOptions.find(
        (option) => option.value === String(data.mute_duration_minutes ?? settings.mute_duration_minutes ?? 60)
      )?.label

      toast({
        title: nextMutedState
          ? translations.notifications.quickMutedToast
          : translations.notifications.quickUnmutedToast,
        description: nextMutedState
          ? `${translations.notifications.quickMutedDescriptionPrefix} ${durationLabel ?? ''}`.trim()
          : translations.notifications.quickUnmutedDescription,
      })

      if (isAuto) {
        const params = new URLSearchParams(window.location.search)
        params.delete('mute')
        const newUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}`
        window.history.replaceState({}, '', newUrl)
      }
    } catch (error) {
      toast({
        title: translations.notifications.toastSaveError,
        description: error instanceof Error ? error.message : translations.notifications.toastSaveErrorDescription,
        variant: 'destructive',
      })
    } finally {
      setIsMuting(false)
    }
  }

  if (!isHydrated) {
    return <div className="p-6 text-sm text-muted-foreground">{translations.notifications.loadingFallback}</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{translations.notifications.title}</h1>
          <p className="text-muted-foreground">
            {translations.notifications.description}
          </p>
        </div>
        <Button
          variant={settings.notifications_muted ? 'default' : 'outline'}
          onClick={() => handleQuickMute()}
          disabled={initialLoading || isMuting}
        >
          {isMuting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {translations.notifications.savingButton}
            </>
          ) : settings.notifications_muted ? (
            <>
              <BellOff className="mr-2 h-4 w-4" />
              {translations.notifications.quickActivate}
            </>
          ) : (
            <>
              <Bell className="mr-2 h-4 w-4" />
              {translations.notifications.quickMute}
            </>
          )}
        </Button>
      </div>

      {/* Mute Settings */}
      {settings.notifications_muted && (
        <Card className="border-orange-500/50 bg-orange-500/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-600">
              <BellOff className="h-5 w-5" />
              {translations.notifications.muteCardTitle}
            </CardTitle>
            <CardDescription>
              {translations.notifications.muteCardDescription}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="mute-duration">{translations.notifications.muteDurationLabel}</Label>
              <Select
                value={selectedDurationValue}
                onValueChange={async (value) => {
                  const minutes = Number(value)
                  setSettings((prev) => ({ ...prev, mute_duration_minutes: minutes }))
                  try {
                    await updateSettings({ mute_duration_minutes: minutes })
                  } catch (error) {
                    toast({
                      title: translations.notifications.toastSaveError,
                      description:
                        error instanceof Error
                          ? error.message
                          : translations.notifications.toastSaveErrorDescription,
                      variant: 'destructive',
                    })
                  }
                }}
              >
                <SelectTrigger id="mute-duration">
                  <SelectValue placeholder={translations.notifications.muteDurationPlaceholder} />
                </SelectTrigger>
                <SelectContent>
                  {durationOptions.map((duration) => (
                    <SelectItem key={duration.value} value={duration.value}>
                      {duration.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Notification Types */}
      <Card>
        <CardHeader>
          <CardTitle>{translations.notifications.typesTitle}</CardTitle>
          <CardDescription>
            {translations.notifications.typesDescription}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="font-medium">{translations.notifications.channels.emailTitle}</p>
                <p className="text-sm text-muted-foreground">
                  {translations.notifications.channels.emailDescription}
                </p>
              </div>
            </div>
            <Switch
              checked={settings.email_notifications}
              onCheckedChange={(checked) =>
                setSettings((prev) => ({ ...prev, email_notifications: checked }))
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="font-medium">{translations.notifications.channels.pushTitle}</p>
                <p className="text-sm text-muted-foreground">
                  {translations.notifications.channels.pushDescription}
                </p>
              </div>
            </div>
            <Switch
              checked={settings.push_notifications}
              onCheckedChange={(checked) =>
                setSettings((prev) => ({ ...prev, push_notifications: checked }))
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {settings.sound_enabled ? (
                <Volume2 className="h-5 w-5 text-muted-foreground" />
              ) : (
                <VolumeX className="h-5 w-5 text-muted-foreground" />
              )}
              <div>
                <p className="font-medium">{translations.notifications.channels.soundTitle}</p>
                <p className="text-sm text-muted-foreground">
                  {translations.notifications.channels.soundDescription}
                </p>
              </div>
            </div>
            <Switch
              checked={settings.sound_enabled}
              onCheckedChange={(checked) =>
                setSettings((prev) => ({ ...prev, sound_enabled: checked }))
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Notification Preferences */}
      <Card>
        <CardHeader>
          <CardTitle>{translations.notifications.preferencesTitle}</CardTitle>
          <CardDescription>
            {translations.notifications.preferencesDescription}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">{translations.notifications.preferenceItems.messagesTitle}</p>
              <p className="text-sm text-muted-foreground">
                {translations.notifications.preferenceItems.messagesDescription}
              </p>
            </div>
            <Switch defaultChecked />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">{translations.notifications.preferenceItems.mentionsTitle}</p>
              <p className="text-sm text-muted-foreground">
                {translations.notifications.preferenceItems.mentionsDescription}
              </p>
            </div>
            <Switch defaultChecked />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">{translations.notifications.preferenceItems.systemTitle}</p>
              <p className="text-sm text-muted-foreground">
                {translations.notifications.preferenceItems.systemDescription}
              </p>
            </div>
            <Switch defaultChecked />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">{translations.notifications.preferenceItems.remindersTitle}</p>
              <p className="text-sm text-muted-foreground">
                {translations.notifications.preferenceItems.remindersDescription}
              </p>
            </div>
            <Switch defaultChecked />
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={isSaving || initialLoading}>
          {isSaving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> {translations.notifications.savingButton}
            </>
          ) : (
            translations.notifications.saveButton
          )}
        </Button>
      </div>
    </div>
  )
}

export default function NotificacoesPage() {
  const translations = useTranslations()
  return (
    <Suspense fallback={<div className="p-6">{translations.notifications.loadingFallback}</div>}>
      <NotificacoesContent />
    </Suspense>
  )
}
