'use client'

import React, { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose
} from '@/componentes/ui/ui/dialog'
import { Button } from '@/componentes/ui/ui/button'
import { X } from 'lucide-react'

type PopupTemplate = {
  id: string
  title: string
  content_html: string
  is_active: boolean
}

export default function PopupManager() {
  const [popup, setPopup] = useState<PopupTemplate | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const scriptsExecuted = React.useRef(false);

  useEffect(() => {
    const loadPopup = async () => {
      try {
        const response = await fetch('/api/admin/templates?type=promo&active=true', {
          cache: 'no-store',
        })
        if (response.ok) {
          const data = await response.json()
          const activePopups = (data.items ?? []).filter((p: PopupTemplate) => p.is_active)
          
          if (activePopups.length > 0) {
            setPopup(activePopups[0])
            setIsOpen(true)
          }
        }
      } catch (error) {
        console.error('Erro ao carregar popup:', error)
      }
    }

    const hasSeenPopup = sessionStorage.getItem('popup_shown')
    if (!hasSeenPopup) {
      loadPopup()
    }
  }, [])

  useEffect(() => {
    if (isOpen && popup?.content_html && !scriptsExecuted.current) {
      const timer = setTimeout(() => {
        const scripts = document.querySelectorAll('#popup-content script')
        scripts.forEach((script) => {
          const newScript = document.createElement('script')
          if (script.textContent) {
            newScript.textContent = script.textContent
          }
          if (script.getAttribute('src')) {
            newScript.src = script.getAttribute('src') ?? ''
          }
          script.parentNode?.replaceChild(newScript, script)
        })
        scriptsExecuted.current = true;
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [isOpen, popup])

  const handleClose = () => {
    setIsOpen(false)
    sessionStorage.setItem('popup_shown', 'true')
  }

    if (!popup || !isOpen) return null

  

    return (

      <Dialog open={isOpen} onOpenChange={handleClose}>

        <DialogContent className="w-[250px] max-w-none p-0">

          <DialogHeader className="p-0">

            <DialogTitle className="p-6">{popup.title}</DialogTitle>

          </DialogHeader>

          <div

            id="popup-content"

            className="prose prose-sm max-w-none dark:prose-invert overflow-x-hidden [&>*]:max-w-full"

            dangerouslySetInnerHTML={{ __html: popup.content_html }}

          />

        </DialogContent>

      </Dialog>

    )

  }
