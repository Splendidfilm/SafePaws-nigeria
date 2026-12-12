'use client'

import { useState } from 'react'
import PaymentModal from '@/components/marketing/help/PaymentInfoModal'
import RefundPolicy from '@/components/marketing/help/refundPolicy'
import QuoteModal from '@/components/marketing/help/QuoteModal'

export default function HelpCategories() {
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [showRefundModal, setShowRefundModal] = useState(false)
  const [showQuoteModal, setShowQuoteModal] = useState(false)

  return (
    <section className="mx-auto max-w-7xl bg-surface px-6 py-20 ">
      <div className="mb-12">
        <h2 className="text-3xl font-bold text-text ">Booking help</h2>
        <p className="mt-2 text-text-sub ">
          SafePaws currently collects transport requests so the team can review the route and send you a quote.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <article className="rounded-3xl border border-border bg-surface p-8 md:col-span-2">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF2ED] text-primary">
            <span className="material-symbols-outlined text-3xl">calendar_month</span>
          </div>
          <h3 className="mb-3 text-2xl font-bold text-text">Requesting a trip</h3>
          <ol className="list-decimal space-y-2 pl-5 text-text-sub">
            <li>Create an account and add your pet&apos;s profile.</li>
            <li>Send a request with your pickup and destination details.</li>
            <li>The team reviews the request and follows up with availability and a written quote.</li>
          </ol>
          <p className="mt-5 text-sm text-text-muted">Sending a request does not confirm a trip or charge you.</p>
        </article>

        <article className="rounded-3xl border border-border bg-surface-raised p-8">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-primary">
            <span className="material-symbols-outlined text-3xl">pets</span>
          </div>
          <h3 className="mb-3 text-2xl font-bold text-text">Pet preparation</h3>
          <p className="text-text-sub">Share relevant care, health, and handling needs with the team before accepting a quote. Ask your veterinarian for health advice.</p>
        </article>

        <article className="rounded-3xl border border-border bg-amber-50 p-8 md:col-span-3">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-200 text-amber-700">
            <span className="material-symbols-outlined text-3xl">receipt_long</span>
          </div>
          <h3 className="mb-5 text-2xl font-bold text-text">Quotes and payment</h3>
          <p className="mb-5 max-w-3xl text-text-sub">There is no online payment checkout at this time. Review the route, price, payment instructions, and service terms in writing before accepting a quote.</p>
          <div className="flex flex-wrap gap-3">
            <button onClick={() => setShowQuoteModal(true)} className="rounded-xl bg-surface px-4 py-3 font-semibold text-text">How quotes work</button>
            <button onClick={() => setShowPaymentModal(true)} className="rounded-xl bg-surface px-4 py-3 font-semibold text-text">Payment information</button>
            <button onClick={() => setShowRefundModal(true)} className="rounded-xl bg-surface px-4 py-3 font-semibold text-text">Cancellation and refunds</button>
          </div>
        </article>

        <article className="rounded-3xl border border-border bg-surface-raised p-8 md:col-span-3">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-text-sub">
            <span className="material-symbols-outlined text-3xl">health_and_safety</span>
          </div>
          <h3 className="mb-2 text-2xl font-bold text-text">Safety and transport details</h3>
          <p className="max-w-3xl text-text-sub">Transport availability, handling arrangements, insurance, and other service details must be confirmed with the team in writing for each trip before you accept a quote.</p>
        </article>
      </div>

      <PaymentModal isOpen={showPaymentModal} onClose={() => setShowPaymentModal(false)} />
      <RefundPolicy isOpen={showRefundModal} onClose={() => setShowRefundModal(false)} />
      <QuoteModal isOpen={showQuoteModal} onClose={() => setShowQuoteModal(false)} />
    </section>
  )
}
