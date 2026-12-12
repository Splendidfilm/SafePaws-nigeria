import Link from 'next/link'
import { ArrowRight, MapPin, Navigation } from 'lucide-react'

export default function Coverage() {
  return (
    <section className="w-full bg-surface-raised py-20" id="coverage">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 md:px-10 lg:grid-cols-2 lg:px-16">
        <div className="space-y-5">
          <p className="text-sm font-bold uppercase tracking-widest text-primary">Route availability</p>
          <h2 className="text-3xl font-bold leading-tight text-text md:text-4xl">Tell us where your pet needs to go</h2>
          <p className="max-w-lg text-base leading-relaxed text-text-sub">
            Enter the pickup and destination in a booking request. The SafePaws team checks the route and confirms whether it can be arranged before you accept a quote.
          </p>
          <Link href="/register" className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary-hover">
            Check a route <ArrowRight size={16} />
          </Link>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
          <div className="flex gap-4">
            <div className="flex flex-col items-center pt-1">
              <span className="h-3 w-3 rounded-full border-2 border-primary" />
              <span className="my-2 h-12 border-l border-dashed border-border-strong" />
              <MapPin size={17} className="text-primary" />
            </div>
            <div className="flex flex-1 flex-col gap-5">
                <div className="rounded-xl bg-bg p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-text-sub">Pickup</p>
                <p className="mt-1 text-sm font-medium text-text">Your chosen address</p>
              </div>
              <div className="rounded-xl bg-bg p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-text-sub">Destination</p>
                <p className="mt-1 text-sm font-medium text-text">Your chosen address</p>
              </div>
            </div>
          </div>
          <div className="mt-6 flex items-start gap-3 rounded-xl bg-[#EAF2ED] p-4 text-primary">
            <Navigation size={17} className="mt-0.5 shrink-0" />
            <p className="text-xs leading-relaxed">Availability and route pricing are confirmed by the team before your journey is booked.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
