import Link from 'next/link'
import Image from 'next/image'

export default function AboutHero() {
  return (
    <section className="w-full overflow-hidden bg-bg py-16 sm:py-20">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-2">
        <div>
          <p className="mb-4 text-sm font-bold uppercase tracking-widest text-primary">About SafePaws</p>
          <h1 className="text-4xl font-black leading-tight text-text  md:text-6xl">Pet transport deserves a clear plan.</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-text-sub ">
            SafePaws helps pet owners share a route and their pet’s care details, then review availability and a quote with the team before confirming a journey.
          </p>
          <Link href="/register" className="mt-8 inline-flex rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white hover:bg-primary/90">Start a booking request</Link>
        </div>
        <div className="relative h-80 overflow-hidden rounded-3xl shadow-xl sm:h-[28rem]">
          <Image src="/images/about_hero.png" alt="A pet travelling with its owner" fill className="object-cover" priority />
        </div>
      </div>
    </section>
  )
}
