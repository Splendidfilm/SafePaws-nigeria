import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export default function SafetyCTA() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-16 text-center">
      <div className="relative overflow-hidden rounded-[2.5rem] bg-primary p-10 text-white md:p-16">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-surface/10" />
        <div className="relative z-10">
          <h2 className="text-3xl font-black md:text-5xl">Start with a conversation about your pet’s journey</h2>
          <p className="mx-auto mb-8 mt-5 max-w-2xl text-base leading-relaxed text-white/85">Share your route and care notes. The SafePaws team will review availability and send a quote before you decide.</p>
          <Link href="/register" className="inline-flex items-center gap-2 rounded-xl bg-surface px-6 py-3.5 text-sm font-bold text-primary hover:bg-surface/90">Request a quote <ArrowRight size={16} /></Link>
        </div>
      </div>
    </section>
  )
}
