import SupportForm from '@/components/marketing/help/SupportForm'

export default function SupportSection() {
  return (
    <section id="contact-support" className="w-full scroll-mt-24 bg-bg py-20 ">
      <div className="mx-auto max-w-5xl px-6">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold text-text  md:text-4xl">Need assistance?</h2>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-text-sub ">Send a message and the SafePaws team can follow up by email.</p>
        </div>
        <SupportForm />
      </div>
    </section>
  )
}
