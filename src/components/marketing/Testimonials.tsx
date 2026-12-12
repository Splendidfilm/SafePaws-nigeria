import Link from 'next/link'
import { ArrowRight, ClipboardCheck, PawPrint, Route } from 'lucide-react'

const steps = [
  { icon: Route, title: 'Route review', text: 'Your pickup and destination are checked before a quote is sent.' },
  { icon: PawPrint, title: 'Pet-specific notes', text: 'Medication, allergies, diet, and behaviour notes travel with your request.' },
  { icon: ClipboardCheck, title: 'You decide first', text: 'Review the final quote and agree payment and pickup details before the journey is confirmed.' },
]

export default function Testimonials() {
  return (
    <section className="w-full bg-bg py-20">
      <div className="mx-auto max-w-7xl px-6 md:px-10 lg:px-16">
        <div className="mb-12 text-center">
          <p className="mb-2 text-sm font-bold uppercase tracking-wider text-primary">A clear process</p>
          <h2 className="text-3xl font-bold text-text md:text-4xl">Know what happens before travel</h2>
          <p className="mx-auto mt-4 max-w-2xl text-base text-text-sub">Every booking starts with a request. The team reviews your route and your pet’s needs before you decide whether to accept the quote.</p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }) => (
            <article key={title} className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF2ED] text-primary"><Icon size={20} /></div>
              <h3 className="font-bold text-text">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-sub">{text}</p>
            </article>
          ))}
        </div>
        <div className="mt-9 text-center">
          <Link href="/register" className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline">Create your account <ArrowRight size={15} /></Link>
        </div>
      </div>
    </section>
  )
}
