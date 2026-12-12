import Link from 'next/link'
import Section from './ReusableSection'
import CancellationBox from './CancallationBox'

export default function TermsContent() {
  return (
    <div className="w-full space-y-8 rounded-lg p-6">
      <Section id="acceptance" number="01" title="Using this site">
        <p className="text-text-sub">Create an account to save pet profiles and submit transport requests. Keep your sign-in details private and provide accurate account information.</p>
      </Section>

      <Section id="description" number="02" title="Booking requests and quotes">
        <p className="text-text-sub">A request lets the SafePaws team review the pet and route details. Sending a request does not reserve transport, confirm a trip, or charge you. The team may follow up with availability and a written quote. A trip is only arranged after you review and accept the written quote and service terms.</p>
      </Section>

      <Section id="user-resp" number="03" title="Information to provide">
        <p className="mb-4 text-text-sub">Provide complete details about your pet, route, schedule, health, and care needs. Tell the team about conditions or handling needs that could affect transport. Ask a veterinarian for health advice and confirm any travel documents that may be required for your route.</p>
        <p className="text-text-sub">The team will confirm what arrangements and documents apply to your specific request before you accept a quote.</p>
      </Section>

      <CancellationBox />

      <Section id="service-details" number="05" title="Transport arrangements">
        <p className="text-text-sub">Transport method, schedule, responsible service provider, handling arrangements, and any coverage or liability terms must be confirmed in writing for each trip. Do not assume a particular vehicle, handler, tracking feature, insurance coverage, or service until the team has confirmed it in your quote.</p>
      </Section>

      <Section id="updates" number="06" title="Changes and questions">
        <p className="text-text-sub">If the team changes or updates these service details, review the latest version before submitting or accepting a quote. For a booking question, use the <Link href="/help#contact-support" className="font-semibold text-primary underline">support form</Link>.</p>
      </Section>

      <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm leading-relaxed text-text">
        This page describes the current booking-request feature. It is not a complete contract for pet transport. Before a trip is accepted or paid for, the SafePaws team must provide the applicable service, payment, cancellation, and coverage terms in writing. Have the final customer terms reviewed by qualified Nigerian counsel before accepting paid bookings.
      </div>
    </div>
  )
}
