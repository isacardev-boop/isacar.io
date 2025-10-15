'use client'

import { type ReactNode, useEffect } from 'react'
import { create } from 'zustand'

type LanguageKey = 'pt-BR' | 'en-US' | 'es-ES'

type AppSettings = {
  language: LanguageKey
  timezone: string
  date_format: string
  time_format: string
  currency: string
}

type AppSettingsStore = {
  settings: AppSettings
  loading: boolean
  error?: string
  setSettings: (settings: Partial<AppSettings>) => void
  replaceSettings: (settings: AppSettings) => void
  fetchSettings: () => Promise<void>
}

const defaultSettings: AppSettings = {
  language: 'pt-BR',
  timezone: 'America/Sao_Paulo',
  date_format: 'DD/MM/AAAA',
  time_format: '24h',
  currency: 'BRL',
}

export const useAppSettingsStore = create<AppSettingsStore>((set) => ({
  settings: defaultSettings,
  loading: true,
  setSettings: (partial) =>
    set((state) => ({
      settings: { ...state.settings, ...partial },
    })),
  replaceSettings: (settings) =>
    set({
      settings,
      loading: false,
      error: undefined,
    }),
  fetchSettings: async () => {
    try {
      // Usar configurações padrão sem fazer requisição
      // (evita erro 401 no console quando não autenticado)
      set({
        settings: defaultSettings,
        loading: false,
        error: undefined,
      })
    } catch (error) {
      // Usa configurações padrão em caso de erro
      set({ 
        settings: defaultSettings,
        loading: false, 
        error: undefined 
      })
    }
  },
}))

export function AppSettingsProvider({ children }: { children: ReactNode }) {
  const fetchSettings = useAppSettingsStore((state) => state.fetchSettings)
  const settings = useAppSettingsStore((state) => state.settings)
  const loading = useAppSettingsStore((state) => state.loading)

  useEffect(() => {
    void fetchSettings()
  }, [fetchSettings])

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = settings.language
    }

    if (typeof window !== 'undefined' && !loading) {
      window.dispatchEvent(
        new CustomEvent('user-settings-updated', {
          detail: settings,
        })
      )
    }
  }, [settings, loading])

  return <>{children}</>
}

const translations = {
  'pt-BR': {
    sidebar: {
      searchPlaceholder: 'Buscar...',
      overviewTitle: 'Visão geral',
      dashboard: 'Dashboard',
      projects: 'Projetos',
      teams: 'Times',
      addTeam: 'Adicionar novo time',
      account: 'Conta',
      billing: 'Faturamento',
      notifications: 'Notificações',
      logout: 'Sair',
    },
    header: {
      configureStatus: 'Configurar status',
      statusPlaceholder: 'Defina seu status...',
      profile: 'Perfil',
      themes: 'Temas',
      settings: 'Configurações',
      notificationSettings: 'Configurações de notificação',
      muteNotifications: 'Silenciar notificações',
      logout: 'Sair',
      statusSaved: 'Status atualizado',
      statusError: 'Não foi possível atualizar o status.',
    },
    config: {
      title: 'Configurações',
      description: 'Gerencie as configurações gerais do sistema.',
      languageTitle: 'Idioma',
      languageDescription: 'Escolha o idioma da interface do sistema.',
      languageLabel: 'Idioma preferido',
      languageHelper: 'A interface será exibida no idioma selecionado.',
      timezoneTitle: 'Fuso horário',
      timezoneDescription: 'Configure o fuso horário para exibição de datas e horários.',
      timezoneLabel: 'Fuso horário',
      timezoneHelper: 'Horário atual:',
      saveTitle: 'Salvar alterações',
      saveDescription: 'As configurações serão aplicadas imediatamente.',
      saveButton: 'Salvar',
      savingButton: 'Salvando...',
      toastSaveSuccess: 'Configurações salvas',
      toastSaveDescription: 'Suas preferências foram atualizadas com sucesso.',
      toastSaveError: 'Erro ao salvar',
      toastSaveErrorDescription: 'Não foi possível atualizar as configurações.',
      toastLoadError: 'Erro ao carregar configurações',
      additionalTitle: 'Outras configurações',
      additionalDescription: 'Configurações adicionais do sistema.',
      dateFormatTitle: 'Formato de data',
      dateFormatDescription: 'Escolha como as datas serão exibidas no sistema.',
      timeFormatTitle: 'Formato de hora',
      timeFormatDescription: 'Defina se os horários serão exibidos em 12h ou 24h.',
      currencyTitle: 'Moeda padrão',
      currencyDescription: 'Essa moeda será usada nos relatórios e cards financeiros.',
    },
    themes: {
      title: 'Temas',
      description: 'Personalize a aparência da interface de acordo com sua preferência.',
      appearanceTitle: 'Aparência',
      appearanceDescription: 'Escolha como deseja visualizar a interface do sistema.',
      previewTitle: 'Pré-visualização',
      previewDescription: 'Veja como a interface ficará com o tema selecionado.',
      previewLight: 'Modo claro ativo – ideal para ambientes iluminados.',
      previewDark: 'Modo escuro ativo – contraste reduzido para ambientes escuros.',
      toastUpdated: 'Tema atualizado',
      toastDescriptionLight: 'Tema claro ativado com sucesso.',
      toastDescriptionDark: 'Tema escuro ativado com sucesso.',
      toastDescriptionSystem: 'Aplicando o tema conforme as preferências do dispositivo.',
      lightLabel: 'Claro',
      darkLabel: 'Escuro',
      systemLabel: 'Sistema',
      lightDescription: 'Interface clara para ambientes iluminados',
      darkDescription: 'Interface escura para reduzir cansaço visual',
      systemDescription: 'Segue as preferências do seu dispositivo',
    },
    notifications: {
      title: 'Notificações',
      description: 'Gerencie como e quando você recebe notificações.',
      quickMute: 'Silenciar',
      quickActivate: 'Ativar notificações',
      quickMutedToast: 'Notificações silenciadas',
      quickUnmutedToast: 'Notificações ativadas',
      quickMutedDescriptionPrefix: 'Silenciadas por',
      quickUnmutedDescription: 'Você voltará a receber notificações.',
      muteCardTitle: 'Notificações silenciadas',
      muteCardDescription: 'Você não receberá notificações durante o período selecionado.',
      muteDurationLabel: 'Duração do silenciamento',
      muteDurationPlaceholder: 'Selecione a duração',
      muteDurations: [
        { value: '30', label: '30 minutos' },
        { value: '60', label: '1 hora' },
        { value: '120', label: '2 horas' },
        { value: '240', label: '4 horas' },
        { value: '480', label: '8 horas' },
        { value: '1440', label: '24 horas' },
      ],
      typesTitle: 'Tipos de notificação',
      typesDescription: 'Escolha quais canais de notificação deseja receber.',
      channels: {
        emailTitle: 'Notificações por e-mail',
        emailDescription: 'Receba atualizações importantes por e-mail.',
        pushTitle: 'Notificações push',
        pushDescription: 'Receba notificações em tempo real no navegador.',
        soundTitle: 'Sons de notificação',
        soundDescription: 'Reproduzir som ao receber notificações.',
      },
      preferencesTitle: 'Preferências de notificação',
      preferencesDescription: 'Personalize quais eventos geram notificações.',
      preferenceItems: {
        messagesTitle: 'Novas mensagens',
        messagesDescription: 'Quando alguém enviar uma mensagem.',
        mentionsTitle: 'Menções',
        mentionsDescription: 'Quando alguém mencionar você.',
        systemTitle: 'Atualizações do sistema',
        systemDescription: 'Novidades e atualizações importantes.',
        remindersTitle: 'Lembretes',
        remindersDescription: 'Lembretes de tarefas e compromissos.',
      },
      saveButton: 'Salvar preferências',
      savingButton: 'Salvando...',
      toastSaveSuccess: 'Configurações salvas',
      toastSaveDescription: 'Suas preferências de notificação foram atualizadas.',
      toastSaveError: 'Erro ao salvar',
      toastSaveErrorDescription: 'Não foi possível atualizar as configurações.',
      loadingFallback: 'Carregando...',
    },
  },
  'en-US': {
    sidebar: {
      searchPlaceholder: 'Search...',
      overviewTitle: 'Overview',
      dashboard: 'Dashboard',
      projects: 'Projects',
      teams: 'Teams',
      addTeam: 'Add new team',
      account: 'Account',
      billing: 'Billing',
      notifications: 'Notifications',
      logout: 'Log out',
    },
    header: {
      configureStatus: 'Set status',
      statusPlaceholder: 'Set your status...',
      profile: 'Profile',
      themes: 'Themes',
      settings: 'Settings',
      notificationSettings: 'Notification settings',
      muteNotifications: 'Mute notifications',
      logout: 'Log out',
      statusSaved: 'Status updated',
      statusError: 'Unable to update status.',
    },
    config: {
      title: 'Settings',
      description: 'Manage the global preferences of the system.',
      languageTitle: 'Language',
      languageDescription: 'Choose the interface language.',
      languageLabel: 'Preferred language',
      languageHelper: 'The interface will be displayed in the selected language.',
      timezoneTitle: 'Time zone',
      timezoneDescription: 'Configure the time zone for displaying dates and times.',
      timezoneLabel: 'Time zone',
      timezoneHelper: 'Current time:',
      saveTitle: 'Save changes',
      saveDescription: 'Settings will be applied immediately.',
      saveButton: 'Save',
      savingButton: 'Saving...',
      toastSaveSuccess: 'Settings saved',
      toastSaveDescription: 'Your preferences were updated successfully.',
      toastSaveError: 'Error saving',
      toastSaveErrorDescription: 'We could not update your preferences.',
      toastLoadError: 'Error loading settings',
      additionalTitle: 'Additional settings',
      additionalDescription: 'Extra preferences for the system.',
      dateFormatTitle: 'Date format',
      dateFormatDescription: 'Choose how dates are displayed.',
      timeFormatTitle: 'Time format',
      timeFormatDescription: 'Define whether times use 12h or 24h.',
      currencyTitle: 'Default currency',
      currencyDescription: 'This currency will be used in reports and dashboards.',
    },
    themes: {
      title: 'Themes',
      description: 'Customize the appearance of the interface.',
      appearanceTitle: 'Appearance',
      appearanceDescription: 'Choose how the interface should look.',
      previewTitle: 'Preview',
      previewDescription: 'See how the interface looks with the selected theme.',
      previewLight: 'Light mode active – ideal for bright environments.',
      previewDark: 'Dark mode active – great for dark environments.',
      toastUpdated: 'Theme updated',
      toastDescriptionLight: 'Light theme enabled successfully.',
      toastDescriptionDark: 'Dark theme enabled successfully.',
      toastDescriptionSystem: 'Following the device preference.',
      lightLabel: 'Light',
      darkLabel: 'Dark',
      systemLabel: 'System',
      lightDescription: 'Light interface for bright environments',
      darkDescription: 'Dark interface to reduce eye strain',
      systemDescription: 'Follows your device preferences',
    },
    notifications: {
      title: 'Notifications',
      description: 'Manage how and when you receive notifications.',
      quickMute: 'Mute',
      quickActivate: 'Enable notifications',
      quickMutedToast: 'Notifications muted',
      quickUnmutedToast: 'Notifications enabled',
      quickMutedDescriptionPrefix: 'Muted for',
      quickUnmutedDescription: 'You will start receiving notifications again.',
      muteCardTitle: 'Notifications muted',
      muteCardDescription: 'You will not receive notifications during the selected period.',
      muteDurationLabel: 'Mute duration',
      muteDurationPlaceholder: 'Select a duration',
      muteDurations: [
        { value: '30', label: '30 minutes' },
        { value: '60', label: '1 hour' },
        { value: '120', label: '2 hours' },
        { value: '240', label: '4 hours' },
        { value: '480', label: '8 hours' },
        { value: '1440', label: '24 hours' },
      ],
      typesTitle: 'Notification types',
      typesDescription: 'Choose which notification channels you want to receive.',
      channels: {
        emailTitle: 'Email notifications',
        emailDescription: 'Receive important updates via email.',
        pushTitle: 'Push notifications',
        pushDescription: 'Receive real-time notifications in the browser.',
        soundTitle: 'Notification sounds',
        soundDescription: 'Play a sound when a notification arrives.',
      },
      preferencesTitle: 'Notification preferences',
      preferencesDescription: 'Customize which events trigger notifications.',
      preferenceItems: {
        messagesTitle: 'New messages',
        messagesDescription: 'When someone sends you a message.',
        mentionsTitle: 'Mentions',
        mentionsDescription: 'When someone mentions you.',
        systemTitle: 'System updates',
        systemDescription: 'News and important updates.',
        remindersTitle: 'Reminders',
        remindersDescription: 'Reminders for tasks and appointments.',
      },
      saveButton: 'Save preferences',
      savingButton: 'Saving...',
      toastSaveSuccess: 'Settings saved',
      toastSaveDescription: 'Your notification preferences were updated.',
      toastSaveError: 'Error saving',
      toastSaveErrorDescription: 'We could not update your preferences.',
      loadingFallback: 'Loading...',
    },
  },
  'es-ES': {
    sidebar: {
      searchPlaceholder: 'Buscar...',
      overviewTitle: 'Visión general',
      dashboard: 'Panel',
      projects: 'Proyectos',
      teams: 'Equipos',
      addTeam: 'Agregar nuevo equipo',
      account: 'Cuenta',
      billing: 'Facturación',
      notifications: 'Notificaciones',
      logout: 'Cerrar sesión',
    },
    header: {
      configureStatus: 'Configurar estado',
      statusPlaceholder: 'Define tu estado...',
      profile: 'Perfil',
      themes: 'Temas',
      settings: 'Configuraciones',
      notificationSettings: 'Configuración de notificaciones',
      muteNotifications: 'Silenciar notificaciones',
      logout: 'Cerrar sesión',
      statusSaved: 'Estado actualizado',
      statusError: 'No se pudo actualizar el estado.',
    },
    config: {
      title: 'Configuraciones',
      description: 'Administra las preferencias generales del sistema.',
      languageTitle: 'Idioma',
      languageDescription: 'Elige el idioma de la interfaz.',
      languageLabel: 'Idioma preferido',
      languageHelper: 'La interfaz se mostrará en el idioma seleccionado.',
      timezoneTitle: 'Zona horaria',
      timezoneDescription: 'Configura la zona horaria para mostrar fechas y horas.',
      timezoneLabel: 'Zona horaria',
      timezoneHelper: 'Hora actual:',
      saveTitle: 'Guardar cambios',
      saveDescription: 'Las configuraciones se aplicarán inmediatamente.',
      saveButton: 'Guardar',
      savingButton: 'Guardando...',
      toastSaveSuccess: 'Configuraciones guardadas',
      toastSaveDescription: 'Tus preferencias se actualizaron correctamente.',
      toastSaveError: 'Error al guardar',
      toastSaveErrorDescription: 'No se pudo actualizar las configuraciones.',
      toastLoadError: 'Error al cargar configuraciones',
      additionalTitle: 'Otras configuraciones',
      additionalDescription: 'Preferencias adicionales del sistema.',
      dateFormatTitle: 'Formato de fecha',
      dateFormatDescription: 'Elige cómo se mostrarán las fechas.',
      timeFormatTitle: 'Formato de hora',
      timeFormatDescription: 'Define si las horas usan 12h o 24h.',
      currencyTitle: 'Moneda predeterminada',
      currencyDescription: 'Esta moneda se usará en los informes y el panel.',
    },
    themes: {
      title: 'Temas',
      description: 'Personaliza la apariencia de la interfaz.',
      appearanceTitle: 'Apariencia',
      appearanceDescription: 'Elige cómo quieres ver la interfaz.',
      previewTitle: 'Vista previa',
      previewDescription: 'Mira cómo se ve la interfaz con el tema seleccionado.',
      previewLight: 'Modo claro activo: ideal para ambientes iluminados.',
      previewDark: 'Modo oscuro activo: ideal para ambientes oscuros.',
      toastUpdated: 'Tema actualizado',
      toastDescriptionLight: 'Tema claro activado correctamente.',
      toastDescriptionDark: 'Tema oscuro activado correctamente.',
      toastDescriptionSystem: 'Usando la preferencia del dispositivo.',
      lightLabel: 'Claro',
      darkLabel: 'Oscuro',
      systemLabel: 'Sistema',
      lightDescription: 'Interfaz clara para entornos iluminados',
      darkDescription: 'Interfaz oscura para reducir la fatiga visual',
      systemDescription: 'Sigue las preferencias de tu dispositivo',
    },
    notifications: {
      title: 'Notificaciones',
      description: 'Administra cómo y cuándo recibes notificaciones.',
      quickMute: 'Silenciar',
      quickActivate: 'Activar notificaciones',
      quickMutedToast: 'Notificaciones silenciadas',
      quickUnmutedToast: 'Notificaciones activadas',
      quickMutedDescriptionPrefix: 'Silenciadas por',
      quickUnmutedDescription: 'Volverás a recibir notificaciones.',
      muteCardTitle: 'Notificaciones silenciadas',
      muteCardDescription: 'No recibirás notificaciones durante el período seleccionado.',
      muteDurationLabel: 'Duración del silencio',
      muteDurationPlaceholder: 'Selecciona una duración',
      muteDurations: [
        { value: '30', label: '30 minutos' },
        { value: '60', label: '1 hora' },
        { value: '120', label: '2 horas' },
        { value: '240', label: '4 horas' },
        { value: '480', label: '8 horas' },
        { value: '1440', label: '24 horas' },
      ],
      typesTitle: 'Tipos de notificación',
      typesDescription: 'Elige qué canales de notificación deseas recibir.',
      channels: {
        emailTitle: 'Notificaciones por correo',
        emailDescription: 'Recibe actualizaciones importantes por correo electrónico.',
        pushTitle: 'Notificaciones push',
        pushDescription: 'Recibe notificaciones en tiempo real en el navegador.',
        soundTitle: 'Sonidos de notificación',
        soundDescription: 'Reproduce un sonido al recibir notificaciones.',
      },
      preferencesTitle: 'Preferencias de notificación',
      preferencesDescription: 'Personaliza qué eventos generan notificaciones.',
      preferenceItems: {
        messagesTitle: 'Nuevos mensajes',
        messagesDescription: 'Cuando alguien envía un mensaje.',
        mentionsTitle: 'Menciones',
        mentionsDescription: 'Cuando alguien te menciona.',
        systemTitle: 'Actualizaciones del sistema',
        systemDescription: 'Novedades y actualizaciones importantes.',
        remindersTitle: 'Recordatorios',
        remindersDescription: 'Recordatorios de tareas y compromisos.',
      },
      saveButton: 'Guardar preferencias',
      savingButton: 'Guardando...', 
      toastSaveSuccess: 'Configuraciones guardadas',
      toastSaveDescription: 'Tus preferencias de notificación se actualizaron correctamente.',
      toastSaveError: 'Error al guardar',
      toastSaveErrorDescription: 'No se pudo actualizar las preferencias.',
      loadingFallback: 'Cargando...',
    },
  },
}

type Translations = typeof translations['pt-BR']

export function useAppSettings() {
  return useAppSettingsStore((state) => state.settings)
}

export function useTranslations(): Translations {
  const language = useAppSettingsStore((state) => state.settings.language)
  return translations[language] ?? translations['pt-BR']
}
