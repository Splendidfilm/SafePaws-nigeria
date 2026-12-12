import { CalendarDays, PawPrint, Route } from 'lucide-react'

const principles = [
  { icon: Route, title: 'Review the route', text: 'Pickup, destination, date, and availability are reviewed with you before the journey is confirmed.' },
  { icon: PawPrint, title: 'Include individual care', text: 'Share allergies, medication, dietary needs, and behaviour notes with your booking request.' },
  { icon: CalendarDays, title: 'Agree the details first', text: 'Review the quote and coordinate payment and pickup details before travel.' },
]

export default function MissionSection() {
  return (
    <section className="w-full bg-bg py-20 ">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="text-4xl font-black text-text ">Our approach</h2>
          <p className="mt-4 text-lg text-text-sub ">A pet transport request should make the route, care needs, and next steps clear.</p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {principles.map(({ icon: Icon, title, text }) => (
            <article key={title} className="rounded-3xl border border-border bg-surface p-7 shadow-sm  ">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary"><Icon size={22} /></div>
              <h3 className="text-xl font-bold text-text ">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-text-sub ">{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
