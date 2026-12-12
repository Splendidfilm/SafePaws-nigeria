import Link from 'next/link'
import Logo from './Logo'

const links = [
  { name: 'About SafePaws', href: '/about' },
  { name: 'Help center', href: '/help' },
  { name: 'Safety information', href: '/safety' },
  { name: 'Terms of service', href: '/terms' },
]

export default function Footer({ landing = false }: { landing?: boolean }) {
  const textStrong = landing ? 'text-text' : 'text-zinc-800 dark:text-zinc-100'
  const textSub = landing ? 'text-text-sub' : 'text-zinc-600 dark:text-zinc-300'
  return (
    <footer className={`mb-18 w-full rounded-b-3xl bg-bg pt-12 shadow-2xl md:pt-16 ${landing ? 'border-t border-border shadow-sm' : 'dark:border-t dark:shadow-primary-foreground'}`}>
      <div className="mx-auto max-w-7xl px-6 md:px-10 lg:px-16">
        <div className="flex flex-col gap-10 border-b border-zinc-200 pb-10 md:flex-row md:justify-between md:gap-12 md:pb-12">
          <div className="max-w-md">
            <Logo />
            <p className={`mt-6 leading-relaxed ${textSub}`}>
              Create a pet profile and send the SafePaws team a transport request. The team can review your route and follow up with a quote.
            </p>
          </div>
          <div>
            <h2 className={`mb-4 font-semibold ${textStrong}`}>SafePaws</h2>
            <ul className="space-y-3">
              {links.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={`${textSub} transition-colors hover:text-primary`}>{item.name}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className={`flex flex-col items-start justify-between gap-4 py-6 text-sm md:flex-row md:items-center ${landing ? 'text-text-sub' : 'text-zinc-500 dark:text-zinc-300'}`}>
          <p>&copy; {new Date().getFullYear()} SafePaws Nigeria.</p>
          <Link href="/help#contact-support" className="transition-colors hover:text-primary">Contact support</Link>
        </div>
      </div>
    </footer>
  )
}
