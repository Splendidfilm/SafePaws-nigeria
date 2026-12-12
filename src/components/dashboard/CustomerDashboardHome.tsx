import Link from 'next/link'
import {
  ArrowRight, Bell, CalendarDays, Check, CircleHelp, ClipboardList,
  Clock3, HeartPulse, Heart, MapPin, PawPrint, Pencil, Plus, ShieldCheck, Syringe,
  FolderTree,
} from 'lucide-react'
import { Species } from '@/components/booking/types'
import { SPECIES_ICONS, SPECIES_COLORS } from '@/components/booking/Step2Pet'
import { StatusBadge, statusLabel } from '@/components/ui/StatusBadge'

type Animal = {
  id: string
  name: string
  species: Species
  type?: string
  breed: string | null
  weightKg: number | null
  allergies: string | null
  medicalNotes: string | null
  photoUrl: string | null
  earTagNumber?: string | null
  group?: { name: string } | null
  _count: { vaccinations: number }
}

type UpcomingJourney = {
  id: string
  status: string
  serviceType: string
  pickupAddress: string
  dropoffAddress: string
  journeyDate: Date
  timeWindow: string
  animal?: {
    id: string
    name: string
    species: Species
    type?: string
    breed: string | null
    weightKg: number | null
    photoUrl: string | null
  }
  pet?: {
    id: string
    name: string
    species?: Species
    type?: string
    breed: string | null
    weightKg: number | null
    photoUrl: string | null
  }
} | null

type RecentBooking = {
  id: string
  status: string
  updatedAt: Date
  journeyDate: Date
  animal?: { name: string }
  pet?: { name: string }
}

type Props = {
  greeting: string
  firstName: string
  counts: {
    animalCount?: number
    petCount: number
    groupCount?: number
    bookingCount: number
    openRequests: number
    activeJourneys: number
    vaccinationCount: number
  }
  animals?: Animal[]
  pets: Animal[]
  upcomingJourney: UpcomingJourney
  recentBookings: RecentBooking[]
}

const timeWindows: Record<string, string> = {
  morning: 'Morning · 8:00 AM–12:00 PM',
  afternoon: 'Afternoon · 12:00–4:00 PM',
  evening: 'Evening · 4:00–8:00 PM',
}
const dateLabel = (value: Date, options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' }) =>
  new Intl.DateTimeFormat('en-NG', { ...options, timeZone: 'Africa/Lagos' }).format(value)

function MetricCard({ icon: Icon, label, value, detail, href }: {
  icon: typeof CalendarDays; label: string; value: string | number; detail: string; href: string
}) {
  return <Link href={href} className="group rounded-2xl border border-border bg-surface p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-[#D2E3D8] hover:shadow-md sm:p-5">
    <div className="mb-3 flex items-center justify-between gap-2">
      <span className="text-xs font-semibold uppercase tracking-wide text-text-sub">{label}</span>
      <span className="rounded-xl bg-[#EAF2ED] p-2 text-[#3D8065]"><Icon size={17} /></span>
    </div>
    <p className="text-2xl font-bold tracking-tight text-text">{value}</p>
    <p className="mt-1 text-xs text-text-sub">{detail}</p>
  </Link>
}

function AnimalCard({ animal }: { animal: Animal }) {
  const speciesKey = (animal.species || (animal.type as Species) || 'OTHER') as Species
  const careNotes = [animal.allergies && `Allergies: ${animal.allergies}`, animal.medicalNotes].filter(Boolean).join(' · ')
  const primaryId = animal.earTagNumber ? `Tag: ${animal.earTagNumber}` : null

  return <article className="flex min-w-0 flex-col rounded-2xl border border-border bg-surface p-4 transition hover:border-[#D2E3D8] hover:shadow-sm">
    <div className="flex items-start gap-3">
      {animal.photoUrl ? (
        <img src={animal.photoUrl} alt={`${animal.name}`} className="h-14 w-14 shrink-0 rounded-xl border border-border object-cover" />
      ) : (
        <span
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-border/50 text-2xl"
          style={{ background: SPECIES_COLORS[speciesKey] || '#e2e8f0' }}
        >
          {SPECIES_ICONS[speciesKey] || '🐾'}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 flex-wrap">
          <h3 className="truncate font-bold text-text">{animal.name}</h3>
          {animal.group && (
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
              {animal.group.name}
            </span>
          )}
        </div>
        <p className="mt-0.5 truncate text-xs capitalize text-text-sub">
          {[
            primaryId,
            animal.breed || speciesKey.toLowerCase(),
            animal.weightKg ? `${animal.weightKg} kg` : null,
          ].filter(Boolean).join(' · ')}
        </p>
        <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-[#3D8065]">
          <Syringe size={13} />{animal._count.vaccinations} vaccination {animal._count.vaccinations === 1 ? 'record' : 'records'}
        </div>
      </div>
      <Link href="/dashboard/pets" aria-label={`Edit ${animal.name}'s profile`} className="rounded-lg p-1.5 text-text-muted hover:bg-[#F7F8F5] hover:text-primary">
        <Pencil size={15} />
      </Link>
    </div>
    {careNotes ? (
      <p className="mt-3 line-clamp-2 rounded-lg border border-border bg-[#F7F8F5] p-2.5 text-xs leading-relaxed text-text-sub">{careNotes}</p>
    ) : (
      <p className="mt-3 rounded-lg border border-dashed border-border bg-[#F7F8F5] p-2.5 text-xs text-text-muted">No care notes added yet.</p>
    )}
    <Link href="/dashboard/health" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
      View health details <ArrowRight size={13} />
    </Link>
  </article>
}

export default function CustomerDashboardHome({
  greeting,
  firstName,
  counts,
  animals,
  pets,
  upcomingJourney,
  recentBookings,
}: Props) {
  const animalList = animals || pets
  const hasLivestock = animalList.some((a) =>
    ['GOAT', 'SHEEP', 'CATTLE', 'PIG', 'POULTRY', 'HORSE', 'FISH'].includes(a.species || (a.type as Species))
  )

  const heroTagline = hasLivestock
    ? 'Livestock, pets and care journeys, in one place'
    : 'Pet journeys and care, in one place'
  const heroDescription = hasLivestock
    ? 'Keep animal and herd records updated, log vaccinations, request transport, and track bookings seamlessly.'
    : 'Keep your pet profiles up to date, request a journey, and follow booking updates from the SafePaws team.'

  const totalAnimals = counts.animalCount ?? counts.petCount
  const nounSingular = hasLivestock ? 'animal' : 'pet'
  const nounPlural = hasLivestock ? 'animals' : 'pets'

  const upcomingAnimal = upcomingJourney?.animal || upcomingJourney?.pet
  const upcomingSpeciesKey = (upcomingAnimal?.species || (upcomingAnimal?.type as Species) || 'OTHER') as Species

  return <div className="mx-auto w-full max-w-7xl space-y-6 lg:space-y-7">
    {/* Welcome Banner */}
    <section className="relative flex flex-col items-start justify-between gap-5 overflow-hidden rounded-2xl border border-border bg-surface p-6 shadow-sm md:flex-row md:items-center md:p-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/3 bg-gradient-to-l from-[#EAF2ED]/80 to-transparent md:block" />
      <div className="relative z-10 max-w-2xl">
        <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#D2E3D8] bg-[#EAF2ED] px-2.5 py-1 text-xs font-semibold text-[#174C3C]">
          <ShieldCheck size={14} /> {heroTagline}
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">{greeting}, {firstName}</h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-text-sub">{heroDescription}</p>
      </div>
      <div className="relative z-10 flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row">
        <Link href="/dashboard/booking" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
          <Plus size={18} />Request a journey
        </Link>
        <Link href="/dashboard/pets" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 py-3 text-sm font-semibold text-text transition hover:bg-[#F7F8F5]">
          <PawPrint size={17} className="text-primary" />Manage {nounPlural}
        </Link>
      </div>
    </section>

    {/* Metric Cards */}
    <section aria-label="Account overview" className="grid grid-cols-2 gap-3.5 sm:gap-4 xl:grid-cols-4">
      <MetricCard
        icon={PawPrint}
        label={`Registered ${nounPlural}`}
        value={totalAnimals}
        detail={`Saved in your account`}
        href="/dashboard/pets"
      />
      {counts.groupCount !== undefined && counts.groupCount > 0 ? (
        <MetricCard
          icon={FolderTree}
          label="Herds & Groups"
          value={counts.groupCount}
          detail="Organized animal groups"
          href="/dashboard/pets"
        />
      ) : (
        <MetricCard
          icon={Syringe}
          label="Vaccinations"
          value={counts.vaccinationCount}
          detail={`Saved across your ${nounPlural}`}
          href="/dashboard/health"
        />
      )}
      <MetricCard
        icon={CalendarDays}
        label="Upcoming journeys"
        value={counts.activeJourneys}
        detail="Pending and confirmed trips"
        href="/dashboard/tracking"
      />
      <MetricCard
        icon={Clock3}
        label="Open requests"
        value={counts.openRequests}
        detail={`${counts.bookingCount} total booking ${counts.bookingCount === 1 ? 'request' : 'requests'}`}
        href="/dashboard/bookings"
      />
    </section>

    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12 xl:gap-7">
      <div className="space-y-6 xl:col-span-8">
        {/* Upcoming Journey */}
        <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div><h2 className="text-lg font-bold text-text">Upcoming journey</h2><p className="mt-0.5 text-xs text-text-sub">Your next accepted booking or open request</p></div>
            {upcomingJourney && <StatusBadge status={upcomingJourney.status} />}
          </div>
          {upcomingJourney && upcomingAnimal ? (
            <div className="space-y-4 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-[#F7F8F5] p-4">
                <div className="flex min-w-0 items-center gap-3">
                  {upcomingAnimal.photoUrl ? (
                    <img src={upcomingAnimal.photoUrl} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover" />
                  ) : (
                    <span
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xl border border-border/50"
                      style={{ background: SPECIES_COLORS[upcomingSpeciesKey] || '#e2e8f0' }}
                    >
                      {SPECIES_ICONS[upcomingSpeciesKey] || '🐾'}
                    </span>
                  )}
                  <div className="min-w-0">
                    <h3 className="truncate font-bold text-text">{upcomingAnimal.name}</h3>
                    <p className="truncate text-xs capitalize text-text-sub">
                      {upcomingAnimal.breed || upcomingSpeciesKey.toLowerCase()}{upcomingAnimal.weightKg ? ` · ${upcomingAnimal.weightKg} kg` : ''}
                    </p>
                    <p className="mt-1 text-[11px] text-text-sub">Request {upcomingJourney.id.slice(-8).toUpperCase()}</p>
                  </div>
                </div>
                <Link href={`/dashboard/bookings/${upcomingJourney.id}`} className="inline-flex items-center gap-1.5 rounded-lg border border-[#D2E3D8] bg-surface px-3 py-2 text-xs font-semibold text-primary hover:bg-[#EAF2ED]">View booking <ArrowRight size={14} /></Link>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border p-4"><p className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-text-sub"><CalendarDays size={15} className="text-primary" />Schedule</p><p className="text-sm font-semibold text-text">{dateLabel(upcomingJourney.journeyDate, { dateStyle: 'full' })}</p><p className="mt-1 text-xs text-text-sub">{timeWindows[upcomingJourney.timeWindow] ?? upcomingJourney.timeWindow}</p><p className="mt-2 border-t border-border pt-2 text-xs capitalize text-text-sub">{upcomingJourney.serviceType.replaceAll('_', ' ').toLowerCase()} service</p></div>
                <div className="rounded-xl border border-border p-4"><p className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-text-sub"><MapPin size={15} className="text-primary" />Route</p><div className="space-y-2 text-xs"><p className="flex gap-2 text-text"><span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" />{upcomingJourney.pickupAddress}</p><div className="ml-[3px] h-3 border-l border-dashed border-border-strong" /><p className="flex gap-2 text-text"><span className="mt-1 h-2 w-2 shrink-0 rounded-full border-2 border-primary" />{upcomingJourney.dropoffAddress}</p></div></div>
              </div>
              <p className="flex items-start gap-2 rounded-xl border border-border bg-[#F7F8F5] p-3 text-xs leading-relaxed text-text-sub"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-primary" />The SafePaws team will share confirmed travel arrangements and status updates as your request is reviewed.</p>
            </div>
          ) : (
            <div className="py-9 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF2ED] text-primary"><CalendarDays size={23} /></span>
              <h3 className="mt-3 font-semibold text-text">No upcoming journeys</h3>
              <p className="mx-auto mt-1 max-w-md text-sm text-text-sub">When you request transport for an animal, its schedule and booking status will appear here.</p>
              <Link href="/dashboard/booking" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"><Plus size={16} />Request your first journey</Link>
            </div>
          )}
        </section>

        {/* Animals Section */}
        <section id="animalsSection" className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <h2 className="text-lg font-bold text-text">
                {hasLivestock ? 'Animals & Livestock' : 'My pets'}
              </h2>
              <p className="mt-0.5 text-xs text-text-sub">
                Profiles and care details used for health tracking and journey requests
              </p>
            </div>
            <Link href="/dashboard/pets" className="inline-flex items-center gap-1.5 rounded-lg border border-[#D2E3D8] bg-[#EAF2ED] px-3 py-2 text-xs font-semibold text-primary hover:bg-[#D2E3D8]">
              <Plus size={15} />Add {nounSingular}
            </Link>
          </div>
          {animalList.length ? (
            <div className="grid gap-3.5 pt-4 sm:grid-cols-2">
              {animalList.map((animal) => (
                <AnimalCard key={animal.id} animal={animal} />
              ))}
            </div>
          ) : (
            <div className="py-8 text-center">
              <PawPrint size={26} className="mx-auto text-primary" />
              <h3 className="mt-2 font-semibold text-text">Add your first {nounSingular}</h3>
              <p className="mt-1 text-sm text-text-sub">Save their profile and care information to begin managing their records.</p>
              <Link href="/dashboard/pets" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                Create profile <ArrowRight size={15} />
              </Link>
            </div>
          )}
          {animalList.length >= 4 && (
            <Link href="/dashboard/pets" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary">
              Manage all {nounPlural} <ArrowRight size={13} />
            </Link>
          )}
        </section>
      </div>

      <aside className="space-y-5 xl:col-span-4">
        {/* Recent updates */}
        <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-border pb-4"><div><h2 className="font-bold text-text">Recent updates</h2><p className="mt-0.5 text-xs text-text-sub">Latest booking activity</p></div><Link href="/dashboard/notifications" aria-label="View all updates" className="rounded-lg p-2 text-text-sub hover:bg-[#F7F8F5] hover:text-primary"><Bell size={17} /></Link></div>
          {recentBookings.length ? (
            <ul className="divide-y divide-border">
              {recentBookings.map((booking) => {
                const name = booking.animal?.name || booking.pet?.name || 'Animal'
                return (
                  <li key={booking.id} className="py-3.5 last:pb-0">
                    <Link href={`/dashboard/bookings/${booking.id}`} className="group flex items-start gap-3">
                      <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${booking.status === 'DELIVERED' ? 'bg-[#EAF2ED] text-[#174C3C]' : 'bg-[#F0F3F1] text-[#3D8065]'}`}>
                        {booking.status === 'DELIVERED' ? <Check size={16} /> : <ClipboardList size={15} />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center justify-between gap-1">
                          <span className="text-xs font-semibold text-text group-hover:text-primary">{statusLabel(booking.status)}</span>
                          <span className="text-[10px] text-text-muted">{dateLabel(booking.updatedAt, { month: 'short', day: 'numeric' })}</span>
                        </span>
                        <span className="mt-1 block text-[11px] leading-relaxed text-text-sub">{name} · request {booking.id.slice(-8).toUpperCase()}</span>
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          ) : (
            <div className="py-7 text-center">
              <Bell size={22} className="mx-auto text-text-muted" />
              <p className="mt-2 text-sm font-medium text-text">No updates yet</p>
              <p className="mt-1 text-xs text-text-sub">Booking activity will appear here.</p>
            </div>
          )}
          <Link href="/dashboard/notifications" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary">View all updates <ArrowRight size={13} /></Link>
        </section>

        {/* Quick Actions */}
        <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <h2 className="font-bold text-text">Quick actions</h2><p className="mt-0.5 text-xs text-text-sub">Common tasks for your account</p>
          <div className="mt-4 space-y-2">
            <QuickAction href="/dashboard/booking" icon={Plus} title="Request a journey" subtitle={`Plan transport for ${nounSingular}`} />
            <QuickAction href="/dashboard/breeding" icon={Heart} title="Breeding & Heat Cycles" subtitle="Track heats, gestation & births" />
            <QuickAction href="/dashboard/health" icon={HeartPulse} title="Update health records" subtitle="Care notes and vaccinations" />
            <QuickAction href="/dashboard/pets" icon={PawPrint} title={`Manage ${nounPlural}`} subtitle="Profiles, tags & groups" />
            <QuickAction href="/dashboard/support" icon={CircleHelp} title="Contact support" subtitle="Get help from SafePaws" />
          </div>
        </section>

        {/* Safety Note */}
        <section className="rounded-2xl border border-[#D2E3D8] bg-[#EAF2ED] p-5">
          <div className="flex items-center gap-2 text-[#174C3C]"><ShieldCheck size={18} /><h2 className="text-sm font-bold">Safe transport & handling</h2></div>
          <p className="mt-2 text-xs leading-relaxed text-[#202923]">SafePaws provides experienced handling for companion pets and livestock. Live vehicle location tracking is coming in a future update.</p>
          <Link href="/dashboard/bookings" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary">Review bookings <ArrowRight size={13} /></Link>
        </section>
      </aside>
    </div>
  </div>
}

function QuickAction({ href, icon: Icon, title, subtitle }: { href: string; icon: typeof Plus; title: string; subtitle: string }) {
  return <Link href={href} className="group flex items-center gap-3 rounded-xl border border-border p-3 transition hover:border-[#D2E3D8] hover:bg-[#F7F8F5]">
    <span className="rounded-lg bg-[#EAF2ED] p-2 text-primary"><Icon size={17} /></span>
    <span className="min-w-0 flex-1"><span className="block text-xs font-semibold text-text">{title}</span><span className="mt-0.5 block text-[11px] text-text-sub">{subtitle}</span></span>
    <ArrowRight size={14} className="text-text-muted transition group-hover:translate-x-0.5 group-hover:text-primary" />
  </Link>
}
