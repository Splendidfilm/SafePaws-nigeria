import Link from 'next/link'

const sections = [
  { label: 'Using this site', id: 'acceptance' },
  { label: 'Requests and quotes', id: 'description' },
  { label: 'Information to provide', id: 'user-resp' },
  { label: 'Cancellation and payment', id: 'cancellation' },
  { label: 'Transport arrangements', id: 'service-details' },
  { label: 'Changes and questions', id: 'updates' },
]

export default function TermsSidebar() {
  return (
    <aside className="hidden md:block lg:col-span-4">
      <div className="sticky top-8">
        <p className="mb-5 text-xs font-bold uppercase tracking-widest text-text-muted">On this page</p>
        <nav className="space-y-2">
          {sections.map((section) => (
            <a key={section.id} href={`#${section.id}`} className="block py-2.5 text-text-sub transition-colors hover:text-primary">{section.label}</a>
          ))}
        </nav>
        <div className="mt-10 rounded-2xl border border-border bg-surface-raised p-6">
          <h2 className="mb-3 font-semibold text-text">Need help?</h2>
          <p className="mb-5 text-sm leading-relaxed text-text-sub">Ask a question about your account or booking request.</p>
          <Link href="/help#contact-support" className="block w-full rounded-xl bg-primary py-3.5 text-center font-medium text-white transition-colors hover:bg-primary">Contact support</Link>
        </div>
      </div>
    </aside>
  )
}
