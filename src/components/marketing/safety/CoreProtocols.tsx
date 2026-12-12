const careSteps = [
  {
    number: '01',
    title: 'Share what your pet needs',
    text: 'Add known allergies, medication instructions, dietary requirements, and behaviour notes to the booking request.',
  },
  {
    number: '02',
    title: 'Review the travel plan',
    text: 'Before accepting a quote, confirm the route, timing, handover contacts, and care arrangements with the SafePaws team.',
  },
  {
    number: '03',
    title: 'Ask your veterinarian',
    text: 'Discuss travel readiness, feeding, medication, and any health concerns with your veterinarian before the journey.',
  },
]

export default function CoreProtocols() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
      <div className="mx-auto mb-10 max-w-3xl text-center">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Prepare together</p>
        <h2 className="mt-3 text-3xl font-black text-text sm:text-4xl">Make your pet’s needs clear before travel</h2>
        <p className="mt-4 text-base leading-relaxed text-text-sub">The booking request is the start of a conversation about route, timing, and care. Confirm the plan with the team before accepting a quote.</p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {careSteps.map((step) => (
          <article key={step.number} className="rounded-3xl border border-border bg-surface p-7 shadow-sm">
            <p className="text-sm font-black tracking-widest text-primary">{step.number}</p>
            <h3 className="mt-4 text-xl font-bold text-text">{step.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-text-sub">{step.text}</p>
          </article>
        ))}
      </div>

      <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-950">
        <h3 className="font-bold">Medication and sedation</h3>
        <p className="mt-1 text-sm leading-relaxed">Do not change medication or sedate your pet for travel unless your veterinarian has instructed you to do so.</p>
      </div>

      <div className="mt-5 rounded-2xl bg-primary p-6 text-white">
        <h3 className="text-xl font-bold">Documents and emergency contacts</h3>
        <p className="mt-2 max-w-4xl text-sm leading-relaxed text-white/70">Before accepting a booking, ask the team which documents are needed for your pet and route. Share a reachable emergency contact and agree how the team should respond if your pet needs help during travel.</p>
      </div>
    </section>
  )
}
