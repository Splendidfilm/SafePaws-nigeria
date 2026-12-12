'use client'

import ServiceCard from './ServiceCard'
import { CalendarDays, MapPin, PawPrint } from 'lucide-react'

const services = [
  {
    icon: CalendarDays,
    title: 'Planned journeys',
    description: 'Choose a date and time window, then let our team check the route and confirm availability with you.',
  },
  {
    icon: MapPin,
    title: 'City and interstate requests',
    description: 'Tell us where your pet needs to go. We review each route before sending a quote and confirming a journey.',
  },
  {
    icon: PawPrint,
    title: 'Care details in one place',
    description: 'Save your pet’s profile, allergies, medication, and behaviour notes so they are included with your request.',
  },
]

export default function Services() {
  return (
    <section id="services" className="w-full bg-bg py-20">
      <div className="mx-auto w-full max-w-7xl px-6 md:px-10 lg:px-16">
        <div className="mb-16 flex flex-col items-center gap-4 text-center">
          <p className="text-sm font-bold uppercase tracking-wider text-primary">Our service</p>
          <h2 className="text-3xl font-bold leading-tight text-text md:text-4xl">Start with your pet’s needs</h2>
          <p className="mt-2 max-w-2xl text-base leading-relaxed text-text-sub md:text-lg">
            Request local or long-distance pet transport, share the details our team needs, and review a route-based quote before confirming.
          </p>
        </div>
        <div className="grid grid-cols-1 place-items-center gap-8 md:grid-cols-3">
          {services.map((service) => <ServiceCard key={service.title} {...service} />)}
        </div>
      </div>
    </section>
  )
}
