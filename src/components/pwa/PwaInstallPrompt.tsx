'use client'

import { useEffect, useState } from 'react'
import { Download, X, Smartphone } from 'lucide-react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export default function PwaInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [isVisible, setIsVisible] = useState(false)
  const [isDismissed, setIsDismissed] = useState(false)

  useEffect(() => {
    // Check if dismissed in this session
    if (sessionStorage.getItem('safepaws_pwa_dismissed') === 'true') {
      return
    }

    const handler = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      setIsVisible(true)
    }

    window.addEventListener('beforeinstallprompt', handler)

    return () => {
      window.removeEventListener('beforeinstallprompt', handler)
    }
  }, [])

  function handleDismiss() {
    setIsVisible(false)
    setIsDismissed(true)
    sessionStorage.setItem('safepaws_pwa_dismissed', 'true')
  }

  async function handleInstall() {
    if (!deferredPrompt) return
    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    if (outcome === 'accepted') {
      setIsVisible(false)
    }
    setDeferredPrompt(null)
  }

  if (!isVisible || isDismissed) return null

  return (
    <div className="fixed bottom-20 right-4 z-40 max-w-sm rounded-2xl border border-border bg-surface p-4 shadow-xl backdrop-blur-md animate-in slide-in-from-bottom-4 duration-300 lg:bottom-4">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
          <Smartphone size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <h4 className="text-xs font-bold text-text">Install SafePaws App</h4>
          <p className="mt-0.5 text-[11px] leading-relaxed text-text-sub">
            Add to your home screen for quick livestock records, offline views, and vaccination alerts.
          </p>

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={handleInstall}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-primary-hover transition"
            >
              <Download size={13} />
              Install
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              className="rounded-xl px-2.5 py-1.5 text-xs font-semibold text-text-sub hover:bg-surface-raised transition"
            >
              Not now
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          className="rounded-lg p-1 text-text-muted hover:text-text transition"
        >
          <X size={15} />
        </button>
      </div>
    </div>
  )
}
