import Link from 'next/link'

export default function HelpHero() {
  return (
    <section className="relative w-full overflow-hidden bg-gradient-to-br from-[#174C3C] via-[#174C3C] to-[#113B2E] py-16 md:py-24">
      <div className="pointer-events-none absolute inset-0 opacity-40" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      <div className="relative z-10 mx-auto max-w-3xl px-6 text-center">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-surface/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-white">
          <span className="material-symbols-outlined text-sm">support_agent</span>
          Help center
        </div>
        <h1 className="mb-5 text-4xl font-extrabold leading-tight tracking-tight text-white md:text-5xl">Questions about a pet transport request?</h1>
        <p className="mx-auto mb-8 max-w-2xl text-base leading-relaxed text-white/90 md:text-lg">Learn how requests and quotes work, or send the team a message.</p>
        <Link href="#contact-support" className="inline-flex items-center gap-2 rounded-xl bg-surface px-5 py-3 font-bold text-primary shadow-sm transition hover:bg-surface-raised">
          Contact support <span className="material-symbols-outlined text-lg">arrow_downward</span>
        </Link>
      </div>
    </section>
  )
}
