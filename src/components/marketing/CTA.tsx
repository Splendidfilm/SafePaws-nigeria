'use client'
import React from 'react'
// import Logo from '../ui/Logo'
import Button from '../ui/button'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'

function CTA() {
  const router = useRouter()

  return (
  
    <div className='flex w-full flex-col items-center justify-center gap-6 bg-bg px-5 py-16 text-center md:py-20' >
          <div className="flex size-14 items-center justify-center rounded-2xl bg-[#EAF2ED] text-primary">
        <motion.span
        initial={{ opacity: 0, scale: 0.8, rotate: 0 }}
        whileInView={{ opacity: 1, scale:1, rotate: -15 }}
        transition={{ ease:'easeInOut', duration:1, }}
        className="material-symbols-outlined scale-150  ">pets</motion.span>
      </div>
        <h1 className='text-2xl font-bold text-text md:text-3xl' >Planning a journey for your pet?</h1>
        <p className='max-w-xl text-sm leading-relaxed text-text-sub md:text-base' >Send a route and care request. The SafePaws team will review availability and share a quote before you decide.</p>
        <div className='flex flex-col gap-3 sm:flex-row' >
        <Button size='md' variant='landingPrimary' onClick={() => router.push('/register')} >Request a Quote</Button>
        <Button 
        size='md'
        variant='landingOutline'
        onClick={() => router.push('/help')}
        >Help Center</Button>
        </div>
    </div>
  )
}

export default CTA
