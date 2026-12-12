import Link from 'next/link'

export default function CancellationBox() {
  return (
    <section id="cancellation" className="scroll-mt-24 rounded-2xl border-l-4 border-amber-500 bg-amber-50 p-8">
      <h2 className="mb-4 text-xl font-bold text-text md:text-2xl">Cancellation and payment</h2>
      <div className="space-y-4 text-sm leading-relaxed text-text">
        <p>You can cancel a booking while it is a request or an unaccepted quote from the booking page in your dashboard.</p>
        <p>The site does not currently collect payment. Before you accept a quote, review the written price, payment instructions, cancellation terms, and service details. Contact the team if you need to change a trip after accepting.</p>
        <Link className="font-semibold text-primary underline" href="/help#contact-support">Contact support about a booking</Link>
      </div>
    </section>
  )
}
