'use client'

import { useEffect, useMemo, useState } from 'react'
import { Globe, Clock, Save, Loader2 } from 'lucide-react'
import { Button } from '@/componentes/ui/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/componentes/ui/ui/card'
import { Label } from '@/componentes/ui/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/componentes/ui/ui/select'
import { useToast } from '@/componentes/ui/hooks/use-toast'
import { useAppSettingsStore, useTranslations } from '@/componentes/app-settings-provider'

type LanguageKey = 'pt-BR' | 'en-US' | 'es-ES'

const languages = [
  { value: 'pt-BR', label: 'Português (Brasil)' },
  { value: 'en-US', label: 'English (US)' },
  { value: 'es-ES', label: 'Español' },
]

const timezones = [
  { value: 'America/Sao_Paulo', label: 'Brasília (GMT-3)' },
  { value: 'America/New_York', label: 'Nova York (GMT-5)' },
  { value: 'Europe/London', label: 'Londres (GMT+0)' },
  { value: 'Europe/Paris', label: 'Paris (GMT+1)' },
  { value: 'Asia/Tokyo', label: 'Tóquio (GMT+9)' },
]

const dateFormats = [
  { value: 'DD/MM/AAAA', label: 'DD/MM/AAAA' },
  { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY' },
  { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD' },
]

const timeFormats = [
  { value: '24h', label: '24 horas' },
  { value: '12h', label: '12 horas' },
]

const currencies = [
  { value: 'BRL', label: 'Real (R$)' },
  { value: 'USD', label: 'Dólar (US$)' },
  { value: 'EUR', label: 'Euro (€)' },
]

export default function ConfiguracoesPage() {
  const { toast } = useToast()
  const translations = useTranslations()
  const { settings, setSettings, loading } = useAppSettingsStore((state) => ({
    settings: state.settings,
    setSettings: state.setSettings,
    loading: state.loading,
  }))
  const [isSaving, setIsSaving] = useState(false)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])
  const handleSave = async () => {
    setIsSaving(true)
    try {
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(settings),
      })

      const body = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(body.error ?? 'Não foi possível salvar as configurações.')
      }

      setSettings(body)

      toast({
        title: translations.config.toastSaveSuccess,
        description: translations.config.toastSaveDescription,
      })
    } catch (error) {
      toast({
        title: translations.config.toastSaveError,
        description:
          error instanceof Error
            ? error.message
            : translations.config.toastSaveErrorDescription,
        variant: 'destructive',
      })
    } finally {
      setIsSaving(false)
    }
  }

  const currentTime = useMemo(() => {
    if (!isClient) {
      return '...'
    }
    try {
      return new Intl.DateTimeFormat(settings.language ?? 'pt-BR', {
        timeZone: settings.timezone,
        dateStyle: 'full',
        timeStyle: 'short',
      }).format(new Date())
    } catch {
      return new Intl.DateTimeFormat('pt-BR', {
        timeZone: settings.timezone,
        dateStyle: 'full',
        timeStyle: 'short',
      }).format(new Date())
    }
  }, [isClient, settings.language, settings.timezone])

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{translations.config.title}</h1>
        <p className="text-muted-foreground">
          {translations.config.description}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Language Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              {translations.config.languageTitle}
            </CardTitle>
            <CardDescription>
              {translations.config.languageDescription}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="language">{translations.config.languageLabel}</Label>
              <Select
                value={settings.language}
                onValueChange={(value: LanguageKey) => setSettings({ language: value })}
              >
                <SelectTrigger id="language">
                  <SelectValue placeholder={translations.config.languageLabel} />
                </SelectTrigger>
                <SelectContent>
                  {languages.map((lang) => (
                    <SelectItem key={lang.value} value={lang.value}>
                      {lang.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {translations.config.languageHelper}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Timezone Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              {translations.config.timezoneTitle}
            </CardTitle>
            <CardDescription>
              {translations.config.timezoneDescription}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="timezone">{translations.config.timezoneLabel}</Label>
              <Select
                value={settings.timezone}
                onValueChange={(value) => setSettings({ timezone: value })}
              >
                <SelectTrigger id="timezone">
                  <SelectValue placeholder={translations.config.timezoneLabel} />
                </SelectTrigger>
                <SelectContent>
                  {timezones.map((tz) => (
                    <SelectItem key={tz.value} value={tz.value}>
                      {tz.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {translations.config.timezoneHelper} {currentTime}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Save Button */}
      <Card>
        <CardContent className="flex items-center justify-between pt-6">
          <div>
            <p className="font-medium">{translations.config.saveTitle}</p>
            <p className="text-sm text-muted-foreground">
              {translations.config.saveDescription}
            </p>
          </div>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> {translations.config.savingButton}
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" /> {translations.config.saveButton}
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Additional Settings */}
      <Card>
        <CardHeader>
          <CardTitle>{translations.config.additionalTitle}</CardTitle>
          <CardDescription>{translations.config.additionalDescription}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="font-medium">{translations.config.dateFormatTitle}</p>
              <p className="text-sm text-muted-foreground">
                {translations.config.dateFormatDescription}
              </p>
            </div>
            <div className="w-full max-w-xs">
              <Select
                value={settings.date_format}
                onValueChange={(value) => setSettings({ date_format: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o formato" />
                </SelectTrigger>
                <SelectContent>
                  {dateFormats.map((format) => (
                    <SelectItem key={format.value} value={format.value}>
                      {format.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="font-medium">{translations.config.timeFormatTitle}</p>
              <p className="text-sm text-muted-foreground">
                {translations.config.timeFormatDescription}
              </p>
            </div>
            <div className="w-full max-w-xs">
              <Select
                value={settings.time_format}
                onValueChange={(value) => setSettings({ time_format: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o formato" />
                </SelectTrigger>
                <SelectContent>
                  {timeFormats.map((format) => (
                    <SelectItem key={format.value} value={format.value}>
                      {format.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="font-medium">{translations.config.currencyTitle}</p>
              <p className="text-sm text-muted-foreground">
                {translations.config.currencyDescription}
              </p>
            </div>
            <div className="w-full max-w-xs">
              <Select
                value={settings.currency}
                onValueChange={(value) => setSettings({ currency: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a moeda" />
                </SelectTrigger>
                <SelectContent>
                  {currencies.map((currency) => (
                    <SelectItem key={currency.value} value={currency.value}>
                      {currency.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
