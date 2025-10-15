import type { ReactNode } from 'react'

import PopupManager from '@/componentes/PopupManager'
import { AppSidebar } from '@/componentes/ui/app-sidebar'
import { SiteHeader } from '@/componentes/ui/site-header'
import { SidebarInset, SidebarProvider } from '@/componentes/ui/ui/sidebar'

export type AppLayoutProps = {
  children: ReactNode
}

export default function AppLayout({ children }: AppLayoutProps) {
  return (
    <SidebarProvider>
      <PopupManager />
      <AppSidebar />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col p-4 lg:p-6">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
