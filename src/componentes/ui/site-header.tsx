'use client'

import { usePathname } from 'next/navigation'
import { Separator } from "@/componentes/ui/ui/separator"
import { SidebarTrigger } from "@/componentes/ui/ui/sidebar"
import UserStatusDropdown from '@/componentes/header/UserStatusDropdown'

// Tipos e funções no mesmo arquivo - seguindo as regras
type PageTitle = {
  [key: string]: string
}

type UserData = {
  name: string
  email: string
  initials: string
  avatarUrl?: string | null
  statusEmoji?: string
  statusMessage?: string
  isOnline?: boolean
}

export function SiteHeader() {
  const pathname = usePathname()

  // Função utilitária no mesmo arquivo
  const getPageTitle = (): string => {
    const titles: PageTitle = {
      '/dashboard': 'Dashboard',
      '/projetos': 'Projetos',
      '/configuracoes': 'Configurações',
      '/perfil': 'Perfil',
      '/temas': 'Temas',
      '/notificacoes': 'Notificações',
      '/administracao': 'Administração',
      '/insights': 'Insights',
      '/relatorios': 'Relatórios',
    }

    return titles[pathname] || 'Isacar'
  }

  // Dados do usuário - em produção viriam do Supabase
  const userData: UserData = {
    name: 'Usuário',
    email: 'usuario@isacar.io',
    initials: 'US',
    avatarUrl: null,
    statusEmoji: '😊',
    statusMessage: 'Trabalhando',
    isOnline: true,
  }

  return (
    <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center gap-2 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
      <div className="flex w-full items-center justify-between gap-2 px-3 sm:px-4 lg:px-6">
        <div className="flex items-center gap-2">
          <SidebarTrigger className="-ml-1" />
          <Separator
            orientation="vertical"
            className="mr-2 h-4 hidden sm:block"
          />
          <h1 className="text-sm sm:text-base font-medium truncate">{getPageTitle()}</h1>
        </div>
        
        <div className="flex items-center gap-1 sm:gap-2">
          <UserStatusDropdown user={userData} />
        </div>
      </div>
    </header>
  )
}
