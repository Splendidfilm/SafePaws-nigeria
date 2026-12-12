import Link from 'next/link'
import { ClipboardCheck, MessageCircle, Route } from 'lucide-react'

const steps = [
  { icon: ClipboardCheck, title: 'Review', text: 'A team member reviews your requested date, service, and pet care notes.' },
  { icon: Route, title: 'Quote', text: 'The route is checked and a quote is shared for you to accept or decline.' },
  { icon: MessageCircle, title: 'Coordinate', text: 'If you accept, the team coordinates payment and pickup details with you.' },
]

export default function TeamSection() {
  return (
    <section className="w-full bg-surface py-20 ">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="text-3xl font-black text-text  md:text-4xl">People review every request</h2>
          <p className="mt-4 text-text-sub ">The booking flow gives the SafePaws team the details needed to discuss your pet’s journey with you.</p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }) => (
            <article key={title} className="rounded-2xl border border-border p-6 ">
              <Icon className="text-primary" size={22} />
              <h3 className="mt-4 text-lg font-bold text-text ">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-sub ">{text}</p>
            </article>
          ))}
        </div>
        <div className="mt-9 text-center"><Link href="/help" className="text-sm font-bold text-primary hover:underline">Visit the Help Center</Link></div>
      </div>
    </section>
  )
}
