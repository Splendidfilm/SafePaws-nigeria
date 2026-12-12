'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import {
  Printer,
  ArrowLeft,
  ShieldCheck,
  Award,
  Syringe,
  Activity,
} from 'lucide-react'
import { SPECIES_ICONS } from '@/components/booking/Step2Pet'
import { Species } from '@/components/booking/types'

interface HealthCardProps {
  animal: {
    id: string
    name: string
    species: string
    breed?: string | null
    sex?: string | null
    dateOfBirth?: string | null
    colour?: string | null
    weightKg?: number | null
    photoUrl?: string | null
    microchipId?: string | null
    earTagNumber?: string | null
    legBandNumber?: string | null
    tattooNumber?: string | null
    registrationNumber?: string | null
    acquisitionMethod?: string | null
    allergies?: string | null
    medicalNotes?: string | null
    group?: { name: string } | null
    sire?: { name: string; breed?: string | null } | null
    dam?: { name: string; breed?: string | null } | null
    vaccinations: Array<{
      id: string
      vaccineName: string
      batchNumber?: string | null
      dateAdministered: string
      nextDueDate?: string | null
      veterinarianName?: string | null
      notes?: string | null
      template?: { targetDisease?: string | null } | null
    }>
    treatments: Array<{
      id: string
      type: string
      title: string
      diagnosis?: string | null
      treatmentGiven?: string | null
      datePerformed: string
      veterinarianName?: string | null
      clinicName?: string | null
      outcome?: string | null
    }>
  }
  owner: {
    name: string
    email?: string | null
    phone?: string | null
  }
}

export default function PrintableHealthCard({ animal, owner }: HealthCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)

  const handlePrint = () => {
    window.print()
  }

  const speciesKey = animal.species as Species
  const speciesEmoji = SPECIES_ICONS[speciesKey] || '🐾'
  const [currentDate] = useState(() => new Date())

  const formattedDob = animal.dateOfBirth
    ? new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium' }).format(new Date(animal.dateOfBirth))
    : 'Unknown'

  const ageText = animal.dateOfBirth
    ? (() => {
        const diffMonths = Math.floor(
          (currentDate.getTime() - new Date(animal.dateOfBirth).getTime()) / (1000 * 60 * 60 * 24 * 30.4375)
        )
        if (diffMonths < 1) return '< 1 month'
        if (diffMonths < 12) return `${diffMonths} mos`
        const years = Math.floor(diffMonths / 12)
        const remMonths = diffMonths % 12
        return remMonths > 0 ? `${years}y ${remMonths}m` : `${years} years`
      })()
    : 'Not recorded'

  const passportNumber = `SP-NG-${animal.id.slice(-8).toUpperCase()}`
  const issueDate = new Intl.DateTimeFormat('en-NG', { dateStyle: 'long' }).format(currentDate)

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      {/* Top Action Bar (hidden when printing) */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 print:hidden">
        <Link
          href="/dashboard/pets"
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2 text-sm font-semibold text-text shadow-sm transition hover:bg-surface-raised"
        >
          <ArrowLeft size={16} />
          Back to Animals
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
          >
            <Printer size={16} />
            Print / Save as PDF
          </button>
        </div>
      </div>

      {/* Printable Card Sheet */}
      <div
        ref={cardRef}
        className="rounded-3xl border-2 border-emerald-900/20 bg-white p-6 text-slate-900 shadow-xl print:rounded-none print:border-none print:p-0 print:shadow-none sm:p-10"
      >
        {/* Certificate Header */}
        <div className="border-b-2 border-emerald-800 pb-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-800 text-white shadow-sm print:border print:border-emerald-800">
                <ShieldCheck size={28} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black uppercase tracking-widest text-emerald-800">
                    SafePaws Nigeria
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                    Official Record
                  </span>
                </div>
                <h1 className="text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
                  Veterinary Health & Vaccination Passport
                </h1>
              </div>
            </div>

            <div className="text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600">Passport Number</p>
              <p className="font-mono text-sm font-bold text-emerald-900">{passportNumber}</p>
              <p className="text-[10px] text-slate-600">Issued: {issueDate}</p>
            </div>
          </div>
        </div>

        {/* Section 1: Animal Identification */}
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {/* Photo / Species Badge */}
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center">
            {animal.photoUrl ? (
              <img
                src={animal.photoUrl}
                alt={animal.name}
                className="h-32 w-32 rounded-xl object-cover shadow-sm border border-slate-200"
              />
            ) : (
              <div className="flex h-32 w-32 items-center justify-center rounded-xl bg-emerald-50 text-5xl border border-emerald-200">
                {speciesEmoji}
              </div>
            )}
            <h2 className="mt-3 text-lg font-bold text-slate-900">{animal.name}</h2>
            <p className="text-xs font-medium text-slate-600">
              {animal.species} {animal.breed ? `· ${animal.breed}` : ''}
            </p>
          </div>

          {/* Details Table */}
          <div className="col-span-2 grid grid-cols-2 gap-x-4 gap-y-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 text-xs">
            <div>
              <p className="font-bold text-slate-600">Sex / Gender</p>
              <p className="font-semibold text-slate-900">{animal.sex || 'Not recorded'}</p>
            </div>
            <div>
              <p className="font-bold text-slate-600">Date of Birth (Age)</p>
              <p className="font-semibold text-slate-900">
                {formattedDob} ({ageText})
              </p>
            </div>

            <div>
              <p className="font-bold text-slate-600">Colour / Markings</p>
              <p className="font-semibold text-slate-900">{animal.colour || 'Standard'}</p>
            </div>
            <div>
              <p className="font-bold text-slate-600">Current Weight</p>
              <p className="font-semibold text-slate-900">
                {animal.weightKg != null ? `${animal.weightKg} kg` : 'Not recorded'}
              </p>
            </div>

            <div>
              <p className="font-bold text-slate-600">Ear Tag / Microchip ID</p>
              <p className="font-mono font-bold text-emerald-900">
                {animal.earTagNumber || animal.microchipId || animal.legBandNumber || 'N/A'}
              </p>
            </div>
            <div>
              <p className="font-bold text-slate-600">Herd / Group</p>
              <p className="font-semibold text-slate-900">{animal.group?.name || 'Individual'}</p>
            </div>

            <div>
              <p className="font-bold text-slate-600">Pedigree (Sire / Dam)</p>
              <p className="text-slate-900">
                Sire: <span className="font-medium">{animal.sire?.name || 'Unknown'}</span> | Dam:{' '}
                <span className="font-medium">{animal.dam?.name || 'Unknown'}</span>
              </p>
            </div>
            <div>
              <p className="font-bold text-slate-600">Registered Owner</p>
              <p className="font-semibold text-slate-900">{owner.name}</p>
              {owner.phone && <p className="text-[11px] text-slate-600">{owner.phone}</p>}
            </div>
          </div>
        </div>

        {/* Section 2: Vaccination Ledger */}
        <div className="mt-8">
          <div className="mb-3 flex items-center gap-2 border-b border-emerald-800 pb-1.5">
            <Syringe size={16} className="text-emerald-800" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-900">
              Vaccination & Immunization Record
            </h3>
          </div>

          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-300 bg-slate-100 font-bold text-slate-700">
                <th className="py-2 px-2.5">Date Administered</th>
                <th className="py-2 px-2.5">Vaccine Name</th>
                <th className="py-2 px-2.5">Target Disease</th>
                <th className="py-2 px-2.5">Batch / Lot No.</th>
                <th className="py-2 px-2.5">Next Due</th>
                <th className="py-2 px-2.5">Administered By / Vet Signature</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {animal.vaccinations.length > 0 ? (
                animal.vaccinations.map((vac) => (
                  <tr key={vac.id} className="hover:bg-slate-50/70">
                    <td className="py-2 px-2.5 font-medium">
                      {new Intl.DateTimeFormat('en-NG', { dateStyle: 'short' }).format(
                        new Date(vac.dateAdministered)
                      )}
                    </td>
                    <td className="py-2 px-2.5 font-bold text-slate-900">{vac.vaccineName}</td>
                    <td className="py-2 px-2.5 text-slate-600">{vac.template?.targetDisease || 'General'}</td>
                    <td className="py-2 px-2.5 font-mono text-[11px] text-slate-600">
                      {vac.batchNumber || '—'}
                    </td>
                    <td className="py-2 px-2.5 font-semibold text-emerald-800">
                      {vac.nextDueDate
                        ? new Intl.DateTimeFormat('en-NG', { dateStyle: 'short' }).format(
                            new Date(vac.nextDueDate)
                          )
                        : 'Lifetime / Complete'}
                    </td>
                    <td className="py-2 px-2.5 text-slate-700">
                      {vac.veterinarianName || 'Authorized Vet / Attendant'}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-4 text-center text-slate-600 italic">
                    No vaccination records currently on file for this animal.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Section 3: Treatments & Deworming Ledger */}
        <div className="mt-8">
          <div className="mb-3 flex items-center gap-2 border-b border-emerald-800 pb-1.5">
            <Activity size={16} className="text-emerald-800" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-900">
              Treatments, Deworming & Health Interventions
            </h3>
          </div>

          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-300 bg-slate-100 font-bold text-slate-700">
                <th className="py-2 px-2.5">Date</th>
                <th className="py-2 px-2.5">Type</th>
                <th className="py-2 px-2.5">Condition / Diagnosis</th>
                <th className="py-2 px-2.5">Medication / Treatment</th>
                <th className="py-2 px-2.5">Veterinarian / Clinic</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {animal.treatments.length > 0 ? (
                animal.treatments.map((tr) => (
                  <tr key={tr.id} className="hover:bg-slate-50/70">
                    <td className="py-2 px-2.5 font-medium">
                      {new Intl.DateTimeFormat('en-NG', { dateStyle: 'short' }).format(
                        new Date(tr.datePerformed)
                      )}
                    </td>
                    <td className="py-2 px-2.5">
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                        {tr.type}
                      </span>
                    </td>
                    <td className="py-2 px-2.5 font-semibold text-slate-900">
                      {tr.diagnosis || tr.title}
                    </td>
                    <td className="py-2 px-2.5 text-slate-600">{tr.treatmentGiven || '—'}</td>
                    <td className="py-2 px-2.5 text-slate-700">
                      {tr.veterinarianName || tr.clinicName || 'Attending Practitioner'}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-4 text-center text-slate-600 italic">
                    No medical treatments or deworming logs on file.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Section 4: Endorsement & Authentication Footer */}
        <div className="mt-10 border-t-2 border-emerald-900/30 pt-6">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="space-y-1 text-[11px] text-slate-600">
              <p className="font-semibold text-slate-800">SafePaws Nigeria Animal Health System</p>
              <p>Certified digital record maintained under SafePaws PWA health registry.</p>
              <p className="text-[10px] text-slate-600">
                To verify this passport, contact support@safepaws.ng or scan animal identification tags.
              </p>
            </div>

            <div className="flex items-center gap-6">
              <div className="text-center">
                <div className="h-14 w-36 border-b border-dashed border-slate-400"></div>
                <p className="mt-1 text-[10px] font-semibold text-slate-600">Attending Vet Signature</p>
              </div>

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-emerald-800/40 bg-emerald-50 text-emerald-900">
                <Award size={28} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
