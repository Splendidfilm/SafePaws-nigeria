'use client'

import { X } from 'lucide-react'

type PaymentModalProps = {
  isOpen: boolean
  onClose: () => void
}

export default function PaymentModal({ isOpen, onClose }: PaymentModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-labelledby="payment-modal-title" className="w-full max-w-lg rounded-3xl bg-surface shadow-2xl">
        <div className="flex items-center justify-between border-b px-6 py-5">
          <h2 id="payment-modal-title" className="text-xl font-bold text-text">Payment information</h2>
          <button onClick={onClose} className="rounded-full p-2 hover:bg-surface-raised" aria-label="Close payment information"><X size={24} /></button>
        </div>
        <div className="space-y-4 p-6 text-text-sub">
          <p>Online payments are not available on this site yet. Sending a booking request does not charge you.</p>
          <p>If the team can take your trip, they will send a written quote with the price, payment instructions, and service terms. Check those details with the team before paying or accepting.</p>
        </div>
      </section>
    </div>
  )
}
