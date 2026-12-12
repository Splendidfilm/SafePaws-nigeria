import Link from 'next/link'

type FeatureUnavailableProps = {
  title: string
  description: string
  href: string
  linkLabel: string
}

export default function FeatureUnavailable({ title, description, href, linkLabel }: FeatureUnavailableProps) {
  return (
    <section className="mx-auto max-w-3xl rounded-3xl border border-border bg-surface p-8 shadow-sm">
      <p className="text-sm font-bold uppercase tracking-widest text-primary">SafePaws</p>
      <h1 className="mt-3 text-3xl font-bold text-text">{title}</h1>
      <p className="mt-3 leading-relaxed text-text-sub">{description}</p>
      <Link href={href} className="mt-6 inline-flex rounded-xl bg-primary px-5 py-3 font-bold text-primary-foreground">{linkLabel}</Link>
    </section>
  )
}
