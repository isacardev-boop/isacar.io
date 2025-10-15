"use client"

import { useMemo } from 'react'
import { Monitor, Moon, Sun, Check } from 'lucide-react'
import { Button } from '@/componentes/ui/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/componentes/ui/ui/card'
import { Label } from '@/componentes/ui/ui/label'
import { RadioGroup, RadioGroupItem } from '@/componentes/ui/ui/radio-group'
import { useToast } from '@/componentes/ui/hooks/use-toast'
import { cn } from '@/lib/utils'
import { useTheme } from 'next-themes'
import { useTranslations } from '@/componentes/app-settings-provider'

type Theme = 'light' | 'dark' | 'system'

export default function TemasPage() {
  const { setTheme, resolvedTheme, theme } = useTheme()
  const { toast } = useToast()
  const translations = useTranslations()

  const themes = [
    {
      value: 'light' as Theme,
      label: translations.themes.lightLabel,
      icon: Sun,
      description: translations.themes.lightDescription,
    },
    {
      value: 'dark' as Theme,
      label: translations.themes.darkLabel,
      icon: Moon,
      description: translations.themes.darkDescription,
    },
    {
      value: 'system' as Theme,
      label: translations.themes.systemLabel,
      icon: Monitor,
      description: translations.themes.systemDescription,
    },
  ]

  const selectedTheme = useMemo<Theme>(() => {
    if (theme === 'system') return 'system'
    return (theme as Theme) ?? 'system'
  }, [theme])

  const handleSelectTheme = (value: Theme) => {
    setTheme(value)
    toast({
      title: translations.themes.toastUpdated,
      description:
        value === 'system'
          ? translations.themes.toastDescriptionSystem
          : value === 'light'
            ? translations.themes.toastDescriptionLight
            : translations.themes.toastDescriptionDark,
    })
  }

  const previewTheme = theme === 'system' ? resolvedTheme ?? 'light' : theme

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{translations.themes.title}</h1>
        <p className="text-muted-foreground">
          {translations.themes.description}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{translations.themes.appearanceTitle}</CardTitle>
          <CardDescription>
            {translations.themes.appearanceDescription}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <RadioGroup value={selectedTheme} onValueChange={(value) => handleSelectTheme(value as Theme)}>
            <div className="grid gap-4 sm:grid-cols-3">
              {themes.map((themeOption) => {
                const Icon = themeOption.icon
                const isSelected = selectedTheme === themeOption.value

                return (
                  <label
                    key={themeOption.value}
                    htmlFor={themeOption.value}
                    className={cn(
                      'relative flex cursor-pointer flex-col gap-3 rounded-lg border-2 p-4 transition-all hover:bg-muted/50',
                      isSelected ? 'border-primary bg-primary/5' : 'border-border'
                    )}
                  >
                    <RadioGroupItem value={themeOption.value} id={themeOption.value} className="sr-only" />
                    <div className="flex items-center justify-between">
                      <Icon className={cn('h-5 w-5', isSelected ? 'text-primary' : 'text-muted-foreground')} />
                      {isSelected && (
                        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary">
                          <Check className="h-3 w-3 text-primary-foreground" />
                        </div>
                      )}
                    </div>
                    <div>
                      <p className={cn('font-medium', isSelected ? 'text-primary' : 'text-foreground')}>
                        {themeOption.label}
                      </p>
                      <p className="text-xs text-muted-foreground">{themeOption.description}</p>
                    </div>
                  </label>
                )
              })}
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{translations.themes.previewTitle}</CardTitle>
          <CardDescription>
            {translations.themes.previewDescription}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-border bg-background p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">{translations.themes.previewTitle}</h3>
                  <p className="text-sm text-muted-foreground">
                    {previewTheme === 'dark'
                      ? translations.themes.previewDark
                      : translations.themes.previewLight}
                  </p>
                </div>
                <Button size="sm">{translations.header.profile}</Button>
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                <div className="rounded-md bg-muted p-3">
                  <p className="text-sm font-medium">Card 1</p>
                  <p className="text-xs text-muted-foreground">Conteúdo</p>
                </div>
                <div className="rounded-md bg-muted p-3">
                  <p className="text-sm font-medium">Card 2</p>
                  <p className="text-xs text-muted-foreground">Conteúdo</p>
                </div>
                <div className="rounded-md bg-muted p-3">
                  <p className="text-sm font-medium">Card 3</p>
                  <p className="text-xs text-muted-foreground">Conteúdo</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
