const values = [
  { icon: 'favorite', title: 'Pet-first details', desc: 'Give the team a clear picture of your pet’s routines and any care they may need.' },
  { icon: 'route', title: 'Clear route review', desc: 'Pickup, destination, timing, availability, and the quote are discussed before confirmation.' },
  { icon: 'visibility', title: 'A decision you control', desc: 'You can review the quote and choose whether to continue before payment is arranged.' },
]

export default function ValuesSection() {
  return (
    <section className="w-full bg-surface py-20 ">
      <div className="mx-auto max-w-7xl px-6">
        <h2 className="mb-12 text-center text-4xl font-black text-text ">What to expect</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {values.map((value) => (
            <article key={value.title} className="rounded-3xl border border-border p-7  ">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF2ED]"><span className="material-symbols-outlined text-3xl text-primary">{value.icon}</span></div>
              <h3 className="mb-3 text-xl font-bold text-text ">{value.title}</h3>
              <p className="leading-relaxed text-text-sub ">{value.desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
