// import { section } from 'framer-motion/client'
'use client'
import React from 'react'
import HIWCard from './HIWCard'
import Link from 'next/link'

function HowItWorks() {

    const steps = [
        {number: 1, title: 'Share your route', description: 'Enter pickup and destination details, date, time window, and the service you need.'},
        {number: 2, title: 'Add pet care details', description: 'Select a saved pet profile and include medication, dietary, or behaviour notes.'},
        {number: 3, title: 'Review your quote', description: 'The SafePaws team checks availability and the route, then sends you a quote to accept or decline.'},
        {number: 4, title: 'Confirm the journey', description: 'If you accept, coordinate payment and pickup details with the team before the trip is confirmed.'},
    ]

  return (
    <section className='flex w-full items-start justify-start bg-bg px-4 py-16 md:py-20' id='how-it-works' >
<div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-start gap-10" >
    <div className='flex w-full justify-between items-center flex-wrap' >
<div className='flex flex-col items-start' >
        <h1 className='text-text font-bold text-3xl md:text-4xl' >How it <span className='text-primary' >works</span></h1>
<p className='py-3 text-base text-text-sub md:text-lg' >A clear request, a route review, and a quote for you to consider.</p>
</div>

<Link href="/help" className="inline-flex h-11 items-center justify-center rounded-xl border border-border-strong bg-surface px-5 text-sm font-bold tracking-[0.015em] text-primary transition-colors hover:bg-[#EAF2ED]">
  Visit Help Center
</Link>

</div>
<div className='grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 gap-10 w-full place-items-center place-content-center ' >
    {steps.map((step,index)=>(
<HIWCard
key={index}
number={step.number}
title={step.title}
description={step.description}
/>
))}
</div>

</div>
    </section>
) 
}

export default HowItWorks
