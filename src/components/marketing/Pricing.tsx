import Link from 'next/link'
import { ArrowRight, CheckCircle2 } from 'lucide-react'

const points = [
  'Share pickup and destination details',
  'Include service type and your pet’s care requirements',
  'Review availability and the final quote before deciding',
]

export default function Pricing() {
  return (
    <section id="pricing" className="w-full bg-surface-raised py-20">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 md:px-10 lg:grid-cols-2 lg:items-center lg:px-16">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-primary">Pricing</p>
          <h2 className="mt-3 text-3xl font-bold text-text md:text-4xl">Get a quote for your route</h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-text-sub">
            The final price depends on the route and travel requirements. The SafePaws team reviews your request and shares the quote before you accept or arrange payment.
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
          <ul className="space-y-4">
            {points.map((point) => <li key={point} className="flex gap-3 text-sm text-text"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-primary" />{point}</li>)}
          </ul>
          <Link href="/register" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition hover:bg-primary-hover">Request a quote <ArrowRight size={16} /></Link>
        </div>
      </div>
    </section>
  )
}
