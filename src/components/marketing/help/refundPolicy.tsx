'use client'

import { X } from 'lucide-react'

type RefundPolicyProps = {
  isOpen: boolean
  onClose: () => void
}

export default function RefundPolicy({ isOpen, onClose }: RefundPolicyProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-labelledby="refund-modal-title" className="w-full max-w-lg rounded-3xl bg-surface shadow-2xl">
        <div className="flex items-center justify-between border-b px-6 py-5">
          <h2 id="refund-modal-title" className="text-xl font-bold text-text">Cancellation and refunds</h2>
          <button onClick={onClose} className="rounded-full p-2 hover:bg-surface-raised" aria-label="Close cancellation information"><X size={24} /></button>
        </div>
        <div className="space-y-4 p-6 text-text-sub">
          <p>You can cancel a booking while it is a request or an unaccepted quote from the booking page in your dashboard.</p>
          <p>This site does not collect payment, so it cannot issue a refund. If you accept a quote, read its written cancellation and refund terms and contact the team about any changes before the trip is confirmed.</p>
        </div>
      </section>
    </div>
  )
}
