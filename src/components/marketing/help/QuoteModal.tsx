'use client'

import { X } from 'lucide-react'

type QuoteProps = {
  isOpen: boolean
  onClose: () => void
}

export default function QuoteModal({ isOpen, onClose }: QuoteProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-labelledby="quote-modal-title" className="w-full max-w-lg rounded-3xl bg-surface shadow-2xl">
        <div className="flex items-center justify-between border-b px-6 py-5">
          <h2 id="quote-modal-title" className="text-xl font-bold text-text">How quotes work</h2>
          <button onClick={onClose} className="rounded-full p-2 hover:bg-surface-raised" aria-label="Close quote information"><X size={24} /></button>
        </div>
        <div className="space-y-4 p-6 text-text-sub">
          <p>After you send a request, the team reviews your pet and route details and follows up if the service is available.</p>
          <p>Any quote should state the price, schedule, payment instructions, and relevant transport terms. Review it before accepting. An unaccepted request or quote is not a confirmed trip.</p>
          <p>You can view and respond to a quote from your booking in the dashboard.</p>
        </div>
      </section>
    </div>
  )
}
