'use client'

import { useState } from 'react'
import { Sparkles, Mic } from 'lucide-react'
import { QuickLogModal } from './QuickLogModal'

interface QuickLogFloatingButtonProps {
  contextAnimalId?: string
}

export function QuickLogFloatingButton({ contextAnimalId }: QuickLogFloatingButtonProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        aria-label="Open AI Quick-Log"
        className="fixed bottom-20 right-4 lg:bottom-6 lg:right-6 z-40 p-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center group"
      >
        <span className="relative flex h-3 w-3 absolute -top-1 -right-1">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-teal-400"></span>
        </span>
        <Mic className="w-5 h-5 group-hover:hidden transition-all" />
        <Sparkles className="w-5 h-5 hidden group-hover:block transition-all" />
      </button>

      <QuickLogModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        contextAnimalId={contextAnimalId}
      />
    </>
  )
}
