import Link from 'next/link'

export default function PressPage() {
  return (
    <main className="mx-auto min-h-[60vh] max-w-4xl px-6 py-24">
      <p className="mb-4 text-sm font-bold uppercase tracking-widest text-primary">Press</p>
      <h1 className="mb-5 text-4xl font-bold text-zinc-900">SafePaws updates</h1>
      <p className="mb-8 max-w-2xl leading-relaxed text-zinc-600">There are no press releases or media resources published here yet. For a question about the service, use the support form.</p>
      <Link href="/help#contact-support" className="inline-flex rounded-xl bg-primary px-5 py-3 font-bold text-white">Contact SafePaws</Link>
    </main>
  )
}
