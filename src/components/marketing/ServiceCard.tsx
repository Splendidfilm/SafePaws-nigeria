// src/components/marketing/ServiceCard.tsx
'use client'
import React from 'react';
import { LucideIcon } from 'lucide-react';

type ServiceCardProps = {
  icon: LucideIcon;
  title: string;
  description: string;
};

export default function ServiceCard({ 
  icon: Icon, 
  title, 
  description 
}: ServiceCardProps) {
  return (
    <div className="group flex w-full flex-col gap-5 rounded-2xl border border-border bg-surface px-7 py-8 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-border-strong hover:shadow-lg">
      
      {/* Icon Container */}
      <div className="w-fit rounded-xl bg-[#EAF2ED] p-3 transition-colors group-hover:bg-primary">
        <Icon 
          size={42} 
          strokeWidth={2.25}
          className="text-primary transition-colors group-hover:text-white"
        />
      </div>

      <h3 className="text-xl font-bold leading-tight text-text">
        {title}
      </h3>

      <p className="text-sm leading-relaxed text-text-sub">
        {description}
      </p>
    </div>
  );
}
