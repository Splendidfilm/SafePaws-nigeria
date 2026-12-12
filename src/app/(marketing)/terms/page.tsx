import React from 'react';
import TermsHeader from '@/components/marketing/terms/TermsHeader';
import TermsSidebar from '@/components/marketing/terms/TermsSideBar';
import TermsContent from '@/components/marketing/terms/TermsContent';

export default function TermsOfService() {
  return (
    <>
      
      <main className="min-h-screen w-full bg-bg px-6 pb-20 pt-30">
        <div className="w-full mx-auto px-6">
          <TermsHeader />
          
          <div className="mx-auto mt-12 flex w-full max-w-7xl gap-10 border-b-2 border-b-border">
            <TermsSidebar />
            <TermsContent />
          </div>
        </div>
      </main>

    </>
  );
}
