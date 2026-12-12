import Link from 'next/link'
import { ArrowRight, CalendarDays, MapPin, PawPrint, ShieldCheck } from 'lucide-react'

export function Hero() {
  return (
    <section className="relative w-full overflow-hidden bg-[#174C3C] px-5 py-16 text-white sm:px-8 lg:py-24">
      <div className="pointer-events-none absolute -right-40 -top-36 h-[30rem] w-[30rem] rounded-full bg-[#3D8065]/35 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-48 left-1/3 h-[24rem] w-[24rem] rounded-full bg-[#EAF2ED]/10 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.1fr_.9fr]">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#EAF2ED]">
            <PawPrint size={15} /> SafePaws Nigeria
          </div>
          <h1 className="max-w-2xl text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            A calmer way to plan your pet’s journey.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">
            Tell us where your pet needs to go and what care they need. Our team reviews the request and shares a quote before you decide.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/register" className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-bold text-[#174C3C] transition-colors hover:bg-[#EAF2ED]">
              Start a booking request <ArrowRight size={17} />
            </Link>
            <a href="#how-it-works" className="inline-flex items-center rounded-xl border border-white/30 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10">
              How it works
            </a>
          </div>
          <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/70">
            <span className="inline-flex items-center gap-2"><ShieldCheck size={15} className="text-[#C8DED1]" /> Review your quote before confirming</span>
            <span className="inline-flex items-center gap-2"><CalendarDays size={15} className="text-[#C8DED1]" /> Request a date that suits you</span>
          </div>
        </div>

        <div className="mx-auto w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.06] p-5 shadow-2xl backdrop-blur sm:p-7">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-white/50">Booking request</p>
              <h2 className="mt-1 text-lg font-bold">A clear start to the journey</h2>
            </div>
            <PawPrint className="text-[#C8DED1]" size={23} />
          </div>
          <div className="space-y-5 py-6">
            <div className="flex gap-3">
              <MapPin size={17} className="mt-0.5 shrink-0 text-[#C8DED1]" />
              <div><p className="text-xs text-white/50">Route</p><p className="mt-1 text-sm font-medium">Pickup and destination you provide</p></div>
            </div>
            <div className="ml-2 h-5 border-l border-dashed border-white/20" />
            <div className="flex gap-3">
              <PawPrint size={17} className="mt-0.5 shrink-0 text-[#C8DED1]" />
              <div><p className="text-xs text-white/50">Pet care</p><p className="mt-1 text-sm font-medium">Your pet profile and travel notes</p></div>
            </div>
            <div className="ml-2 h-5 border-l border-dashed border-white/20" />
            <div className="flex gap-3">
              <ShieldCheck size={17} className="mt-0.5 shrink-0 text-[#C8DED1]" />
              <div><p className="text-xs text-white/50">Next step</p><p className="mt-1 text-sm font-medium">Team review, then a quote to accept</p></div>
            </div>
          </div>
          <p className="rounded-xl bg-white/5 px-4 py-3 text-xs leading-relaxed text-white/60">A request does not charge you or confirm a driver. The team will agree availability, price, payment, and pickup details with you first.</p>
        </div>
      </div>
    </section>
  )
}
