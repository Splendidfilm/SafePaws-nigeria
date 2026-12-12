'use client'
import React from 'react';
import { motion } from 'framer-motion';
// dark:hover:border-[#1a322e] 
function HIWCard({
  number,
  title,
  description,
}: {
  number: number;
  title: string;
  description: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="flex w-full flex-col items-center rounded-2xl border border-border bg-surface p-7 shadow-sm transition-shadow hover:shadow-md md:w-2/3 md:items-start"
    >
      {/* Number Circle - Auto play animation when in view */}
      <motion.div
        initial={{ 
          scale: 0.6, 
          rotate: -15,
          backgroundColor: '#EAF2ED'
        }}
        whileInView={{ 
          scale: 1.1,      // This acts like the "hover" scale
          rotate: 10,
          backgroundColor: '#D2E3D8'
        }}
        whileHover={{ 
          scale: 1.2, 
          rotate: 0 
        }}
        // viewport={{ once: true }}
        transition={{
          duration: 1.2,
          ease: "backOut",
          backgroundColor: { duration: 0.4, delay: 0.1 }
        }}
        className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl text-2xl font-bold text-primary shadow-sm"
      >
        {number}
      </motion.div>

      <h2 className="mb-3 text-center text-xl font-bold text-text md:text-left">
        {title}
      </h2>

      <p className="text-center text-sm leading-relaxed text-text-sub md:text-left">
        {description}
      </p>
    </motion.div>
  );
}

export default HIWCard;
