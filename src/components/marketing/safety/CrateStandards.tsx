import { DoorOpen, Ruler, Wind } from 'lucide-react'

const carrierChecks = [
  { icon: Ruler, title: 'Comfortable fit', text: 'Ask the team what carrier size is appropriate for your pet and the planned journey.' },
  { icon: Wind, title: 'Ventilation', text: 'Use a carrier with enough airflow and follow the care instructions agreed for your pet.' },
  { icon: DoorOpen, title: 'Secure closure', text: 'Check that doors and fasteners close securely before handover.' },
]

export default function CrateStandards() {
  return (
    <section className="w-full bg-bg py-20 ">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <span className="mb-4 block text-sm font-bold uppercase tracking-widest text-primary">Travel preparation</span>
          <h2 className="text-3xl font-black leading-tight text-text  md:text-4xl">Ask about the right carrier for your pet</h2>
          <p className="mt-4 text-base leading-relaxed text-text-sub ">Carrier and travel requirements can depend on the animal and route. Confirm the arrangements with the SafePaws team before accepting a quote.</p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {carrierChecks.map(({ icon: Icon, title, text }) => (
            <article key={title} className="rounded-2xl border border-border bg-surface p-6  ">
              <Icon size={22} className="text-primary" />
              <h3 className="mt-4 font-bold text-text ">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-sub ">{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
